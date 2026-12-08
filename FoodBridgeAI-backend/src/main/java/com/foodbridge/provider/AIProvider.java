package com.foodbridge.provider;

import com.foodbridge.dto.AIRequest;
import com.foodbridge.dto.AIResponse;

public interface AIProvider {

    AIResponse analyzeFood(AIRequest request);

}