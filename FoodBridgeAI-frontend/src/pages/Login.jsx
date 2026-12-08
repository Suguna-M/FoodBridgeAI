import { useState } from "react";
import { login } from "../services/authService";
import { useNavigate } from "react-router-dom";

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

            // Save JWT Token
            localStorage.setItem("token", response.data.token);

            // Save Logged-in User Email
            localStorage.setItem("email", form.email);

            // Extract role from JWT
            const token = response.data.token;
            const payload = JSON.parse(atob(token.split(".")[1]));
            const role = payload.role;

            // Save Logged-in User Role
            localStorage.setItem("role", role);

            alert(response.data.message);

            navigate("/dashboard");

        } catch (error) {

            alert(error.response?.data?.message || "Login Failed");

        }
    };

    return (
        <div style={{ padding: "40px" }}>

            <h1>Login</h1>

            <form onSubmit={handleSubmit}>

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                />

                <br /><br />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                />

                <br /><br />

                <button type="submit">
                    Login
                </button>

            </form>

        </div>
    );
}

export default Login;