package com.foodbridge.service;

import com.foodbridge.dto.AdminStatsResponse;
import com.foodbridge.dto.AdminUserResponse;
import com.foodbridge.entity.Food;
import com.foodbridge.entity.User;
import com.foodbridge.repository.FoodRepository;
import com.foodbridge.repository.NotificationRepository;
import com.foodbridge.repository.RequestRepository;
import com.foodbridge.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdminService {

    private static final List<String> MANAGED_ROLES = List.of("DONOR", "NGO");

    private final UserRepository userRepository;
    private final FoodRepository foodRepository;
    private final RequestRepository requestRepository;
    private final NotificationRepository notificationRepository;

    public AdminService(
            UserRepository userRepository,
            FoodRepository foodRepository,
            RequestRepository requestRepository,
            NotificationRepository notificationRepository
    ) {
        this.userRepository = userRepository;
        this.foodRepository = foodRepository;
        this.requestRepository = requestRepository;
        this.notificationRepository = notificationRepository;
    }

    public AdminStatsResponse getStats() {
        return new AdminStatsResponse(
                userRepository.countByRole("DONOR"),
                userRepository.countByRole("NGO"),
                foodRepository.countByStatusAndExpiryTimeGreaterThan(
                        "AVAILABLE",
                        LocalDateTime.now().toString()
                ),
                requestRepository.countByStatus("COMPLETED")
        );
    }

    public List<AdminUserResponse> getUsers() {
        return userRepository.findByRoleInOrderByFullNameAsc(MANAGED_ROLES)
                .stream()
                .map(AdminUserResponse::from)
                .toList();
    }

    @Transactional
    public AdminUserResponse approveUser(Long id) {
        User user = findManagedUser(id);
        user.setStatus("APPROVED");
        return AdminUserResponse.from(userRepository.save(user));
    }

    @Transactional
    public AdminUserResponse suspendUser(Long id) {
        User user = findManagedUser(id);
        user.setStatus("SUSPENDED");
        return AdminUserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = findManagedUser(id);
        List<Food> donatedFoods = foodRepository.findByDonorEmail(user.getEmail());
        List<Long> donatedFoodIds = donatedFoods.stream()
                .map(Food::getId)
                .toList();

        if (!donatedFoodIds.isEmpty()) {
            requestRepository.deleteByFoodIdIn(donatedFoodIds);
            foodRepository.deleteByIdIn(donatedFoodIds);
        }

        requestRepository.deleteByReceiverEmail(user.getEmail());
        notificationRepository.deleteByRecipientUserId(user.getId());
        userRepository.delete(user);
    }

    public List<Food> getFoods() {
        return foodRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    private User findManagedUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        if (!MANAGED_ROLES.contains(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User not found"
            );
        }

        return user;
    }
}
