import api from "./api";

const API_URL = "/doctors";

const getDoctors = () => {
    return api.get(API_URL);
};

const getDoctorById = (id) => {
    return api.get(`${API_URL}/${id}`);
};

const updateDoctor = (id, data) => {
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
    getDoctors,
    getDoctorById,
    updateDoctor,
    uploadPhoto
};