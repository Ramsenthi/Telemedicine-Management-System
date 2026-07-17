import React from "react";

function SkeletonLoader({ type = "table", rows = 5 }) {
    return (
        <>
            <style>{`
                @keyframes shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
                .skeleton-pulse {
                    background: linear-gradient(90deg, var(--light) 25%, var(--border) 50%, var(--light) 75%);
                    background-size: 200% 100%;
                    animation: shimmer 1.5s infinite;
                    border-radius: 6px;
                }
            `}</style>

            {type === "table" ? (
                <div style={{ width: "100%", padding: "10px 0" }}>
                    <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="skeleton-pulse" style={{ height: "40px", flex: 1 }} />
                        ))}
                    </div>
                    {Array.from({ length: rows }).map((_, rIdx) => (
                        <div key={rIdx} style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
                            {[1, 2, 3, 4, 5].map((cIdx) => (
                                <div key={cIdx} className="skeleton-pulse" style={{ height: "30px", flex: 1 }} />
                            ))}
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px", padding: "10px 0" }}>
                    {Array.from({ length: rows }).map((_, rIdx) => (
                        <div key={rIdx} style={{
                            padding: "20px",
                            background: "var(--card)",
                            borderRadius: "var(--radius)",
                            border: "1px solid var(--border)",
                            boxShadow: "var(--shadow)"
                        }}>
                            <div className="skeleton-pulse" style={{ height: "24px", width: "60%", marginBottom: "15px" }} />
                            <div className="skeleton-pulse" style={{ height: "16px", width: "80%", marginBottom: "10px" }} />
                            <div className="skeleton-pulse" style={{ height: "16px", width: "45%", marginBottom: "20px" }} />
                            <div className="skeleton-pulse" style={{ height: "36px", width: "100%" }} />
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}

export default SkeletonLoader;
