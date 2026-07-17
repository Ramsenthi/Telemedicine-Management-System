import React, { useState, useEffect } from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from "react-icons/fa";

function Toast() {
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        const handleToast = (e) => {
            const { message, type = "success" } = e.detail;
            const id = Date.now();
            setToasts((prev) => [...prev, { id, message, type }]);

            setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== id));
            }, 4000);
        };

        window.addEventListener("show-toast", handleToast);
        return () => window.removeEventListener("show-toast", handleToast);
    }, []);

    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <>
            <style>{`
                @keyframes slideIn {
                    from { transform: translateX(120%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                .toast-item {
                    animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }
            `}</style>
            <div style={{
                position: "fixed",
                bottom: "20px",
                right: "20px",
                zIndex: 9999,
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                maxWidth: "350px",
                width: "calc(100% - 40px)"
            }}>
                {toasts.map((toast) => {
                    let bgColor = "var(--success)";
                    let icon = <FaCheckCircle />;
                    if (toast.type === "danger" || toast.type === "error") {
                        bgColor = "var(--danger)";
                        icon = <FaExclamationCircle />;
                    } else if (toast.type === "warning") {
                        bgColor = "var(--warning)";
                        icon = <FaExclamationCircle />;
                    } else if (toast.type === "info") {
                        bgColor = "var(--primary)";
                        icon = <FaInfoCircle />;
                    }

                    return (
                        <div key={toast.id} className="toast-item" style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "12px 16px",
                            background: bgColor,
                            color: "#ffffff",
                            borderRadius: "8px",
                            boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)",
                            fontSize: "0.95rem"
                        }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                {icon}
                                <span>{toast.message}</span>
                            </div>
                            <button 
                                onClick={() => removeToast(toast.id)}
                                style={{
                                    background: "none",
                                    border: "none",
                                    color: "#ffffff",
                                    cursor: "pointer",
                                    opacity: 0.8,
                                    padding: 0,
                                    display: "flex",
                                    marginLeft: "10px"
                                }}
                            >
                                <FaTimes />
                            </button>
                        </div>
                    );
                })}
            </div>
        </>
    );
}

export const showToast = (message, type = "success") => {
    window.dispatchEvent(new CustomEvent("show-toast", { detail: { message, type } }));
};

export default Toast;
