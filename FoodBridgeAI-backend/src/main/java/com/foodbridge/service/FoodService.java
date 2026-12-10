package com.foodbridge.service;

import com.foodbridge.dto.FoodRequest;
import com.foodbridge.entity.Food;
import com.foodbridge.repository.FoodRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;

@Service
public class FoodService {

    private final FoodRepository foodRepository;
    private final NotificationService notificationService;

    public FoodService(FoodRepository foodRepository, NotificationService notificationService) {
        this.foodRepository = foodRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public String donateFood(FoodRequest request) {

        Food food = new Food();

        food.setFoodName(request.getFoodName());
        food.setQuantity(request.getQuantity());
        food.setExpiryTime(request.getExpiryTime());
        food.setAddress(request.getAddress());
        food.setCity(request.getCity());
        food.setDonorEmail(request.getDonorEmail());

        food.setStatus("AVAILABLE");

        foodRepository.save(food);
        notificationService.notifyActiveUsersWithRole(
                "NGO",
                "New food available: " + food.getFoodName() + " in " + food.getCity() + ".",
                "FOOD_AVAILABLE"
        );

        return "Food Donation Added Successfully";
    }

    // AVAILABLE listings exclude expired and past-expiry food; EXPIRED records remain in the admin listing.
    @Transactional
    public List<Food> getAllFood() {
        List<Food> availableFoods = foodRepository.findByStatus("AVAILABLE");
        List<Food> liveFoods = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (Food food : availableFoods) {
            if ("EXPIRED".equalsIgnoreCase(food.getStatus())) {
                continue;
            }

            try {
                if (food.getExpiryTime() != null
                        && !food.getExpiryTime().isBlank()
                        && LocalDateTime.parse(food.getExpiryTime()).isBefore(now)) {
                    food.setStatus("EXPIRED");
                    foodRepository.save(food);
                    continue;
                }
            } catch (RuntimeException ignored) {
                // Keep items with an unparseable legacy expiry string visible rather than guessing.
            }

            liveFoods.add(food);
        }

        return liveFoods;
    }

    public List<Food> getMyDonations(String donorEmail) {
        return foodRepository.findByDonorEmail(donorEmail);
    }

}