package com.foodbridge.service;

import com.foodbridge.dto.AIRequest;
import com.foodbridge.dto.AIResponse;
import com.foodbridge.provider.AIProvider;
import org.springframework.stereotype.Service;

@Service
public class AIAnalysisService {

    private final AIProvider aiProvider;

    public AIAnalysisService(AIProvider aiProvider) {
        this.aiProvider = aiProvider;
    }

    public AIResponse analyzeFood(AIRequest request) {
        return aiProvider.analyzeFood(request);
    }
}