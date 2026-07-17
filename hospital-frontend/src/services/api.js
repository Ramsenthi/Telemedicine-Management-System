import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080",
    timeout: 10000,
    headers: {
        "Content-Type": "application/json"
    }
});

// Request Interceptor: Automatically attach Bearer JWT
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Auto-logout on 401/403 expired or invalid tokens
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const originalRequest = error.config;
        if (
            error.response &&
            error.response.status === 401 &&
            !originalRequest.url.includes("/api/auth/login")
        ) {
            localStorage.clear();
            window.location.reload();
        }
        return Promise.reject(error);
    }
);

export default api;
