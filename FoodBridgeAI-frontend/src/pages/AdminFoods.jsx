import { useEffect, useMemo, useState } from "react";
import StatusBadge from "../components/StatusBadge";
import { getAdminFoods } from "../services/adminService";

const FOOD_STATUS_FILTERS = [
    "ALL",
    "AVAILABLE",
    "REQUESTED",
    "COMPLETED",
    "EXPIRED",
];

function getFoodStatus(food) {
    if (food.expiryTime && new Date(food.expiryTime) < new Date()) {
        return "EXPIRED";
    }

    if (food.status === "UNAVAILABLE") {
        return "REQUESTED";
    }

    return String(food.status || "UNKNOWN").toUpperCase();
}

function formatDateTime(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        });
}

function AdminFoods() {
    const [foods, setFoods] = useState([]);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        let isCurrent = true;

        getAdminFoods()
            .then((response) => {
                if (isCurrent) {
                    setFoods(response.data);
                }
            })
            .catch((error) => {
                console.error("Failed to load admin food listings:", error);
                if (isCurrent) {
                    setErrorMessage(
                        error.response?.data?.message || "Unable to load food listings."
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

    const filteredFoods = useMemo(
        () => foods.filter((food) =>
            statusFilter === "ALL" || getFoodStatus(food) === statusFilter
        ),
        [foods, statusFilter]
    );

    return (
        <main className="fb-page py-4 py-md-5">
            <div className="container">
                <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
                    <div>
                        <p className="text-success fw-semibold mb-1">Administration</p>
                        <h1 className="h2 fw-bold text-forest mb-1">Master Food Listings</h1>
                        <p className="text-secondary mb-0">
                            Review and filter food posts across the platform.
                        </p>
                    </div>
                    <div
                        className="d-flex flex-wrap gap-2"
                        role="group"
                        aria-label="Filter food listings by status"
                    >
                        {FOOD_STATUS_FILTERS.map((status) => (
                            <button
                                key={status}
                                type="button"
                                className={`btn btn-sm rounded-pill ${
                                    statusFilter === status
                                        ? "btn-success"
                                        : "btn-outline-success"
                                }`}
                                aria-pressed={statusFilter === status}
                                onClick={() => setStatusFilter(status)}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {errorMessage && (
                    <div className="alert alert-danger rounded-3" role="alert">
                        {errorMessage}
                    </div>
                )}

                <div className="table-responsive card border-0 shadow-sm rounded-3">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th scope="col">Food</th>
                                <th scope="col">Quantity</th>
                                <th scope="col">Donor</th>
                                <th scope="col">City</th>
                                <th scope="col">Expiry</th>
                                <th scope="col">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && filteredFoods.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center text-secondary py-4">
                                        {foods.length === 0
                                            ? "No food listings found."
                                            : "No food listings match this status."}
                                    </td>
                                </tr>
                            )}
                            {filteredFoods.map((food) => (
                                <tr key={food.id}>
                                    <td className="fw-semibold">{food.foodName}</td>
                                    <td>{food.quantity}</td>
                                    <td>{food.donorEmail}</td>
                                    <td>{food.city}</td>
                                    <td>{formatDateTime(food.expiryTime)}</td>
                                    <td><StatusBadge status={getFoodStatus(food)} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    );
}

export default AdminFoods;
