import { useNavigate } from "react-router-dom";

function Unauthorized() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("email");
        localStorage.removeItem("role");

        navigate("/login");
    };

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "#f3f4f6",
                padding: "20px",
            }}
        >
            <div
                style={{
                    background: "#ffffff",
                    padding: "40px",
                    borderRadius: "16px",
                    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.12)",
                    textAlign: "center",
                    maxWidth: "500px",
                    width: "100%",
                }}
            >
                <div
                    style={{
                        fontSize: "60px",
                        marginBottom: "15px",
                    }}
                >
                    🔒
                </div>

                <h1
                    style={{
                        color: "#dc2626",
                        marginBottom: "15px",
                    }}
                >
                    403 – Access Denied
                </h1>

                <p
                    style={{
                        color: "#555",
                        fontSize: "17px",
                        lineHeight: "1.6",
                        marginBottom: "10px",
                    }}
                >
                    You are not authorized to access this page.
                </p>

                <p
                    style={{
                        color: "#777",
                        fontSize: "15px",
                        lineHeight: "1.5",
                        marginBottom: "30px",
                    }}
                >
                    Your current role does not have permission to view this
                    resource.
                </p>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "12px",
                        flexWrap: "wrap",
                    }}
                >
                    <button
                        onClick={handleLogout}
                        style={{
                            background: "#dc2626",
                            color: "#ffffff",
                            border: "none",
                            padding: "13px 30px",
                            borderRadius: "10px",
                            fontSize: "16px",
                            fontWeight: "bold",
                            cursor: "pointer",
                        }}
                    >
                        🚪 Logout
                    </button>

                    <button
                        onClick={handleBack}
                        style={{
                            background: "#166534",
                            color: "#ffffff",
                            border: "none",
                            padding: "13px 30px",
                            borderRadius: "10px",
                            fontSize: "16px",
                            fontWeight: "bold",
                            cursor: "pointer",
                        }}
                    >
                        ← Back
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Unauthorized;
