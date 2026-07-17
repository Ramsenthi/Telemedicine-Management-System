import api from "./api";

const API_URL = "/availability";

// =========================
// Get Available Slots
// =========================

const getAvailableSlots = () => {
    return api.get(API_URL);
};

// =========================
// Doctor Availability
// =========================

const getDoctorAvailability = (doctorId) => {
    return api.get(`${API_URL}/doctor/${doctorId}/all`);
};

// =========================
// Add Availability
// =========================

const addAvailability = (doctorId, availability) => {
    return api.post(`${API_URL}/${doctorId}`, availability);
};

// =========================
// Delete Availability
// =========================

const deleteAvailability = (id) => {
    return api.delete(`${API_URL}/${id}`);
};

const getDoctorAvailableSlots = (doctorId) => {
    return api.get(`${API_URL}/doctor/${doctorId}`);
};

export default {
    getAvailableSlots,
    getDoctorAvailability,
    getDoctorAvailableSlots,
    addAvailability,
    deleteAvailability
};