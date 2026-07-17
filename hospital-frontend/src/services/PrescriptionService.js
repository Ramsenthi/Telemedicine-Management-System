import api from "./api";

const getPrescriptions = () => {
    const role = localStorage.getItem("role");
    if (role === "PATIENT") {
        return api.get("/prescriptions/my");
    }
    return api.get("/prescriptions");
};

const createPrescription = (patientId, doctorId, prescription) => {
    return api.post(`/prescriptions/${patientId}/${doctorId}`, prescription);
};

const downloadPdf = (id) => {
    return api.get(`/prescriptions/pdf/${id}`, {
        responseType: "blob"
    });
};

export default {
    getPrescriptions,
    createPrescription,
    downloadPdf
};