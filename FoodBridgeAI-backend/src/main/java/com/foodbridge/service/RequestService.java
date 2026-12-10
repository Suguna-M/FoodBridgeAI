package com.foodbridge.service;

import com.foodbridge.dto.RequestDetailsResponse;
import com.foodbridge.entity.Food;
import com.foodbridge.entity.Request;
import com.foodbridge.repository.FoodRepository;
import com.foodbridge.repository.RequestRepository;
import com.foodbridge.dto.ReceivedRequestResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@Service
public class RequestService {

    private final RequestRepository requestRepository;
    private final FoodRepository foodRepository;
    private final NotificationService notificationService;

    public RequestService(RequestRepository requestRepository,
                          FoodRepository foodRepository,
                          NotificationService notificationService) {
        this.requestRepository = requestRepository;
        this.foodRepository = foodRepository;
        this.notificationService = notificationService;
    }

    // Create a new food request
    @Transactional
    public String createRequest(Long foodId, String receiverEmail) {

        if (requestRepository.existsByFoodIdAndReceiverEmail(foodId, receiverEmail)) {
            return "You have already requested this food.";
        }

        Request request = new Request();

        request.setFoodId(foodId);
        request.setReceiverEmail(receiverEmail);
        request.setRequestTime(LocalDateTime.now().toString());
        request.setStatus("PENDING");

        requestRepository.save(request);
        foodRepository.findById(foodId).ifPresent(food ->
                notificationService.notifyUserByEmail(
                        food.getDonorEmail(),
                        "A new request was made for your food: " + food.getFoodName() + ".",
                        "FOOD_REQUESTED"
                )
        );

        return "Food Request Sent Successfully";
    }

    // Get requests made by receiver with food details
    public List<RequestDetailsResponse> getMyRequests(String receiverEmail) {

        List<Request> requests = requestRepository.findByReceiverEmail(receiverEmail);

        List<RequestDetailsResponse> responseList = new ArrayList<>();

        for (Request request : requests) {

            Food food = foodRepository.findById(request.getFoodId()).orElse(null);

            if (food != null) {

                RequestDetailsResponse response = new RequestDetailsResponse();

                response.setRequestId(request.getId());
                response.setFoodId(food.getId());
                response.setFoodName(food.getFoodName());
                response.setQuantity(food.getQuantity());
                response.setCity(food.getCity());
                response.setExpiryTime(food.getExpiryTime());
                response.setRequestTime(request.getRequestTime());
                response.setStatus(request.getStatus());

                responseList.add(response);
            }
        }

        return responseList;
    }

    // Get all requests received for donor's food
    public List<ReceivedRequestResponse> getReceivedRequests(String donorEmail) {

        List<Food> donatedFoods = foodRepository.findByDonorEmail(donorEmail);

        List<ReceivedRequestResponse> responseList = new ArrayList<>();

        for (Food food : donatedFoods) {

            List<Request> requests = requestRepository.findByFoodId(food.getId());

            for (Request request : requests) {

                ReceivedRequestResponse response = new ReceivedRequestResponse();

                response.setRequestId(request.getId());
                response.setFoodId(food.getId());

                response.setFoodName(food.getFoodName());
                response.setQuantity(food.getQuantity());

                response.setReceiverEmail(request.getReceiverEmail());

                response.setCity(food.getCity());

                response.setExpiryTime(food.getExpiryTime());
                response.setRequestTime(request.getRequestTime());

                response.setStatus(request.getStatus());

                responseList.add(response);
            }
        }

        return responseList;
    }

    // Approve a request
    @Transactional
    public String approveRequest(Long requestId) {

        Optional<Request> optionalRequest = requestRepository.findById(requestId);

        if (optionalRequest.isEmpty()) {
            return "Request not found";
        }

        Request approvedRequest = optionalRequest.get();

        Food food = foodRepository.findById(approvedRequest.getFoodId()).orElse(null);

        if (food == null) {
            return "Food not found";
        }

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String loggedInEmail = authentication.getName();

        if (!food.getDonorEmail().equals(loggedInEmail)) {
            return "Unauthorized";
        }

        approvedRequest.setStatus("APPROVED");
        requestRepository.save(approvedRequest);
        notificationService.notifyUserByEmail(
                approvedRequest.getReceiverEmail(),
                "Your request for " + food.getFoodName() + " was approved.",
                "REQUEST_APPROVED"
        );

        food.setStatus("UNAVAILABLE");
        foodRepository.save(food);

        List<Request> pendingRequests =
                requestRepository.findByFoodIdAndStatus(
                        approvedRequest.getFoodId(),
                        "PENDING"
                );

        for (Request request : pendingRequests) {

            if (!request.getId().equals(approvedRequest.getId())) {

                request.setStatus("REJECTED");
                requestRepository.save(request);
                notificationService.notifyUserByEmail(
                        request.getReceiverEmail(),
                        "Your request for " + food.getFoodName() + " was rejected.",
                        "REQUEST_REJECTED"
                );
            }
        }

        return "Request Approved Successfully";
    }

    // Reject a request
    @Transactional
    public String rejectRequest(Long requestId) {

        Optional<Request> optionalRequest = requestRepository.findById(requestId);

        if (optionalRequest.isEmpty()) {
            return "Request not found";
        }

        Request request = optionalRequest.get();

        Food food = foodRepository.findById(request.getFoodId()).orElse(null);

        if (food == null) {
            return "Food not found";
        }

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String loggedInEmail = authentication.getName();

        if (!food.getDonorEmail().equals(loggedInEmail)) {
            return "Unauthorized";
        }

        request.setStatus("REJECTED");

        requestRepository.save(request);
        notificationService.notifyUserByEmail(
                request.getReceiverEmail(),
                "Your request for " + food.getFoodName() + " was rejected.",
                "REQUEST_REJECTED"
        );

        return "Request Rejected Successfully";
    }

    @Transactional
    public String completeRequest(Long requestId, String actorEmail) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Request not found."
                ));

        Food food = foodRepository.findById(request.getFoodId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Food not found."
                ));

        boolean isRequestingNgo = request.getReceiverEmail() != null
                && request.getReceiverEmail().equalsIgnoreCase(actorEmail);
        boolean isFoodDonor = food.getDonorEmail() != null
                && food.getDonorEmail().equalsIgnoreCase(actorEmail);
        if (!isRequestingNgo && !isFoodDonor) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to complete this request."
            );
        }

        if (!"APPROVED".equalsIgnoreCase(request.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only approved requests can be completed."
            );
        }

        request.setStatus("COMPLETED");
        food.setStatus("COMPLETED");
        requestRepository.save(request);
        foodRepository.save(food);

        String completionMessage = "Redistribution of " + food.getFoodName() + " has been completed.";
        notificationService.notifyUserByEmail(
                food.getDonorEmail(),
                completionMessage,
                "REDISTRIBUTION_COMPLETED"
        );
        notificationService.notifyUserByEmail(
                request.getReceiverEmail(),
                completionMessage,
                "REDISTRIBUTION_COMPLETED"
        );

        return "Pickup confirmed. Redistribution marked completed.";
    }

    // Get all pending requests
    public List<Request> getPendingRequests() {
        return requestRepository.findByStatus("PENDING");
    }
}