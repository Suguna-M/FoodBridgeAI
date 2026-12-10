import api from "./api";

// Create a new food request
export const createRequest = (foodId, receiverEmail) => {
    return api.post("/request/create", null, {
        params: {
            foodId,
            receiverEmail,
        },
    });
};

// Get requests made by the logged-in user
export const getMyRequests = (email) => {
    return api.get("/request/my-requests", {
        params: {
            email,
        },
    });
};

// Get requests received for donor's food
export const getReceivedRequests = (email) => {
    return api.get("/request/received", {
        params: {
            email,
        },
    });
};

// ✅ NEW - Approve request
export const approveRequest = (requestId) => {
    return api.put(`/request/approve/${requestId}`);
};

// ✅ NEW - Reject request
export const rejectRequest = (requestId) => {
    return api.put(`/request/reject/${requestId}`);
};

export const completeRequest = (requestId) => {
    return api.put(`/requests/${requestId}/complete`);
};

// Get all pending requests
export const getPendingRequests = () => {
    return api.get("/request/pending");
};