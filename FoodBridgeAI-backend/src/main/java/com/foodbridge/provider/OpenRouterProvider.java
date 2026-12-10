package com.foodbridge.provider;

import com.foodbridge.dto.AIRequest;
import com.foodbridge.dto.AIResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestClientException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Component
public class OpenRouterProvider implements AIProvider {

    private static final Logger logger = LoggerFactory.getLogger(OpenRouterProvider.class);

    private final RestTemplate restTemplate;
    private final String apiKey;
    private final String model;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public OpenRouterProvider(
            RestTemplate restTemplate,
            @Qualifier("openRouterApiKey") String apiKey,
            @Value("${openrouter.model:openai/gpt-4o-mini}") String model) {

        this.restTemplate = restTemplate;
        this.apiKey = normalizeConfigValue(apiKey);
        String normalizedModel = normalizeConfigValue(model);
        this.model = normalizedModel.isBlank()
                ? "openai/gpt-4o-mini"
                : normalizedModel;
    }

    private static String normalizeConfigValue(String value) {
        if (value == null) {
            return "";
        }

        String normalized = value.trim();
        if (normalized.length() >= 2) {
            char first = normalized.charAt(0);
            char last = normalized.charAt(normalized.length() - 1);
            if ((first == '"' && last == '"') || (first == '\'' && last == '\'')) {
                normalized = normalized.substring(1, normalized.length() - 1).trim();
            }
        }
        return normalized;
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

        final LocalDateTime expiry;
        try {
            expiry = LocalDateTime.parse(expiryTime);
        } catch (DateTimeParseException | NullPointerException e) {
            return "Manual Review Required";
        }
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
                    "The listed expiry has passed; do not donate."
            );
        }

        if (apiKey.isBlank() || "dummy".equalsIgnoreCase(apiKey)) {
            logger.warn("OpenRouter API key is missing or a placeholder; using conservative fallback.");
            return fallbackAssessment(request, calculatedShelfLife, donationUrgency);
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

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(apiKey);
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.add("HTTP-Referer", "http://localhost:5173");
            headers.add("X-Title", "FoodBridge AI");

            Map<String, Object> body = new HashMap<>();
            body.put("model", model);
            body.put("messages", List.of(
                    Map.of(
                            "role", "user",
                            "content", prompt
                    )
            ));

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            ResponseEntity<JsonNode> response = restTemplate.postForEntity(
                    "https://openrouter.ai/api/v1/chat/completions",
                    entity,
                    JsonNode.class
            );

            JsonNode bodyNode = response.getBody();
            JsonNode content = bodyNode == null
                    ? null
                    : bodyNode.path("choices").path(0).path("message").path("content");
            if (content == null || !content.isTextual()) {
                logger.warn("OpenRouter returned an unexpected response; using conservative fallback.");
                return fallbackAssessment(request, calculatedShelfLife, donationUrgency);
            }

            JsonNode json = objectMapper.readTree(content.asText());
            if (json == null
                    || !json.path("safeToDonate").isBoolean()
                    || !json.path("freshness").isTextual()
                    || !json.path("riskLevel").isTextual()
                    || !json.path("storageRecommendation").isTextual()
                    || !json.path("reason").isTextual()) {
                logger.warn("OpenRouter returned an incomplete food assessment; using conservative fallback.");
                return fallbackAssessment(request, calculatedShelfLife, donationUrgency);
            }
            return new AIResponse(
                    json.get("safeToDonate").asBoolean(),
                    json.get("freshness").asText(),
                    json.get("riskLevel").asText(),
                    json.get("storageRecommendation").asText(),
                    calculatedShelfLife,
                    donationUrgency,
                    json.get("reason").asText()
            );

        } catch (RestClientException | JsonProcessingException | IllegalArgumentException e) {
            logger.warn("OpenRouter request failed; using conservative fallback: {}", e.getMessage());
            return fallbackAssessment(request, calculatedShelfLife, donationUrgency);
        }
    }

    private AIResponse fallbackAssessment(
            AIRequest request,
            String calculatedShelfLife,
            String donationUrgency
    ) {
        String category = classifyFood(request.getFoodName());
        String quantity = request.getQuantity() == null || request.getQuantity().isBlank()
                ? "unspecified quantity"
                : request.getQuantity().trim();
        String listedExpiry = request.getExpiryTime() == null || request.getExpiryTime().isBlank()
                ? "not provided"
                : request.getExpiryTime().trim();
        String shelfLife = "Unknown".equals(calculatedShelfLife)
                ? "Unverified"
                : "Until listed expiry: " + calculatedShelfLife;
        String storageRecommendation = switch (category) {
            case "prepared or perishable" ->
                    "Keep covered in clean food-grade containers; refrigerate perishable food at or below 4°C and verify handling history before pickup.";
            case "dry goods" ->
                    "Keep covered in clean, dry food-grade containers; verify packaging and contamination status before pickup.";
            default ->
                    "Keep covered in clean food-grade containers; maintain appropriate temperature for the food type and verify handling history before pickup.";
        };

        String reason = "Automated analysis is unavailable. The reported " + category
                + " food and " + quantity + " with listed expiry " + listedExpiry
                + " do not verify preparation or storage history. Have a responsible food-safety reviewer confirm suitability before donation.";

        return new AIResponse(
                false,
                "Unverified",
                "Unknown",
                storageRecommendation,
                shelfLife,
                donationUrgency,
                reason
        );
    }

    private String classifyFood(String foodName) {
        String name = foodName == null ? "" : foodName.toLowerCase(Locale.ROOT);

        if (name.matches(".*\\b(cooked|prepared|meal|curry|biryani|soup|chicken|meat|fish|egg|milk|dairy|paneer|curd|yogurt|cheese)\\b.*")) {
            return "prepared or perishable";
        }
        if (name.matches(".*\\b(flour|lentils|beans|pulses|sugar|salt|spices|oats)\\b.*")) {
            return "dry goods";
        }
        return "unclassified";
    }
}