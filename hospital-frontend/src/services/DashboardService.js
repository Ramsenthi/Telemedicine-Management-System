import api from "./api";

const API_URL = "/dashboard";

// =====================
// Admin Dashboard
// =====================

const getAdminDashboard = () => {
    return api.get(API_URL);
};

// =====================
// Doctor Dashboard
// =====================

const getDoctorDashboard = (doctorId) => {
    return api.get(`${API_URL}/doctor/${doctorId}`);
};

// =====================
// Patient Dashboard
// =====================

const getPatientDashboard = (patientId) => {
    return api.get(`${API_URL}/patient/${patientId}`);
};

export default {
    getAdminDashboard,
    getDoctorDashboard,
    getPatientDashboard
};