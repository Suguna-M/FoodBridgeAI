import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminStats } from "../services/adminService";

const STAT_CARDS = [
    { key: "totalDonors", label: "Total Donors", icon: "🤝" },
    { key: "totalNgos", label: "Total NGOs", icon: "🏘️" },
    { key: "activeFoodListings", label: "Active Food Listings", icon: "🥗" },
    { key: "completedRedistributions", label: "Completed Redistributions", icon: "✅" },
];

const ADMIN_SECTIONS = [
    {
        title: "Manage Users",
        description: "Approve, suspend, or remove donor and NGO accounts.",
        path: "/admin/users",
        icon: "👥",
    },
    {
        title: "Food Listings",
        description: "Review and filter food listings across the platform.",
        path: "/admin/foods",
        icon: "🥗",
    },
];

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        let isCurrent = true;

        getAdminStats()
            .then((response) => {
                if (isCurrent) {
                    setStats(response.data);
                }
            })
            .catch((error) => {
                console.error("Failed to load admin statistics:", error);
                if (isCurrent) {
                    setErrorMessage(
                        error.response?.data?.message || "Unable to load platform statistics."
                    );
                }
            })
            .finally(() => {
                if (isCurrent) {
                    setLoading(false);
                }
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    return (
        <main className="fb-page py-4 py-md-5">
            <div className="container">
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4">
                    <div>
                        <p className="text-success fw-semibold mb-1">Platform overview</p>
                        <h1 className="h2 fw-bold text-forest mb-0">Admin Dashboard</h1>
                    </div>
                    <span className="badge rounded-pill badge-status badge-approved">
                        Administrator
                    </span>
                </div>

                {errorMessage && (
                    <div className="alert alert-danger rounded-3" role="alert">
                        {errorMessage}
                    </div>
                )}

                <section aria-label="Platform statistics" className="mb-5">
                    <div className="row g-3">
                        {STAT_CARDS.map((card) => (
                            <div key={card.key} className="col-12 col-sm-6 col-xl-3">
                                <div className="card shadow-sm rounded-3 h-100">
                                    <div className="card-body d-flex align-items-center gap-3 p-4">
                                        <span className="fs-2" aria-hidden="true">{card.icon}</span>
                                        <div>
                                            <p className="text-secondary small fw-semibold mb-1">
                                                {card.label}
                                            </p>
                                            <p className="h3 fw-bold text-forest mb-0">
                                                {loading ? "—" : (stats?.[card.key] ?? 0)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section aria-label="Admin tools">
                    <div className="row g-4 justify-content-center">
                        {ADMIN_SECTIONS.map((section) => (
                            <div key={section.path} className="col-12 col-md-6">
                                <Link
                                    to={section.path}
                                    className="text-decoration-none"
                                >
                                    <div className="card border-0 shadow-sm rounded-3 fb-card h-100">
                                        <div className="card-body d-flex align-items-center gap-3 p-4">
                                            <span className="fs-2" aria-hidden="true">
                                                {section.icon}
                                            </span>
                                            <div>
                                                <h2 className="h5 fw-bold text-forest mb-1">
                                                    {section.title}
                                                </h2>
                                                <p className="text-secondary mb-0">
                                                    {section.description}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}

export default AdminDashboard;
