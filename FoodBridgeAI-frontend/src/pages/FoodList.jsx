import { useEffect, useMemo, useState } from "react";
import { getAvailableFood } from "../services/foodService";
import { createRequest } from "../services/requestService";

function FoodList() {

    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [cityFilter, setCityFilter] = useState("");

    useEffect(() => {
        fetchFoods();
    }, []);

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

    const handleRequestFood = async (foodId) => {

        const receiverEmail = localStorage.getItem("email");

        try {

            const response = await createRequest(foodId, receiverEmail);

            alert(response.data);

            fetchFoods();

        } catch (error) {

            console.error(error);

            alert(error.response?.data || "Request Failed");

        }
    };

    const isExpired = (expiryTime) => {
        return new Date(expiryTime) < new Date();
    };

    const cities = useMemo(() => {
        return [...new Set(foods.map(food => food.city))];
    }, [foods]);

    const filteredFoods = foods.filter(food => {

        const matchesSearch =
            food.foodName.toLowerCase().includes(search.toLowerCase());

        const matchesCity =
            cityFilter === "" || food.city === cityFilter;

        return matchesSearch && matchesCity;

    });

    return (

        <div
            style={{
                padding: "30px",
                background: "#f5f7fa",
                minHeight: "100vh",
            }}
        >

            <h1
                style={{
                    textAlign: "center",
                    marginBottom: "30px",
                }}
            >
                🍱 Available Food Donations
            </h1>

            {/* Search & Filter */}

            <div
                style={{
                    display: "flex",
                    gap: "15px",
                    justifyContent: "center",
                    flexWrap: "wrap",
                    marginBottom: "30px",
                }}
            >

                <input
                    type="text"
                    placeholder="🔍 Search food..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        padding: "12px",
                        width: "280px",
                        borderRadius: "8px",
                        border: "1px solid #ccc",
                    }}
                />

                <select
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                    style={{
                        padding: "12px",
                        width: "220px",
                        borderRadius: "8px",
                        border: "1px solid #ccc",
                    }}
                >
                    <option value="">All Cities</option>

                    {cities.map(city => (
                        <option key={city} value={city}>
                            {city}
                        </option>
                    ))}

                </select>

            </div>

            {loading ? (

                <h3 style={{ textAlign: "center" }}>
                    Loading...
                </h3>

            ) : filteredFoods.length === 0 ? (

                <h3 style={{ textAlign: "center" }}>
                    No matching food donations found.
                </h3>

            ) : (

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
                        gap: "25px",
                    }}
                >

                    {filteredFoods.map((food) => (

                        <div
                            key={food.id}
                            style={{
                                background: "#fff",
                                borderRadius: "15px",
                                padding: "20px",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                            }}
                        >

                            <h2 style={{ color: "#2e7d32" }}>
                                🍛 {food.foodName}
                            </h2>

                            <p><strong>📦 Quantity:</strong> {food.quantity}</p>

                            <p><strong>📍 City:</strong> {food.city}</p>

                            <p><strong>⏰ Expiry:</strong> {food.expiryTime}</p>

                            <p><strong>📧 Donor:</strong> {food.donorEmail}</p>

                            <p>
                                <strong>Status:</strong>{" "}
                                <span
                                    style={{
                                        color: isExpired(food.expiryTime)
                                            ? "#dc2626"
                                            : "#16a34a",
                                        fontWeight: "bold",
                                    }}
                                >
                                    {isExpired(food.expiryTime)
                                        ? "EXPIRED"
                                        : food.status}
                                </span>
                            </p>

                            {food.donorEmail === localStorage.getItem("email") ? (

                                <button
                                    disabled
                                    style={{
                                        width: "100%",
                                        marginTop: "15px",
                                        padding: "12px",
                                        border: "none",
                                        borderRadius: "8px",
                                        background: "#9e9e9e",
                                        color: "white",
                                    }}
                                >
                                    Your Donation
                                </button>

                            ) : isExpired(food.expiryTime) ? (

                                <button
                                    disabled
                                    style={{
                                        width: "100%",
                                        marginTop: "15px",
                                        padding: "12px",
                                        border: "none",
                                        borderRadius: "8px",
                                        background: "#ef4444",
                                        color: "white",
                                    }}
                                >
                                    Expired
                                </button>

                            ) : (

                                <button
                                    onClick={() => handleRequestFood(food.id)}
                                    style={{
                                        width: "100%",
                                        marginTop: "15px",
                                        padding: "12px",
                                        border: "none",
                                        borderRadius: "8px",
                                        background: "#22c55e",
                                        color: "white",
                                        cursor: "pointer",
                                        fontSize: "16px",
                                    }}
                                >
                                    Request Food
                                </button>

                            )}

                        </div>

                    ))}

                </div>

            )}

        </div>

    );
}

export default FoodList;