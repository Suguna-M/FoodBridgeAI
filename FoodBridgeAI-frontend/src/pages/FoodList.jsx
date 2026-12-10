import { useEffect, useMemo, useState } from "react";
import { getAvailableFood } from "../services/foodService";
import { createRequest, getMyRequests } from "../services/requestService";
import StatusBadge from "../components/StatusBadge";
import { reportIssue } from "../services/notificationService";

const DEFAULT_CITIES = [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Bengaluru",
    "Hyderabad",
    "Mumbai",
    "Delhi",
];

const normalizeCity = (city) => city?.trim().toLowerCase() ?? "";

function FoodList() {

    const [foods, setFoods] = useState([]);
    const [requestedFoodIds, setRequestedFoodIds] = useState(() => new Set());
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [cityFilter, setCityFilter] = useState("");
    const isNgo = localStorage.getItem("role")?.toUpperCase() === "NGO";

    const fetchFoods = async () => {

        try {

            const response = await getAvailableFood();
            setFoods(response.data);

        } catch (error) {

            console.error("Error fetching foods:", error);
            alert("Failed to load available food.");

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        let isCurrent = true;

        getAvailableFood()
            .then(response => {
                if (isCurrent) {
                    setFoods(response.data);
                }
            })
            .catch(error => {
                console.error("Error fetching foods:", error);
                alert("Failed to load available food.");
            })
            .finally(() => {
                if (isCurrent) {
                    setLoading(false);
                }
            });

        const receiverEmail = localStorage.getItem("email");
        if (localStorage.getItem("role")?.toUpperCase() === "NGO" && receiverEmail) {
            getMyRequests(receiverEmail)
                .then(response => {
                    const foodIds = response.data
                        .map(request => request.foodId)
                        .filter(foodId => foodId !== null && foodId !== undefined)
                        .map(String);

                    if (isCurrent) {
                        setRequestedFoodIds(previousIds => new Set([...previousIds, ...foodIds]));
                    }
                })
                .catch(error => {
                    console.error("Error fetching existing food requests:", error);
                    alert("Failed to load your existing food requests.");
                });
        }

        return () => {
            isCurrent = false;
        };
    }, []);

    const markFoodAsRequested = (foodId) => {
        setRequestedFoodIds(previousIds => new Set([...previousIds, String(foodId)]));
    };

    const handleRequestFood = async (foodId) => {

        const receiverEmail = localStorage.getItem("email");

        try {

            await createRequest(foodId, receiverEmail);
            markFoodAsRequested(foodId);
            fetchFoods();

        } catch (error) {

            console.error(error);

            const message = error.response?.data;
            if (typeof message === "string" && message.toLowerCase().includes("already requested this food")) {
                markFoodAsRequested(foodId);
                return;
            }

            alert(message || "Request Failed");
        }
    };

    const handleReportFood = async (food) => {
        const reason = window.prompt("Briefly describe why you are reporting this food listing:");
        if (!reason?.trim()) {
            return;
        }

        try {
            await reportIssue({
                targetEmail: food.donorEmail,
                subject: `Food listing: ${food.foodName} (#${food.id})`,
                reason: reason.trim(),
            });
            window.alert("Report sent to Admin for review.");
        } catch (error) {
            console.error("Failed to report food listing:", error);
            const responseData = error.response?.data;
            window.alert(
                responseData?.detail
                    || responseData?.message
                    || (typeof responseData === "string" ? responseData : "Unable to send report. Please try again.")
            );
        }
    };

    const isExpired = (expiryTime) => {
        return new Date(expiryTime) < new Date();
    };

    const cities = useMemo(() => {
        const citiesByNormalizedName = new Map();

        [...DEFAULT_CITIES, ...foods.map(food => food.city)].forEach(city => {
            const trimmedCity = city?.trim();
            const normalizedCity = normalizeCity(trimmedCity);

            if (normalizedCity && !citiesByNormalizedName.has(normalizedCity)) {
                citiesByNormalizedName.set(normalizedCity, trimmedCity);
            }
        });

        return [...citiesByNormalizedName.entries()];
    }, [foods]);

    const filteredFoods = foods.filter(food => {
        if (food.status?.trim().toUpperCase() === "EXPIRED" || isExpired(food.expiryTime)) {
            return false;
        }

        const matchesSearch =
            food.foodName.toLowerCase().includes(search.toLowerCase());

        const matchesCity =
            cityFilter === "" || normalizeCity(food.city) === cityFilter;

        return matchesSearch && matchesCity;

    });

    return (
        <div className="fb-page py-4 py-md-5">
            <div className="container">
                <h1 className="text-center fw-bold text-forest mb-4">
                    Available Food Donations
                </h1>

                <div className="row g-3 justify-content-center mb-4">
                    <div className="col-12 col-md-5">
                        <label className="form-label" htmlFor="food-search">Search</label>
                        <input
                            id="food-search"
                            className="form-control"
                            type="text"
                            placeholder="Search food..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="col-12 col-md-4">
                        <label className="form-label" htmlFor="city-filter">City</label>
                        <select
                            id="city-filter"
                            className="form-select"
                            value={cityFilter}
                            onChange={(e) => setCityFilter(e.target.value)}
                        >
                            <option value="">All Cities</option>
                            {cities.map(([normalizedCity, city]) => (
                                <option key={normalizedCity} value={normalizedCity}>
                                    {city}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <h2 className="h4 text-center text-secondary">Loading...</h2>
                ) : filteredFoods.length === 0 ? (
                    <h2 className="h4 text-center text-secondary">
                        No matching food donations found.
                    </h2>
                ) : (
                    <div className="row g-4 justify-content-center">
                        {filteredFoods.map((food) => (
                            <div key={food.id} className="col-12 col-md-6 col-xl-4">
                                <div className="card border-0 shadow-sm rounded-3 h-100 fb-card">
                                    <div className="card-body d-flex flex-column p-4">
                                        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                                            <h2 className="h4 fw-bold text-forest mb-0">
                                                {food.foodName}
                                            </h2>
                                            <StatusBadge
                                                status={isExpired(food.expiryTime) ? "EXPIRED" : food.status}
                                            />
                                        </div>
                                        <p className="mb-2"><strong>Quantity:</strong> {food.quantity}</p>
                                        <p className="mb-2"><strong>City:</strong> {food.city}</p>
                                        <p className="mb-2"><strong>Expiry:</strong> {food.expiryTime}</p>
                                        <p className="mb-3"><strong>Donor:</strong> {food.donorEmail}</p>

                                        {food.donorEmail === localStorage.getItem("email") ? (
                                            <button className="btn btn-secondary w-100 mt-auto" disabled>
                                                Your Donation
                                            </button>
                                        ) : requestedFoodIds.has(String(food.id)) || food.status === "REQUESTED" ? (
                                            <button className="btn btn-secondary w-100 mt-auto" disabled>
                                                Requested
                                            </button>
                                        ) : isExpired(food.expiryTime) ? (
                                            <button className="btn btn-outline-secondary w-100 mt-auto" disabled>
                                                Expired
                                            </button>
                                        ) : (
                                            <button
                                                className="btn btn-success w-100 mt-auto"
                                                onClick={() => handleRequestFood(food.id)}
                                            >
                                                Request Food
                                            </button>
                                        )}
                                        {isNgo && (
                                            <button
                                                type="button"
                                                className="btn btn-outline-danger btn-sm mt-2"
                                                onClick={() => handleReportFood(food)}
                                            >
                                                Report
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default FoodList;