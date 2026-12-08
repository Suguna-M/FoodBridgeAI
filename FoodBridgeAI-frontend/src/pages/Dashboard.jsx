import { Link } from "react-router-dom";

function Dashboard() {

    const role = localStorage.getItem("role");

    const donorCards = [
        {
            title: "Donate Food",
            icon: "🍱",
            color: "#22c55e",
            path: "/donate",
        },
        {
            title: "Available Food",
            icon: "📋",
            color: "#3b82f6",
            path: "/foods",
        },
        {
            title: "My Donations",
            icon: "📦",
            color: "#f59e0b",
            path: "/my-donations",
        },
        {
            title: "Received Requests",
            icon: "📥",
            color: "#ef4444",
            path: "/received-requests",
        },
    ];

    const ngoCards = [
        {
            title: "Available Food",
            icon: "📋",
            color: "#3b82f6",
            path: "/foods",
        },
        {
            title: "My Requests",
            icon: "📨",
            color: "#8b5cf6",
            path: "/my-requests",
        },
    ];

    const cards = role === "NGO" ? ngoCards : donorCards;

    return (
        <div
            style={{
                minHeight: "100vh",
                background: "#f3f4f6",
                padding: "40px",
            }}
        >
            <h1
                style={{
                    textAlign: "center",
                    color: "#166534",
                    marginBottom: "10px",
                }}
            >
                🍽️ FoodBridge AI
            </h1>

            <h3
                style={{
                    textAlign: "center",
                    color: "#555",
                    marginBottom: "40px",
                }}
            >
                Welcome 👋
            </h3>

            <div
                style={{
                    textAlign: "center",
                    marginBottom: "30px",
                    color: "#166534",
                    fontWeight: "bold",
                }}
            >
                Logged in as: {role}
            </div>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                    gap: "25px",
                    maxWidth: "1000px",
                    margin: "0 auto",
                }}
            >
                {cards.map((card) => (
                    <Link
                        key={card.title}
                        to={card.path}
                        style={{ textDecoration: "none" }}
                    >
                        <div
                            style={{
                                background: "#fff",
                                borderRadius: "16px",
                                padding: "30px",
                                textAlign: "center",
                                boxShadow: "0 6px 15px rgba(0,0,0,0.12)",
                                borderTop: `6px solid ${card.color}`,
                                transition: "transform 0.2s",
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateY(-5px)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0)";
                            }}
                        >
                            <div
                                style={{
                                    fontSize: "48px",
                                    marginBottom: "15px",
                                }}
                            >
                                {card.icon}
                            </div>

                            <h2
                                style={{
                                    color: "#222",
                                    fontSize: "22px",
                                }}
                            >
                                {card.title}
                            </h2>
                        </div>
                    </Link>
                ))}
            </div>

            <div
                style={{
                    textAlign: "center",
                    marginTop: "50px",
                }}
            >
                <Link to="/">
                    <button
                        style={{
                            background: "#dc2626",
                            color: "white",
                            border: "none",
                            padding: "14px 40px",
                            borderRadius: "10px",
                            fontSize: "18px",
                            fontWeight: "bold",
                            cursor: "pointer",
                        }}
                    >
                        🚪 Logout
                    </button>
                </Link>
            </div>
        </div>
    );
}

export default Dashboard;