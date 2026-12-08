import { useEffect, useState } from "react";
import { getMyDonations } from "../services/foodService";

function MyDonations() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  const email = localStorage.getItem("email");

  useEffect(() => {
    fetchMyDonations();
  }, []);

  const fetchMyDonations = async () => {
    try {
      const response = await getMyDonations(email);
      setFoods(response.data);
    } catch (error) {
      console.error("Error fetching donations:", error);
      alert("Failed to load your donations.");
    } finally {
      setLoading(false);
    }
  };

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
        📦 My Donations
      </h1>

      {loading ? (
        <h3 style={{ textAlign: "center" }}>Loading...</h3>
      ) : foods.length === 0 ? (
        <h3 style={{ textAlign: "center" }}>
          You haven't donated any food yet.
        </h3>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "25px",
          }}
        >
          {foods.map((food) => (
            <div
              key={food.id}
              style={{
                background: "#ffffff",
                borderRadius: "15px",
                padding: "20px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              }}
            >
              <h2 style={{ color: "#2e7d32" }}>
                🍱 {food.foodName}
              </h2>

              <p>
                <strong>📦 Quantity:</strong> {food.quantity}
              </p>

              <p>
                <strong>📍 City:</strong> {food.city}
              </p>

              <p>
                <strong>📍 Address:</strong> {food.address}
              </p>

              <p>
                <strong>⏰ Expiry:</strong> {food.expiryTime}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span
                  style={{
                    color:
                      food.status === "AVAILABLE"
                        ? "green"
                        : "red",
                    fontWeight: "bold",
                  }}
                >
                  {food.status}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyDonations;