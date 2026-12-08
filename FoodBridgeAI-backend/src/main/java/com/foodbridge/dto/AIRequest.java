package com.foodbridge.dto;

public class AIRequest {

    private String foodName;
    private String quantity;
    private String expiryTime;
    private String city;

    public AIRequest() {
    }

    public AIRequest(String foodName, String quantity, String expiryTime, String city) {
        this.foodName = foodName;
        this.quantity = quantity;
        this.expiryTime = expiryTime;
        this.city = city;
    }

    public String getFoodName() {
        return foodName;
    }

    public void setFoodName(String foodName) {
        this.foodName = foodName;
    }

    public String getQuantity() {
        return quantity;
    }

    public void setQuantity(String quantity) {
        this.quantity = quantity;
    }

    public String getExpiryTime() {
        return expiryTime;
    }

    public void setExpiryTime(String expiryTime) {
        this.expiryTime = expiryTime;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }
}