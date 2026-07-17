import React, { useState } from "react";
import AIService from "../services/AIService";
import { showToast } from "../components/Toast";

function DietRecommendation() {

    const [details, setDetails] = useState("");
    const [response, setResponse] = useState("");
    const [loading, setLoading] = useState(false);

    const recommend = () => {
        if (details.trim() === "") {
            showToast("Please enter health details", "warning");
            return;
        }

        setLoading(true);

        AIService.recommendDiet(details)
            .then(res => {
                setResponse(res.data.response);
            })
            .catch(error => {
                console.error(error);
                showToast(error.message || "AI Request Failed", "danger");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return (

        <div style={{ background: "var(--card)", padding: "24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", border: "1px solid var(--border)", color: "var(--text)" }}>

            <h2 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "20px" }}>🥗 AI Diet Recommendation</h2>

            <textarea
                rows="8"
                className="form-control mb-3"
                placeholder="Example:&#10;Age: 30&#10;Weight: 80kg&#10;Height: 170cm&#10;Disease: Diabetes"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                disabled={loading}
                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
            />

            <button 
                onClick={recommend} 
                disabled={loading}
                className="btn btn-primary"
                style={{ borderRadius: "8px", fontWeight: "600", padding: "10px 20px" }}
            >
                {loading ? "Generating Diet Plan..." : "Get Diet Plan"}
            </button>

            {response && (
                <div
                    style={{
                        whiteSpace: "pre-wrap",
                        background: "var(--light)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        padding: "20px",
                        marginTop: "20px",
                        color: "var(--text)"
                    }}
                >
                    {response}
                </div>
            )}

        </div>

    );

}

export default DietRecommendation;