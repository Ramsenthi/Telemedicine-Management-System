import api from "./api";

const API_URL = "/patients";

const getPatients = () => {
    return api.get(API_URL);
};

const getPatientById = (id) => {
    return api.get(`${API_URL}/${id}`);
};

const updatePatient = (id, data) => {
    return api.put(`${API_URL}/${id}`, data);
};

const uploadPhoto = (id, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`${API_URL}/${id}/upload-photo`, formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
};

export default {
    getPatients,
    getPatientById,
    updatePatient,
    uploadPhoto
};