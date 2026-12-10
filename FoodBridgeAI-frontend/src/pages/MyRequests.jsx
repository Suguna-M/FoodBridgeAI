import { useEffect, useState } from "react";
import { completeRequest, getMyRequests } from "../services/requestService";
import StatusBadge from "../components/StatusBadge";

function MyRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [completingRequestId, setCompletingRequestId] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const email = localStorage.getItem("email");

    useEffect(() => {
        let isCurrent = true;

        getMyRequests(email)
            .then(response => {
                if (isCurrent) {
                    setRequests(response.data);
                }
            })
            .catch(error => {
                console.error(error);
                alert("Failed to load requests.");
            })
            .finally(() => {
                if (isCurrent) {
                    setLoading(false);
                }
            });

        return () => {
            isCurrent = false;
        };
    }, [email]);

    const handleCompleteRequest = async (requestId) => {
        setCompletingRequestId(requestId);
        setSuccessMessage("");
        setErrorMessage("");

        try {
            const response = await completeRequest(requestId);
            setRequests(currentRequests => currentRequests.map(request =>
                request.requestId === requestId
                    ? { ...request, status: "COMPLETED" }
                    : request
            ));
            setSuccessMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Pickup confirmed. Redistribution marked completed."
            );
        } catch (error) {
            const responseData = error.response?.data;
            setErrorMessage(
                typeof responseData === "string"
                    ? responseData
                    : responseData?.detail || responseData?.message || "Unable to confirm pickup. Please try again."
            );
        } finally {
            setCompletingRequestId(null);
        }
    };

    const formatDateTime = (dateTime) => {
        if (!dateTime) return "N/A";

        return new Date(dateTime).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    return (
        <div className="fb-page py-4 py-md-5">
            <div className="container">
                <h1 className="text-center fw-bold text-forest mb-4">My Food Requests</h1>

                {loading ? (
                    <h2 className="h4 text-center text-secondary">Loading...</h2>
                ) : requests.length === 0 ? (
                    <h2 className="h4 text-center text-secondary">No requests found.</h2>
                ) : (
                    <>
                    {successMessage && (
                        <div className="alert alert-success" role="status">
                            {successMessage}
                        </div>
                    )}
                    {errorMessage && (
                        <div className="alert alert-danger" role="alert">
                            {errorMessage}
                        </div>
                    )}
                    <div className="table-responsive card border-0 shadow-sm rounded-3">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Food</th>
                                    <th>Quantity</th>
                                    <th>City</th>
                                    <th>Expiry</th>
                                    <th>Requested</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map((request) => (
                                    <tr key={request.requestId}>
                                        <td className="fw-semibold">{request.foodName}</td>
                                        <td>{request.quantity}</td>
                                        <td>{request.city}</td>
                                        <td>{formatDateTime(request.expiryTime)}</td>
                                        <td>{formatDateTime(request.requestTime)}</td>
                                        <td>
                                            <StatusBadge status={request.status} />
                                        </td>
                                        <td>
                                            {request.status?.toUpperCase() === "APPROVED" && (
                                                <button
                                                    type="button"
                                                    className="btn btn-success btn-sm"
                                                    onClick={() => handleCompleteRequest(request.requestId)}
                                                    disabled={completingRequestId === request.requestId}
                                                >
                                                    {completingRequestId === request.requestId
                                                        ? "Confirming..."
                                                        : "Confirm Pickup"}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default MyRequests;
