package com.foodbridge.repository;

import com.foodbridge.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByRole(String role);

    List<User> findByRoleInOrderByFullNameAsc(List<String> roles);

}