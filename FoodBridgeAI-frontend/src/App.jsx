import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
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
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminFoods from "./pages/AdminFoods";
import { useAuthState } from "./hooks/useAuthState";

function ProtectedRoute({ children, allowedRoles }) {
    const { token, role } = useAuthState();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Unauthorized />;
    }

    return children;
}

function App() {
    return (
        <BrowserRouter>
            <Navbar />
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

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/users"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminUsers />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/foods"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminFoods />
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