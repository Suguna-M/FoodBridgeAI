import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import NotificationBell from "./NotificationBell";
import { clearAuthState, useAuthState } from "../hooks/useAuthState";

function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { token, role } = useAuthState();

    const linkClass = ({ isActive }) =>
        `nav-link${isActive ? " active" : ""}`;

    const handleLogout = () => {
        clearAuthState();
        navigate("/login");
    };
    const brandPath = !token ? "/" : role === "ADMIN" ? "/admin" : "/dashboard";

    return (
        <nav className="navbar navbar-expand-lg navbar-dark fb-navbar sticky-top py-2">
            <div className="container">
                <Link className="navbar-brand fw-bold" to={brandPath}>
                    FoodBridge
                </Link>
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#fbNav"
                    aria-controls="fbNav"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="fbNav" key={location.pathname}>
                    <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
                        {!token && (
                            <>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/login">
                                        Login
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/register">
                                        Create Account
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {token && role === "DONOR" && (
                            <>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/dashboard">
                                        Donor Dashboard
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/donate">
                                        Post Food
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/my-donations">
                                        My Donations
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/received-requests">
                                        Requests
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {token && role === "NGO" && (
                            <>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/dashboard">
                                        NGO Dashboard
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/foods">
                                        Available Food
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/my-requests">
                                        My Requests
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {token && role === "ADMIN" && (
                            <>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/admin">
                                        Dashboard
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/admin/users">
                                        Manage Users
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={linkClass} to="/admin/foods">
                                        Food Listings
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {token && (
                            <li className="nav-item ms-lg-2">
                                <NotificationBell />
                            </li>
                        )}

                        {token && (
                            <li className="nav-item ms-lg-2">
                                <button
                                    className="btn btn-outline-light btn-sm"
                                    type="button"
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
