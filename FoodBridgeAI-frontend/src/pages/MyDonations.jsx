import { useEffect, useState } from "react";
import { getMyDonations } from "../services/foodService";
import StatusBadge from "../components/StatusBadge";

function MyDonations() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  const email = localStorage.getItem("email");

  useEffect(() => {
    let isCurrent = true;

    const fetchMyDonations = async () => {
      try {
        const response = await getMyDonations(email);
        if (isCurrent) {
          setFoods(response.data);
        }
      } catch (error) {
        console.error("Error fetching donations:", error);
        alert("Failed to load your donations.");
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    fetchMyDonations();

    return () => {
      isCurrent = false;
    };
  }, [email]);

  return (
    <div className="fb-page py-4 py-md-5">
      <div className="container">
        <h1 className="text-center fw-bold text-forest mb-4">My Donations</h1>

        {loading ? (
          <h2 className="h4 text-center text-secondary">Loading...</h2>
        ) : foods.length === 0 ? (
          <h2 className="h4 text-center text-secondary">
            You haven&apos;t donated any food yet.
          </h2>
        ) : (
          <div className="table-responsive card border-0 shadow-sm rounded-3">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Food</th>
                  <th>Quantity</th>
                  <th>City</th>
                  <th>Address</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {foods.map((food) => (
                  <tr key={food.id}>
                    <td className="fw-semibold">{food.foodName}</td>
                    <td>{food.quantity}</td>
                    <td>{food.city}</td>
                    <td>{food.address}</td>
                    <td>{food.expiryTime}</td>
                    <td>
                      <StatusBadge status={food.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyDonations;
