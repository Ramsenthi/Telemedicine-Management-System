import api from "./api";

// ==============================
// Patient Submit Feedback
// ==============================
const saveFeedback = (patientId, doctorId, feedback) => {
    return api.post(`/feedback/${patientId}/${doctorId}`, feedback);
};

// ==============================
// Doctor Feedback
// ==============================
const getDoctorFeedback = (doctorId) => {
    return api.get(`/feedback/doctor/${doctorId}`);
};

// ==============================
// Patient Feedback
// ==============================
const getPatientFeedback = (patientId) => {
    const role = localStorage.getItem("role");
    if (role === "PATIENT") {
        return api.get("/feedback/my");
    }
    return api.get(`/feedback/patient/${patientId}`);
};

// ==============================
// Admin Feedback
// ==============================
const getAllFeedback = () => {
    return api.get("/feedback");
};

// ==============================
// Delete Feedback
// ==============================
const deleteFeedback = (id) => {
    return api.delete(`/feedback/${id}`);
};

// ==============================
// Average Rating
// ==============================
const getAverageRating = (doctorId) => {
    return api.get(`/feedback/doctor/${doctorId}/average`);
};

export default {
    saveFeedback,
    getDoctorFeedback,
    getPatientFeedback,
    getAllFeedback,
    deleteFeedback,
    getAverageRating
};