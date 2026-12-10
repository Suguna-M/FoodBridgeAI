import { useState } from "react";
import { login } from "../services/authService";
import { Link, useNavigate } from "react-router-dom";
import { saveAuthState } from "../hooks/useAuthState";

function Login() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {

            const response = await login(form);

            if (!response.data?.token) {
                alert(response.data?.message || "Login Failed");
                return;
            }

            const role = response.data.role || JSON.parse(
                atob(response.data.token.split(".")[1])
            ).role;
            saveAuthState({
                token: response.data.token,
                role,
                email: response.data.email || form.email,
                name: response.data.name,
                userId: response.data.userId,
            });

            alert(response.data.message);

            navigate("/dashboard");

        } catch (error) {

            alert(error.response?.data?.message || "Login Failed");

        }
    };

    return (
        <div className="fb-page d-flex align-items-center py-4">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-12 col-md-8 col-lg-5">
                        <div className="card border-0 shadow-sm rounded-3">
                            <div className="card-body p-4 p-md-5">
                                <h1 className="h2 fw-bold text-forest mb-1">Login</h1>
                                <p className="text-secondary mb-4">Sign in to your FoodBridge account.</p>

                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="email">Email</label>
                                        <input
                                            id="email"
                                            className="form-control"
                                            type="email"
                                            name="email"
                                            placeholder="Email"
                                            value={form.email}
                                            onChange={handleChange}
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
                                            value={form.password}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <button className="btn btn-success w-100 py-2 fw-semibold" type="submit">
                                        Login
                                    </button>
                                </form>

                                <p className="text-secondary mt-4 mb-0">
                                    New here? <Link to="/register">Create an account</Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
