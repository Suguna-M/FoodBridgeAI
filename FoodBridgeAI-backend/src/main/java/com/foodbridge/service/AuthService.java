package com.foodbridge.service;

import com.foodbridge.dto.LoginRequest;
import com.foodbridge.dto.LoginResponse;
import com.foodbridge.dto.RegisterRequest;
import com.foodbridge.entity.User;
import com.foodbridge.repository.UserRepository;
import com.foodbridge.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       NotificationService notificationService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
    }

    @Transactional
    public LoginResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            return new LoginResponse(null, "Email already exists!");
        }

        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        String role = request.getRole();

        if (role == null || role.isBlank()) {
            role = "DONOR";
        }

        if (!role.equals("DONOR") && !role.equals("NGO")) {
            return new LoginResponse(null, "Invalid role");
        }

        user.setRole(role);
        user.setStatus("APPROVED");

        user = userRepository.save(user);
        notificationService.notifyActiveUsersWithRole(
                "ADMIN",
                user.getRole() + " account registered: " + user.getFullName() + ".",
                "USER_REGISTERED"
        );

        return createAuthenticationResponse(user, "Registration Successful");
    }

    public LoginResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        if (user == null) {
            return new LoginResponse(null, "User not found");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return new LoginResponse(null, "Invalid password");
        }

        if ("SUSPENDED".equalsIgnoreCase(user.getStatus())) {
            return new LoginResponse(null, "Account is suspended");
        }

        return createAuthenticationResponse(user, "Login Successful");
    }

    private LoginResponse createAuthenticationResponse(User user, String message) {
        String token = jwtService.generateToken(user.getEmail(), user.getRole());
        return new LoginResponse(
                token,
                message,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole()
        );
    }
}