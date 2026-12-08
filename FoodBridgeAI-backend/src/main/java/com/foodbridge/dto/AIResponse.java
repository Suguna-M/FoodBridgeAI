package com.foodbridge.dto;

public class AIResponse {

    private boolean safeToDonate;
    private String freshness;
    private String riskLevel;
    private String storageRecommendation;
    private String estimatedShelfLife;
    private String donationUrgency;
    private String reason;

    public AIResponse() {
    }

    public AIResponse(boolean safeToDonate,
                      String freshness,
                      String riskLevel,
                      String storageRecommendation,
                      String estimatedShelfLife,
                      String donationUrgency,
                      String reason) {

        this.safeToDonate = safeToDonate;
        this.freshness = freshness;
        this.riskLevel = riskLevel;
        this.storageRecommendation = storageRecommendation;
        this.estimatedShelfLife = estimatedShelfLife;
        this.donationUrgency = donationUrgency;
        this.reason = reason;
    }

    public boolean isSafeToDonate() {
        return safeToDonate;
    }

    public void setSafeToDonate(boolean safeToDonate) {
        this.safeToDonate = safeToDonate;
    }

    public String getFreshness() {
        return freshness;
    }

    public void setFreshness(String freshness) {
        this.freshness = freshness;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public String getStorageRecommendation() {
        return storageRecommendation;
    }

    public void setStorageRecommendation(String storageRecommendation) {
        this.storageRecommendation = storageRecommendation;
    }

    public String getEstimatedShelfLife() {
        return estimatedShelfLife;
    }

    public void setEstimatedShelfLife(String estimatedShelfLife) {
        this.estimatedShelfLife = estimatedShelfLife;
    }

    public String getDonationUrgency() {
        return donationUrgency;
    }

    public void setDonationUrgency(String donationUrgency) {
        this.donationUrgency = donationUrgency;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}