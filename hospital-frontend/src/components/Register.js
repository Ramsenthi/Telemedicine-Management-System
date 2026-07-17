import React, { useState } from "react";
import AuthService from "../services/AuthService";
import { showToast } from "./Toast";

function Register({ toggleView }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("PATIENT");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        // Client-side Validation
        if (!username || !password || !confirmPassword || !role) {
            setError("All fields are required.");
            showToast("All fields are required.", "warning");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            showToast("Passwords do not match.", "warning");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            showToast("Password must be at least 6 characters long.", "warning");
            return;
        }

        setLoading(true);

        try {
            await AuthService.register(username, password, role);
            setSuccess("Registration successful! Redirecting to login...");
            showToast("Registration successful!", "success");
            setUsername("");
            setPassword("");
            setConfirmPassword("");
            setTimeout(() => {
                toggleView();
            }, 2000);
        } catch (err) {
            console.error(err);
            const serverMessage = err.response?.data || "Registration failed. Please try again.";
            const formattedMessage = typeof serverMessage === "object" ? JSON.stringify(serverMessage) : serverMessage;
            setError(formattedMessage);
            showToast(formattedMessage, "danger");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--background)", padding: "20px" }}>
            <div className="card shadow-sm border-0" style={{ maxWidth: "500px", width: "100%", borderRadius: "var(--radius)", background: "var(--card)", border: "1px solid var(--border)" }}>
                <div className="card-body p-4" style={{ color: "var(--text)" }}>
                    <h2 className="text-center mb-4 text-primary" style={{ fontWeight: "700" }}>🏥 Create Account</h2>

                    {error && <div className="alert alert-danger" style={{ borderRadius: "8px" }}>{error}</div>}
                    {success && <div className="alert alert-success" style={{ borderRadius: "8px" }}>{success}</div>}

                    <form onSubmit={handleRegister}>
                        <div className="mb-3">
                            <label className="form-label" style={{ fontWeight: "500" }}>Username / Email</label>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="name@example.com"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label" style={{ fontWeight: "500" }}>Password</label>
                            <input
                                type="password"
                                className="form-control"
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label" style={{ fontWeight: "500" }}>Confirm Password</label>
                            <input
                                type="password"
                                className="form-control"
                                placeholder="Confirm password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label" style={{ fontWeight: "500" }}>Register As</label>
                            <select
                                className="form-select"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            >
                                <option value="PATIENT">Patient</option>
                                <option value="DOCTOR">Doctor</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-100 mb-3"
                            disabled={loading}
                            style={{ borderRadius: "8px", fontWeight: "600", padding: "10px" }}
                        >
                            {loading ? (
                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            ) : (
                                "Register"
                            )}
                        </button>

                        <div className="text-center">
                            <span className="text-muted">Already have an account? </span>
                            <button
                                type="button"
                                className="btn btn-link p-0 align-baseline"
                                onClick={toggleView}
                                style={{ fontWeight: "600" }}
                            >
                                Login here
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Register;
