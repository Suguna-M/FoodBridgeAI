package com.foodbridge.provider;

import com.foodbridge.dto.AIRequest;
import com.foodbridge.dto.AIResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class OpenRouterProvider implements AIProvider {

    private final RestTemplate restTemplate;
    private final String apiKey;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public OpenRouterProvider(
            RestTemplate restTemplate,
            @Qualifier("openRouterApiKey") String apiKey) {

        this.restTemplate = restTemplate;
        this.apiKey = apiKey;
    }

    private String calculateRemainingShelfLife(String expiryTime) {
        try {
            LocalDateTime expiry = LocalDateTime.parse(expiryTime);
            LocalDateTime now = LocalDateTime.now();

            if (expiry.isBefore(now)) {
                return "Expired";
            }

            Duration duration = Duration.between(now, expiry);

            long days = duration.toDays();
            long hours = duration.toHours() % 24;
            long minutes = duration.toMinutes() % 60;

            StringBuilder shelfLife = new StringBuilder();

            if (days > 0) {
                shelfLife.append(days).append(" day");
                if (days > 1) shelfLife.append("s");
            }

            if (hours > 0) {
                if (!shelfLife.isEmpty()) shelfLife.append(" ");
                shelfLife.append(hours).append(" hour");
                if (hours > 1) shelfLife.append("s");
            }

            if (minutes > 0) {
                if (!shelfLife.isEmpty()) shelfLife.append(" ");
                shelfLife.append(minutes).append(" minute");
                if (minutes > 1) shelfLife.append("s");
            }

            return shelfLife.toString();
        } catch (Exception e) {
            return "Unknown";
        }
    }

    private String calculateDonationUrgency(String expiryTime) {

        LocalDateTime expiry = LocalDateTime.parse(expiryTime);
        LocalDateTime now = LocalDateTime.now();

        if (expiry.isBefore(now)) {
            return "Reject Immediately";
        }

        Duration duration = Duration.between(now, expiry);

        long totalMinutes = duration.toMinutes();

        if (totalMinutes > 240) {
            return "Normal";
        }

        if (totalMinutes > 120) {
            return "Donate Soon";
        }

        if (totalMinutes >= 30) {
            return "Urgent Pickup Required";
        }

        return "Not Recommended";
    }

    @Override
    public AIResponse analyzeFood(AIRequest request) {

        String calculatedShelfLife = calculateRemainingShelfLife(request.getExpiryTime());

        String donationUrgency = calculateDonationUrgency(request.getExpiryTime());

        boolean isExpired = calculatedShelfLife.equals("Expired");

        if (isExpired) {
            return new AIResponse(
                    false,
                    "Expired",
                    "High",
                    "Discard immediately",
                    "Expired",
                    donationUrgency,
                    "The food has expired..."
            );
        }

        String prompt = """
            You are an expert food safety assistant.
            
            Analyze the following donated food.
            
            Food Name: %s
            Quantity: %s
            Expiry Time: %s
            City: %s
            
            Current Time: %s
            Remaining Shelf Life: %s
            
            Return ONLY valid JSON.
            
            {
              "safeToDonate": true,
              "freshness": "Fresh",
              "riskLevel": "Low",
              "storageRecommendation": "Keep refrigerated below 4°C",
              "estimatedShelfLife": "Use the provided Remaining Shelf Life value",
              "reason": "Short explanation"
            }
            
            Rules:
            - Return ONLY JSON.
            - Do not use markdown.
            - Do not add extra text.
            - safeToDonate must be true or false.
            - Do not calculate or guess shelf life.
            - Use the provided Remaining Shelf Life value exactly.
            """.formatted(
                request.getFoodName(),
                request.getQuantity(),
                request.getExpiryTime(),
                request.getCity(),
                LocalDateTime.now(),
                calculatedShelfLife
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        headers.add("HTTP-Referer", "http://localhost:5173");
        headers.add("X-Title", "FoodBridge AI");

        Map<String, Object> body = new HashMap<>();
        body.put("model", "openai/gpt-oss-20b");

        body.put("messages", List.of(
                Map.of(
                        "role", "user",
                        "content", prompt
                )
        ));

        HttpEntity<Map<String, Object>> entity =
                new HttpEntity<>(body, headers);

        try {

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    "https://openrouter.ai/api/v1/chat/completions",
                    entity,
                    Map.class
            );

            Map choice = (Map) ((List<?>) response.getBody().get("choices")).get(0);
            Map message = (Map) choice.get("message");

            String result = message.get("content").toString();

            JsonNode json = objectMapper.readTree(result);

            return new AIResponse(
                    json.get("safeToDonate").asBoolean(),
                    json.get("freshness").asText(),
                    json.get("riskLevel").asText(),
                    json.get("storageRecommendation").asText(),
                    calculatedShelfLife,
                    donationUrgency,
                    json.get("reason").asText()
            );

        } catch (Exception e) {

            return new AIResponse(
                    false,
                    "Unknown",
                    "High",
                    "No recommendation available",
                    "Unknown",
                    "Unknown",
                    "AI analysis failed: " + e.getMessage()
            );
        }
    }
}