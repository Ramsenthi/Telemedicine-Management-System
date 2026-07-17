import api from "./api";

const getAppointments = () => {
    const role = localStorage.getItem("role");
    let url = "/appointments";

    if (role && role.toUpperCase() === "PATIENT") {
        url = "/appointments/my";
    }

    return api.get(url);
};

const createAppointment = (patientId, doctorId, appointment) => {
    return api.post(`/appointments/${patientId}/${doctorId}`, appointment);
};

const updateNotes = (id, notes) => {
    return api.put(`/appointments/${id}/notes`, notes, {
        headers: {
            "Content-Type": "text/plain"
        }
    });
};

const deleteAppointment = (id) => {
    return api.delete(`/appointments/${id}`);
};

const updateAppointment = (id, appointment) => {
    return api.put(`/appointments/${id}`, appointment);
};

const createAppointmentUsingAvailability = (patientId, availabilityId) => {
    return api.post(`/appointments/book/${patientId}/${availabilityId}`);
};

export default {
    getAppointments,
    createAppointment,
    createAppointmentUsingAvailability,
    updateNotes,
    deleteAppointment,
    updateAppointment
};