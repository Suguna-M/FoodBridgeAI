import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authService";
import { saveAuthState } from "../hooks/useAuthState";

function Register() {

    const navigate = useNavigate();
    const [user, setUser] = useState({
        fullName: "",
        email: "",
        password: "",
        role: "DONOR"
    });

    const handleChange = (e) => {
        setUser({
            ...user,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await register(user);
            const { token, role, userId, name, email } = response.data;

            if (!token) {
                alert(response.data?.message || "Registration Failed");
                return;
            }

            saveAuthState({
                token,
                role: role || user.role,
                email: email || user.email,
                name: name || user.fullName,
                userId,
            });

            navigate("/dashboard");
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message
                    || error.response?.data
                    || "Registration Failed"
            );
        }
    };

    return (
        <div className="fb-page d-flex align-items-center py-4">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-12 col-md-8 col-lg-5">
                        <div className="card border-0 shadow-sm rounded-3">
                            <div className="card-body p-4 p-md-5">
                                <h1 className="h2 fw-bold text-forest mb-1">Register</h1>
                                <p className="text-secondary mb-4">Join as a donor or an NGO.</p>

                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="fullName">Full name</label>
                                        <input
                                            id="fullName"
                                            className="form-control"
                                            type="text"
                                            name="fullName"
                                            placeholder="Full Name"
                                            value={user.fullName}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="email">Email</label>
                                        <input
                                            id="email"
                                            className="form-control"
                                            type="email"
                                            name="email"
                                            placeholder="Email"
                                            value={user.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="password">Password</label>
                                        <input
                                            id="password"
                                            className="form-control"
                                            type="password"
                                            name="password"
                                            placeholder="Password"
                                            value={user.password}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="role">Role</label>
                                        <select
                                            id="role"
                                            className="form-select"
                                            name="role"
                                            value={user.role}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="DONOR">Donor</option>
                                            <option value="NGO">NGO</option>
                                        </select>
                                    </div>

                                    <button className="btn btn-success w-100 py-2 fw-semibold" type="submit">
                                        Register
                                    </button>
                                </form>

                                <p className="text-secondary mt-4 mb-0">
                                    Already registered? <Link to="/login">Login</Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;
