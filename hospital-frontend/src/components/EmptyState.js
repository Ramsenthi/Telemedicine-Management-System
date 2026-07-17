import React from "react";
import { FaInbox } from "react-icons/fa";

function EmptyState({ title = "No data found", message = "There is currently no information to show in this view." }) {
    return (
        <div style={{
            padding: "50px 20px",
            textAlign: "center",
            background: "var(--card)",
            color: "var(--text-muted)",
            borderRadius: "var(--radius)",
            border: "1px dashed var(--border)",
            margin: "20px 0"
        }}>
            <FaInbox size={48} style={{ color: "var(--text-muted)", opacity: 0.5, marginBottom: "15px" }} />
            <h5 style={{ color: "var(--text)", fontWeight: "600", marginBottom: "8px" }}>{title}</h5>
            <p style={{ fontSize: "0.95rem", margin: 0 }}>{message}</p>
        </div>
    );
}

export default EmptyState;
