import { useState } from "react";
import { donateFood } from "../services/foodService";
import { analyzeFood } from "../services/aiService";
import "../styles/DonateFood.css";

function DonateFood() {

    const [form, setForm] = useState({
        foodName: "",
        quantity: "",
        expiryTime: "",
        address: "",
        city: "",
        donorEmail: localStorage.getItem("email")
    });

    const [aiResult, setAiResult] = useState(null);

    const [loadingAI, setLoadingAI] = useState(false);

    const [isAnalyzed, setIsAnalyzed] = useState(false);

    const [donationSuccess, setDonationSuccess] = useState(false);

    const [submittedDonation, setSubmittedDonation] = useState(null);

    const handleChange = (e) => {

    setForm({
        ...form,
        [e.target.name]: e.target.value
        });

        // Reset previous AI analysis if user edits the form
        if (isAnalyzed) {
            setAiResult(null);
            setIsAnalyzed(false);
        }
    };

    const handleAnalyze = async () => {

        if (
            !form.foodName ||
            !form.quantity ||
            !form.expiryTime ||
            !form.city
        ) {
            alert("Please fill the required fields before AI analysis.");
            return;
        }

        try {

            setLoadingAI(true);

            const response = await analyzeFood(form);

            setAiResult(response.data);

            setIsAnalyzed(true);

        } catch (error) {

            console.log("Full Error:", error);
            console.log("Response:", error.response);
            console.log("Status:", error.response?.status);
            console.log("Data:", error.response?.data);

            alert(error.response?.data || error.message);
            
        } finally {

            setLoadingAI(false);

        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {

            await donateFood(form);

            // Save a copy of the submitted donation
            setSubmittedDonation({ ...form });

            // Show the success card
            setDonationSuccess(true);

        } catch (error) {

        console.log(error);

        console.log(error.response);

        console.log(error.response?.data);

        alert(error.response?.data || "Donation Failed");

        }
    };

    const handleDonateAnother = () => {

        setForm({
            foodName: "",
            quantity: "",
            expiryTime: "",
            address: "",
            city: "",
            donorEmail: localStorage.getItem("email")
        });

        setAiResult(null);

        setIsAnalyzed(false);

        setSubmittedDonation(null);

        setDonationSuccess(false);

    };

    const handleGoToDashboard = () => {

        window.location.href = "/dashboard";

    };

    const formatDateTime = (dateTime) => {

        if (!dateTime) return "";

        return new Date(dateTime).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });

    };

    return (

    <div className="donate-page">

        

        {donationSuccess ? (

            <div className="success-card">
                <h2 style={{ color: "#2E7D32" }}>
                    🎉 Donation Submitted Successfully!
                </h2>

                <div
                    style={{
                        margin: "25px 0",
                        padding: "20px",
                        backgroundColor: "#ffffff",
                        borderRadius: "10px",
                        border: "1px solid #ddd",
                        textAlign: "left"
                    }}
                >
                    <h3 style={{ marginBottom: "15px" }}>Donation Summary</h3>

                    <p>
                        <strong>Food:</strong> {submittedDonation?.foodName}
                    </p>

                    <p>
                        <strong>Quantity:</strong> {submittedDonation?.quantity}
                    </p>

                    <p>
                        <strong>City:</strong> {submittedDonation?.city}
                    </p>

                    <p>
                        <strong>Expiry Time:</strong> {formatDateTime(submittedDonation?.expiryTime)}
                    </p>
                </div>

                <p style={{ marginTop: "15px", fontSize: "16px" }}>
                    Thank you for helping reduce food waste.
                </p>

                <p style={{ color: "#555" }}>
                    Your contribution can make a real difference to someone in need.
                </p>

                <p
                    style={{
                        marginTop: "20px",
                        fontWeight: "bold",
                        color: "#2E7D32"
                    }}
                >
                    ❤️ Thank you for supporting FoodBridge AI
                </p>

                <div
                    style={{
                        marginTop: "30px",
                        display: "flex",
                        justifyContent: "center",
                        gap: "15px",
                        flexWrap: "wrap"
                    }}
                >
                    <button
                        className="btn secondary-button"
                        type="button"
                        onClick={handleDonateAnother}
                    >
                        🍱 Donate Another Food
                    </button>

                    <button
                        className="btn primary-button"
                        type="button"
                        onClick={handleGoToDashboard}
                    >
                        🏠 Go to Dashboard
                    </button>
                </div>
            </div>

        ) : (
            <>
            <div className="donate-header">

                <h1>🍱 Donate Food</h1>

                <p>
                    Share surplus food and help reduce food waste with AI-powered safety analysis.
                </p>

            </div>

            <form className="donate-form shadow-sm rounded-3 border-0" onSubmit={handleSubmit}>

                <div className="mb-3">
                    <label className="form-label" htmlFor="foodName">Food name</label>
                    <input
                        id="foodName"
                        className="form-control donate-input"
                        type="text"
                        name="foodName"
                        placeholder="Food Name"
                        value={form.foodName}
                        onChange={handleChange}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="quantity">Quantity</label>
                    <input
                        id="quantity"
                        className="form-control donate-input"
                        type="text"
                        name="quantity"
                        placeholder="Quantity"
                        value={form.quantity}
                        onChange={handleChange}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="expiryTime">Expiry time</label>
                    <input
                        id="expiryTime"
                        className="form-control donate-input"
                        type="datetime-local"
                        name="expiryTime"
                        value={form.expiryTime}
                        onChange={handleChange}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="address">Address</label>
                    <input
                        id="address"
                        className="form-control donate-input"
                        type="text"
                        name="address"
                        placeholder="Address"
                        value={form.address}
                        onChange={handleChange}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="city">City</label>
                    <input
                        id="city"
                        className="form-control donate-input"
                        type="text"
                        name="city"
                        placeholder="City"
                        value={form.city}
                        onChange={handleChange}
                    />
                </div>

                <button
                    className="ai-button"
                    type="button"
                    onClick={handleAnalyze}
                    disabled={loadingAI}
                >
                    {loadingAI
                        ? "Analyzing..."
                        : isAnalyzed
                            ? "Re-analyze with AI"
                            : "Analyze with AI"}
                    </button>

                {aiResult && (
                    <div className={`ai-card ${aiResult.safeToDonate ? "safe" : "unsafe"}`}>
                        <h2>🤖 AI Food Safety Assessment</h2>

                        <p>
                            <strong>Safe to Donate:</strong>{" "}

                            <span
                                className={
                                    aiResult.safeToDonate
                                        ? "status-badge safe-badge"
                                        : "status-badge danger-badge"
                                }
                            >
                                {aiResult.safeToDonate ? "✅ Yes" : "❌ No"}
                            </span>

                        </p>

                        <p>
                            <strong>Freshness:</strong> {" "}
                            <span className="status-badge fresh-badge">
                                {aiResult.freshness}
                            </span>
                        </p>

                        <p>
                            <strong>Risk Level:</strong>{" "}

                            <span
                                className={
                                    aiResult.riskLevel === "Low"
                                        ? "status-badge low-risk"
                                        : "status-badge high-risk"
                                }
                            >
                                {aiResult.riskLevel}
                            </span>

                        </p>

                        <p>
                            <strong>Estimated Shelf Life:</strong>{" "}
                            {aiResult.estimatedShelfLife}
                        </p>

                        <div className="status-row">
                            <strong>Donation Urgency:</strong>

                            <span
                                className={`status-badge ${
                                    aiResult.donationUrgency === "Normal"
                                        ? "normal-badge"
                                        : aiResult.donationUrgency === "Donate Soon"
                                        ? "soon-badge"
                                        : aiResult.donationUrgency === "Urgent Pickup Required"
                                        ? "urgent-badge"
                                        : "danger-badge"
                                }`}
                            >
                                {aiResult.donationUrgency}
                            </span>
                        </div>

                        <p>
                            <strong>Storage Recommendation:</strong>{" "}
                            {aiResult.storageRecommendation}
                        </p>

                        <p>
                            <strong>Reason:</strong> {aiResult.reason}
                        </p>
                    </div>
                )}

                <button
                    className="donate-button"
                    type="submit"
                    disabled={!isAnalyzed || !aiResult?.safeToDonate}
                >
                    Donate Food
                </button>

            </form>
            </>

)}

</div>
);
}

export default DonateFood;