import { useEffect, useState } from "react";
import { getMyRequests } from "../services/requestService";

function MyRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const email = localStorage.getItem("email");

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const response = await getMyRequests(email);
            setRequests(response.data);
        } catch (error) {
            console.error(error);
            alert("Failed to load requests.");
        } finally {
            setLoading(false);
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
            <h1 style={{ textAlign: "center", marginBottom: "30px" }}>
                My Food Requests
            </h1>

            {loading ? (
                <h3 style={{ textAlign: "center" }}>Loading...</h3>
            ) : requests.length === 0 ? (
                <h3 style={{ textAlign: "center" }}>No requests found.</h3>
            ) : (
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(320px, 1fr))",
                        gap: "20px",
                    }}
                >
                    {requests.map((request) => (
                        <div
                            key={request.requestId}
                            style={{
                                backgroundColor: "#ffffff",
                                borderRadius: "12px",
                                padding: "20px",
                                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                                border: "1px solid #e5e7eb",
                            }}
                        >
                            <h2 style={{ marginBottom: "15px" }}>
                                🍱 {request.foodName}
                            </h2>

                            <p>
                                <strong>📦 Quantity:</strong>{" "}
                                {request.quantity}
                            </p>

                            <p>
                                <strong>📍 City:</strong>{" "}
                                {request.city}
                            </p>

                            <p>
                                <strong>⏰ Expiry Time:</strong>{" "}
                                {formatDateTime(request.expiryTime)}
                            </p>

                            <p>
                                <strong>📅 Request Time:</strong>{" "}
                                {formatDateTime(request.requestTime)}
                            </p>

                            <p>
                                <strong>🟡 Status:</strong>{" "}
                                <span
                                    style={{
                                        color: getStatusColor(request.status),
                                        fontWeight: "bold",
                                    }}
                                >
                                    {request.status}
                                </span>
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyRequests;