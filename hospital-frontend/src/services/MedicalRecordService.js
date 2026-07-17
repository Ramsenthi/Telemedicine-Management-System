import api from "./api";

const getRecords = () => {
    const role = localStorage.getItem("role");
    if (role === "PATIENT") {
        return api.get("/records/my");
    }
    return api.get("/records");
};

const createRecord = (patientId, doctorId, record) => {
    return api.post(`/records/${patientId}/${doctorId}`, record);
};

export default {
    getRecords,
    createRecord
};