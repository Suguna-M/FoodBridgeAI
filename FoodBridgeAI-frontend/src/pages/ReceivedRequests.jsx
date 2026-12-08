import { useEffect, useState } from "react";
import {
    getReceivedRequests,
    approveRequest,
    rejectRequest,
} from "../services/requestService";

function ReceivedRequests() {

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const email = localStorage.getItem("email");

    useEffect(() => {
        fetchReceivedRequests();
    }, []);

    const fetchReceivedRequests = async () => {

        try {

            const response = await getReceivedRequests(email);

            setRequests(response.data);

        } catch (error) {

            console.error(error);
            alert("Failed to load received requests.");

        } finally {

            setLoading(false);

        }
    };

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

    const formatDateTime = (dateTime) => {

        if (!dateTime) return "N/A";

        return new Date(dateTime).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        });

    };

    const getStatusColor = (status) => {

        switch (status) {

            case "PENDING":
                return "#f59e0b";

            case "APPROVED":
                return "#10b981";

            case "REJECTED":
                return "#ef4444";

            default:
                return "#6b7280";
        }

    };

    return (

        <div
            style={{
                padding: "30px",
                maxWidth: "1100px",
                margin: "0 auto",
            }}
        >

            <h1
                style={{
                    textAlign: "center",
                    marginBottom: "30px",
                }}
            >
                Received Requests
            </h1>

            {loading ? (

                <h2 style={{ textAlign: "center" }}>
                    Loading...
                </h2>

            ) : requests.length === 0 ? (

                <h2 style={{ textAlign: "center" }}>
                    No requests received.
                </h2>

            ) : (

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit,minmax(330px,1fr))",
                        gap: "20px",
                    }}
                >

                    {requests.map((request) => (

                        <div
                            key={request.requestId}
                            style={{
                                background: "#fff",
                                borderRadius: "12px",
                                padding: "20px",
                                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                            }}
                        >

                            <h2>
                                🍱 {request.foodName}
                            </h2>

                            <p>
                                <strong>📦 Quantity:</strong>{" "}
                                {request.quantity}
                            </p>

                            <p>
                                <strong>👤 Receiver:</strong>{" "}
                                {request.receiverEmail}
                            </p>

                            <p>
                                <strong>📍 City:</strong>{" "}
                                {request.city}
                            </p>

                            <p>
                                <strong>⏰ Expiry:</strong>{" "}
                                {formatDateTime(request.expiryTime)}
                            </p>

                            <p>
                                <strong>📅 Requested:</strong>{" "}
                                {formatDateTime(request.requestTime)}
                            </p>

                            <p>
                                <strong>Status:</strong>{" "}
                                <span
                                    style={{
                                        color: getStatusColor(request.status),
                                        fontWeight: "bold",
                                    }}
                                >
                                    {request.status}
                                </span>
                            </p>

                            <div
                                style={{
                                    display: "flex",
                                    gap: "10px",
                                    marginTop: "15px",
                                }}
                            >

                                <button
                                    onClick={() => handleApprove(request.requestId)}
                                    disabled={request.status !== "PENDING"}
                                    style={{
                                        flex: 1,
                                        padding: "10px",
                                        background: "#16a34a",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "6px",
                                        cursor: request.status === "PENDING"
                                            ? "pointer"
                                            : "not-allowed",
                                        opacity: request.status === "PENDING"
                                            ? 1
                                            : 0.6,
                                    }}
                                >
                                    ✅ Approve
                                </button>

                                <button
                                    onClick={() => handleReject(request.requestId)}
                                    disabled={request.status !== "PENDING"}
                                    style={{
                                        flex: 1,
                                        padding: "10px",
                                        background: "#dc2626",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "6px",
                                        cursor: request.status === "PENDING"
                                            ? "pointer"
                                            : "not-allowed",
                                        opacity: request.status === "PENDING"
                                            ? 1
                                            : 0.6,
                                    }}
                                >
                                    ❌ Reject
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

export default ReceivedRequests;