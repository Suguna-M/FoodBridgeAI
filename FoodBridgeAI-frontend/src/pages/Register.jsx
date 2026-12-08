import { useState } from "react";
import { register } from "../services/authService";

function Register() {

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
            alert(response.data);
        } catch (error) {
            console.error(error);
            alert("Registration Failed");
        }
    };

    return (
        <div>
            <h2>Register</h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    name="fullName"
                    placeholder="Full Name"
                    value={user.fullName}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={user.email}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={user.password}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <select
                    name="role"
                    value={user.role}
                    onChange={handleChange}
                    required
                >
                    <option value="DONOR">Donor</option>
                    <option value="NGO">NGO</option>
                </select>

                <br /><br />

                <button type="submit">
                    Register
                </button>

            </form>
        </div>
    );
}

export default Register;