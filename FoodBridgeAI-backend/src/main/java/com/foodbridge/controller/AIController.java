package com.foodbridge.controller;

import com.foodbridge.dto.AIRequest;
import com.foodbridge.dto.AIResponse;
import com.foodbridge.service.AIAnalysisService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AIController {

    private final AIAnalysisService aiAnalysisService;

    public AIController(AIAnalysisService aiAnalysisService) {
        this.aiAnalysisService = aiAnalysisService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<AIResponse> analyzeFood(
            @RequestBody AIRequest request) {

        return ResponseEntity.ok(
                aiAnalysisService.analyzeFood(request)
        );
    }
}