package com.foodbridge.service;

import com.foodbridge.dto.ReportIssueRequest;
import com.foodbridge.entity.Notification;
import com.foodbridge.entity.User;
import com.foodbridge.repository.NotificationRepository;
import com.foodbridge.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Notification> getNotifications(String email) {
        User user = findUserByEmail(email);
        return notificationRepository.findByRecipientUserIdOrderByCreatedAtDesc(user.getId());
    }

    @Transactional
    public Notification markRead(String email, Long notificationId) {
        User user = findUserByEmail(email);
        Notification notification = notificationRepository
                .findByIdAndRecipientUserId(notificationId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Notification not found"
                ));

        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAllRead(String email) {
        User user = findUserByEmail(email);
        List<Notification> unreadNotifications =
                notificationRepository.findByRecipientUserIdAndIsReadFalse(user.getId());
        unreadNotifications.forEach(notification -> notification.setIsRead(true));
        notificationRepository.saveAll(unreadNotifications);
    }

    @Transactional
    public void notifyActiveUsersWithRole(String role, String message, String type) {
        List<User> recipients = userRepository
                .findByRoleInOrderByFullNameAsc(List.of(role))
                .stream()
                .filter(this::isActive)
                .toList();

        List<Notification> notifications = recipients.stream()
                .map(user -> createNotification(user, message, type))
                .toList();
        notificationRepository.saveAll(notifications);
    }

    @Transactional
    public void notifyUserByEmail(String email, String message, String type) {
        Optional<User> recipient = userRepository.findByEmail(email)
                .filter(this::isActive);
        recipient.ifPresent(user ->
                notificationRepository.save(createNotification(user, message, type))
        );
    }

    @Transactional
    public void reportIssue(String reporterEmail, ReportIssueRequest report) {
        if (report == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Report details are required.");
        }

        String targetEmail = requireReportField(report.getTargetEmail(), "Target email", 254);
        String subject = requireReportField(report.getSubject(), "Subject", 120);
        String reason = requireReportField(report.getReason(), "Reason", 300);
        List<User> administrators =
                userRepository.findByRoleInOrderByFullNameAsc(List.of("ADMIN"));

        if (administrators.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No administrator accounts are available to receive reports."
            );
        }

        String message = "Report from " + reporterEmail + " regarding "
                + targetEmail + " / " + subject + ": " + reason;
        List<Notification> reportNotifications = administrators.stream()
                .map(admin -> createNotification(admin, message, "REPORT"))
                .toList();
        notificationRepository.saveAll(reportNotifications);
    }

    private String requireReportField(String value, String fieldName, int maxLength) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    fieldName + " is required."
            );
        }

        String trimmedValue = value.trim();
        if (trimmedValue.length() > maxLength) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    fieldName + " must be no more than " + maxLength + " characters."
            );
        }

        return trimmedValue;
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private boolean isActive(User user) {
        return user.getStatus() == null || "APPROVED".equalsIgnoreCase(user.getStatus());
    }

    private Notification createNotification(User recipient, String message, String type) {
        Notification notification = new Notification();
        notification.setRecipientUserId(recipient.getId());
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);
        return notification;
    }
}
