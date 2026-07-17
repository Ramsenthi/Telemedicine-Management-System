import api from "./api";

// Create Meeting
const createMeeting = (appointmentId) => {
    return api.post(`/video/${appointmentId}`, {});
};

// Get Meeting
const getMeeting = (appointmentId) => {
    return api.get(`/video/${appointmentId}`);
};

// Delete Meeting
const deleteMeeting = (id) => {
    return api.delete(`/video/${id}`);
};

export default {
    createMeeting,
    getMeeting,
    deleteMeeting
};