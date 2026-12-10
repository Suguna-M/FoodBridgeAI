package com.foodbridge.controller;

import com.foodbridge.dto.ReceivedRequestResponse;
import com.foodbridge.dto.RequestDetailsResponse;
import com.foodbridge.entity.Request;
import com.foodbridge.service.RequestService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/request", "/api/requests"})
@CrossOrigin(origins = "http://localhost:5173")
public class RequestController {

    private final RequestService requestService;

    public RequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping("/create")
    public ResponseEntity<String> createRequest(
            @RequestParam Long foodId,
            @RequestParam String receiverEmail) {

        String response = requestService.createRequest(foodId, receiverEmail);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<RequestDetailsResponse>> getMyRequests(
            @RequestParam String email) {

        return ResponseEntity.ok(requestService.getMyRequests(email));
    }

    @GetMapping("/received")
    public ResponseEntity<List<ReceivedRequestResponse>> getReceivedRequests(
            @RequestParam String email) {

        return ResponseEntity.ok(requestService.getReceivedRequests(email));
    }

    @PutMapping("/approve/{requestId}")
    public ResponseEntity<String> approveRequest(
            @PathVariable Long requestId) {

        String response = requestService.approveRequest(requestId);

        if (response.equals("Unauthorized")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You are not authorized to approve this request.");
        }

        if (response.equals("Request not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Request not found.");
        }

        if (response.equals("Food not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Food not found.");
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/reject/{requestId}")
    public ResponseEntity<String> rejectRequest(
            @PathVariable Long requestId) {

        String response = requestService.rejectRequest(requestId);

        if (response.equals("Unauthorized")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You are not authorized to reject this request.");
        }

        if (response.equals("Request not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Request not found.");
        }

        if (response.equals("Food not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Food not found.");
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<String> completeRequest(
            @PathVariable Long id,
            Authentication authentication) {
        return ResponseEntity.ok(
                requestService.completeRequest(id, authentication.getName())
        );
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Request>> getPendingRequests() {

        return ResponseEntity.ok(requestService.getPendingRequests());
    }
}
