import { useCallback, useEffect, useState } from "react";
import {
    getReceivedRequests,
    approveRequest,
    rejectRequest,
} from "../services/requestService";
import { reportIssue } from "../services/notificationService";
import StatusBadge from "../components/StatusBadge";

function ReceivedRequests() {

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const email = localStorage.getItem("email");

    const fetchReceivedRequests = useCallback(async () => {

        try {

            const response = await getReceivedRequests(email);

            setRequests(response.data);

        } catch (error) {

            console.error(error);
            alert("Failed to load received requests.");

        } finally {

            setLoading(false);

        }
    }, [email]);

    useEffect(() => {
        let isCurrent = true;

        getReceivedRequests(email)
            .then(response => {
                if (isCurrent) {
                    setRequests(response.data);
                }
            })
            .catch(error => {
                console.error(error);
                alert("Failed to load received requests.");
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

    const handleApprove = async (requestId) => {

        try {

            const response = await approveRequest(requestId);

            alert(response.data);

            fetchReceivedRequests();

        } catch (error) {

            console.error(error);

            alert("Failed to approve request.");

        }

    };

    const handleReject = async (requestId) => {

        try {

            const response = await rejectRequest(requestId);

            alert(response.data);

            fetchReceivedRequests();

        } catch (error) {

            console.error(error);

            alert("Failed to reject request.");

        }

    };

    const handleReportRequest = async (request) => {
        const reason = window.prompt("Briefly describe why you are reporting this request:");
        if (!reason?.trim()) {
            return;
        }

        try {
            await reportIssue({
                targetEmail: request.receiverEmail,
                subject: `Request #${request.requestId} for ${request.foodName}`,
                reason: reason.trim(),
            });
            window.alert("Report sent to Admin for review.");
        } catch (error) {
            console.error("Failed to report request:", error);
            const responseData = error.response?.data;
            window.alert(
                responseData?.detail
                    || responseData?.message
                    || (typeof responseData === "string" ? responseData : "Unable to send report. Please try again.")
            );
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
                <h1 className="text-center fw-bold text-forest mb-4">Received Requests</h1>

                {loading ? (
                    <h2 className="h4 text-center text-secondary">Loading...</h2>
                ) : requests.length === 0 ? (
                    <h2 className="h4 text-center text-secondary">No requests received.</h2>
                ) : (
                    <div className="table-responsive card border-0 shadow-sm rounded-3">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Food</th>
                                    <th>Quantity</th>
                                    <th>Receiver</th>
                                    <th>City</th>
                                    <th>Expiry</th>
                                    <th>Requested</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map((request) => (
                                    <tr key={request.requestId}>
                                        <td className="fw-semibold">{request.foodName}</td>
                                        <td>{request.quantity}</td>
                                        <td>{request.receiverEmail}</td>
                                        <td>{request.city}</td>
                                        <td>{formatDateTime(request.expiryTime)}</td>
                                        <td>{formatDateTime(request.requestTime)}</td>
                                        <td>
                                            <StatusBadge status={request.status} />
                                        </td>
                                        <td>
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-success btn-sm"
                                                    onClick={() => handleApprove(request.requestId)}
                                                    disabled={request.status !== "PENDING"}
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => handleReject(request.requestId)}
                                                    disabled={request.status !== "PENDING"}
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    className="btn btn-outline-danger btn-sm"
                                                    type="button"
                                                    onClick={() => handleReportRequest(request)}
                                                >
                                                    Report
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ReceivedRequests;
