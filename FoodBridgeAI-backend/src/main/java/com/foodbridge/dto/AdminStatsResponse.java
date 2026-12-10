package com.foodbridge.dto;

public record AdminStatsResponse(
        long totalDonors,
        long totalNgos,
        long activeFoodListings,
        long completedRedistributions
) {
}
