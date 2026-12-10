package com.foodbridge.dto;

import com.foodbridge.entity.User;

public record AdminUserResponse(
        Long id,
        String fullName,
        String email,
        String role,
        String status
) {
    public static AdminUserResponse from(User user) {
        String status = user.getStatus() == null ? "APPROVED" : user.getStatus();
        return new AdminUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                status
        );
    }
}
