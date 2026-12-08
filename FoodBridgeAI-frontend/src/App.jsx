import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DonateFood from "./pages/DonateFood";
import FoodList from "./pages/FoodList";
import MyDonations from "./pages/MyDonations";
import MyRequests from "./pages/MyRequests";
import ReceivedRequests from "./pages/ReceivedRequests";
import Unauthorized from "./pages/Unauthorized";

function ProtectedRoute({ children, allowedRoles }) {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token) {
        return <Unauthorized />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Unauthorized />;
    }

    return children;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public Routes */}
                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                {/* Protected Dashboard */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["DONOR", "NGO", "ADMIN"]}>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                {/* DONOR Only */}
                <Route
                    path="/donate"
                    element={
                        <ProtectedRoute allowedRoles={["DONOR"]}>
                            <DonateFood />
                        </ProtectedRoute>
                    }
                />

                {/* DONOR + NGO */}
                <Route
                    path="/foods"
                    element={
                        <ProtectedRoute allowedRoles={["DONOR", "NGO"]}>
                            <FoodList />
                        </ProtectedRoute>
                    }
                />

                {/* DONOR Only */}
                <Route
                    path="/my-donations"
                    element={
                        <ProtectedRoute allowedRoles={["DONOR"]}>
                            <MyDonations />
                        </ProtectedRoute>
                    }
                />

                {/* NGO Only */}
                <Route
                    path="/my-requests"
                    element={
                        <ProtectedRoute allowedRoles={["NGO"]}>
                            <MyRequests />
                        </ProtectedRoute>
                    }
                />

                {/* DONOR Only */}
                <Route
                    path="/received-requests"
                    element={
                        <ProtectedRoute allowedRoles={["DONOR"]}>
                            <ReceivedRequests />
                        </ProtectedRoute>
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;