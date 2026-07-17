import api from "./api";

const API_URL = "/api/auth";

const login = (username, password) => {
    return api.post(`${API_URL}/login`, {
        username,
        password
    });
};

const verifyOtp = (username, otp) => {
    return api.post(`${API_URL}/verify-otp`, {
        username,
        otp
    });
};

const register = (username, password, role) => {
    return api.post(`${API_URL}/register`, {
        username,
        password,
        role
    });
};

const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("patientId");
    localStorage.removeItem("doctorId");
    window.location.reload();
};

const getToken = () => {
    return localStorage.getItem("token");
};

const getRole = () => {
    return localStorage.getItem("role");
};

const getCurrentUser = () => {
    return {
        role: localStorage.getItem("role"),
        patientId: localStorage.getItem("patientId"),
        doctorId: localStorage.getItem("doctorId")
    };
};

const isAuthenticated = () => {
    return !!localStorage.getItem("token");
};

export default {
    login,
    verifyOtp,
    register,
    logout,
    getToken,
    getRole,
    getCurrentUser,
    isAuthenticated
};
