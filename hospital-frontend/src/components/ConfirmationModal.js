import React from "react";

function ConfirmationModal({ show, title = "Confirm Action", message, onConfirm, onCancel }) {
    if (!show) return null;

    return (
        <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px"
        }}>
            <div style={{
                background: "var(--card)",
                color: "var(--text)",
                borderRadius: "var(--radius)",
                maxWidth: "450px",
                width: "100%",
                boxShadow: "var(--shadow)",
                border: "1px solid var(--border)",
                overflow: "hidden",
                animation: "scaleUp 0.2s ease"
            }}>
                <style>{`
                    @keyframes scaleUp {
                        from { transform: scale(0.95); opacity: 0; }
                        to { transform: scale(1); opacity: 1; }
                    }
                `}</style>
                <div style={{
                    padding: "20px",
                    borderBottom: "1px solid var(--border)",
                    fontWeight: "700",
                    fontSize: "1.2rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between"
                }}>
                    <span>{title}</span>
                </div>
                <div style={{ padding: "20px", fontSize: "1rem", lineHeight: 1.5, color: "var(--text)" }}>
                    {message}
                </div>
                <div style={{
                    padding: "15px 20px",
                    background: "var(--light)",
                    borderTop: "1px solid var(--border)",
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "10px"
                }}>
                    <button 
                        onClick={onCancel}
                        className="btn btn-outline-secondary"
                        style={{ borderRadius: "8px", fontWeight: "600", padding: "8px 16px" }}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={onConfirm}
                        className="btn btn-danger"
                        style={{ borderRadius: "8px", fontWeight: "600", padding: "8px 16px" }}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmationModal;
