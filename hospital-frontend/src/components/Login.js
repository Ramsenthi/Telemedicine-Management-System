import React, { useState } from "react";
import AuthService from "../services/AuthService";
import Register from "./Register";
import { showToast } from "./Toast";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [showOtpScreen, setShowOtpScreen] = useState(false);
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const login = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await AuthService.login(username, password);

            console.log("LOGIN RESPONSE", response.data);

            if (response.data.requiresOtp) {
                setShowOtpScreen(true);
                showToast("Verification code sent to your email", "info");
            } else {
                completeLogin(response.data);
            }
        } catch (error) {
            console.log(error);
            setError("Invalid Username or Password");
            showToast("Invalid Username or Password", "danger");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await AuthService.verifyOtp(username, otp);

            console.log("OTP VERIFICATION RESPONSE", response.data);
            completeLogin(response.data);
        } catch (err) {
            console.log(err);
            setError("Invalid or expired OTP");
            showToast("Invalid or expired OTP", "danger");
        } finally {
            setLoading(false);
        }
    };

    const completeLogin = (data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);

        if (data.patientId) {
            localStorage.setItem("patientId", data.patientId);
        }
        if (data.doctorId) {
            localStorage.setItem("doctorId", data.doctorId);
        }

        showToast("Login Successful", "success");
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    };

    // Render registration screen if toggled
    if (isRegisterMode) {
        return <Register toggleView={() => setIsRegisterMode(false)} />;
    }

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--background)", padding: "20px" }}>
            <div className="card shadow-sm border-0" style={{ maxWidth: "450px", width: "100%", borderRadius: "var(--radius)", background: "var(--card)", border: "1px solid var(--border)" }}>
                <div className="card-body p-4" style={{ color: "var(--text)" }}>
                    <h2 className="text-center mb-4 text-primary" style={{ fontWeight: "700" }}>
                        {showOtpScreen ? "🔑 Security Verification" : "🏥 Telemedicine Login"}
                    </h2>

                    {error && <div className="alert alert-danger text-center" style={{ borderRadius: "8px" }}>{error}</div>}

                    {showOtpScreen ? (
                        <form onSubmit={handleVerifyOtp}>
                            <p className="text-muted text-center mb-4">
                                Enter the 6-digit OTP code sent to your email to authenticate your session.
                            </p>

                            <div className="mb-4">
                                <label className="form-label" style={{ fontWeight: "500" }}>One-Time Password</label>
                                <input
                                    type="text"
                                    className="form-control text-center"
                                    placeholder="Enter 6-digit OTP"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    maxLength={6}
                                    required
                                    style={{
                                        background: "var(--input-bg)",
                                        color: "var(--text)",
                                        borderColor: "var(--border)",
                                        fontSize: "20px",
                                        letterSpacing: "4px",
                                        fontWeight: "600"
                                    }}
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100 mb-3 verify-btn"
                                disabled={loading}
                                style={{ borderRadius: "8px", fontWeight: "600", padding: "10px" }}
                            >
                                {loading ? (
                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                ) : (
                                    "Verify OTP"
                                )}
                            </button>

                            <button
                                type="button"
                                className="btn btn-outline-secondary w-100"
                                onClick={() => {
                                    setShowOtpScreen(false);
                                    setOtp("");
                                    setPassword("");
                                }}
                                style={{ borderRadius: "8px", fontWeight: "500" }}
                            >
                                Back to Login
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={login}>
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

                            <div className="mb-4">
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

                            <button
                                type="submit"
                                className="btn btn-primary w-100 mb-3"
                                disabled={loading}
                                style={{ borderRadius: "8px", fontWeight: "600", padding: "10px" }}
                            >
                                {loading ? (
                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                ) : (
                                    "Login"
                                )}
                            </button>

                            <div className="text-center">
                                <span className="text-muted">Don't have an account? </span>
                                <button
                                    type="button"
                                    className="btn btn-link p-0 align-baseline"
                                    onClick={() => setIsRegisterMode(true)}
                                    style={{ fontWeight: "600" }}
                                >
                                    Register here
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Login;