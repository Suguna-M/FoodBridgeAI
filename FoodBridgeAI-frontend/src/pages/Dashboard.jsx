import { Link } from "react-router-dom";
import { useAuthState } from "../hooks/useAuthState";

function Dashboard() {

    const { role } = useAuthState();

    const donorCards = [
        {
            title: "Donate Food",
            icon: "🍱",
            path: "/donate",
        },
        {
            title: "My Donations",
            icon: "📦",
            path: "/my-donations",
        },
        {
            title: "Received Requests",
            icon: "📥",
            path: "/received-requests",
        },
    ];

    const ngoCards = [
        {
            title: "Available Food",
            icon: "📋",
            path: "/foods",
        },
        {
            title: "My Requests",
            icon: "📨",
            path: "/my-requests",
        },
    ];

    const adminCards = [
        {
            title: "Admin Dashboard",
            icon: "🛡️",
            path: "/admin",
        },
    ];

    const cards = role === "DONOR"
        ? donorCards
        : role === "NGO"
            ? ngoCards
            : role === "ADMIN"
                ? adminCards
                : [];

    return (
        <div className="fb-page py-4 py-md-5">
            <div className="container">
                <div className="text-center mb-4">
                    <h1 className="fw-bold text-forest mb-2">FoodBridge AI</h1>
                    <h2 className="h4 text-secondary fw-normal mb-3">Welcome</h2>
                    <span className="badge rounded-pill badge-status badge-available">
                        Logged in as: {role}
                    </span>
                </div>

                <div className="row g-4 justify-content-center">
                    {cards.map((card) => (
                        <div key={card.title} className="col-12 col-md-4">
                            <Link to={card.path} className="text-decoration-none">
                                <div className="card border-0 shadow-sm rounded-3 fb-card h-100">
                                    <div className="card-body text-center p-4">
                                        <div className="display-4 mb-3">{card.icon}</div>
                                        <h2 className="h5 fw-bold text-forest mb-0">{card.title}</h2>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
