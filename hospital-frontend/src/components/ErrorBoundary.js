import React from "react";

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    padding: "50px",
                    textAlign: "center",
                    background: "var(--card)",
                    color: "var(--text)",
                    borderRadius: "var(--radius)",
                    margin: "50px auto",
                    maxWidth: "600px",
                    boxShadow: "var(--shadow)",
                    border: "1px solid var(--border)"
                }}>
                    <h2 style={{ color: "var(--danger)" }}>🏥 Something went wrong.</h2>
                    <p style={{ margin: "20px 0", color: "var(--text-muted)" }}>
                        An unexpected layout or rendering error occurred. Please try reloading the page.
                    </p>
                    <button 
                        onClick={() => window.location.reload()}
                        className="btn btn-primary"
                        style={{
                            padding: "10px 20px",
                            borderRadius: "8px",
                            fontWeight: "600"
                        }}
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
