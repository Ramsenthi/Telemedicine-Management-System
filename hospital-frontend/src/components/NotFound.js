import React from "react";
import { FaHeartbeat } from "react-icons/fa";

function NotFound({ setPage }) {
    return (
        <div style={{
            padding: "80px 20px",
            textAlign: "center",
            background: "var(--card)",
            color: "var(--text)",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow)",
            border: "1px solid var(--border)",
            margin: "40px auto",
            maxWidth: "600px"
        }}>
            <FaHeartbeat size={64} style={{ color: "var(--danger)", animation: "heartbeat 1.5s infinite", marginBottom: "20px" }} />
            <style>{`
                @keyframes heartbeat {
                    0% { transform: scale(1); }
                    14% { transform: scale(1.1); }
                    28% { transform: scale(1); }
                    42% { transform: scale(1.1); }
                    70% { transform: scale(1); }
                }
            `}</style>
            <h1 style={{ fontSize: "3rem", fontWeight: "800", marginBottom: "10px" }}>404</h1>
            <h3 style={{ fontWeight: "600", marginBottom: "15px" }}>Page Not Found</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: "30px" }}>
                The resource or telemedicine directory you are looking for does not exist or has been relocated.
            </p>
            <button 
                onClick={() => setPage("dashboard")}
                className="btn btn-primary"
                style={{ borderRadius: "8px", fontWeight: "600", padding: "10px 24px" }}
            >
                Back to Dashboard
            </button>
        </div>
    );
}

export default NotFound;
