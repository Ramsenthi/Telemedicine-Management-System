import api from "./api";

// Upload File
const uploadFile = (patientId, doctorId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/files/upload/${patientId}/${doctorId}`, formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
};

// Get Files
const getFiles = () => {
    const role = localStorage.getItem("role");
    if (role === "PATIENT") {
        return api.get("/files/my");
    }
    return api.get("/files");
};

// Download File
const downloadFile = (id) => {
    return api.get(`/files/download/${id}`, {
        responseType: "blob"
    });
};

const summarizeReport = (id) => {
    return api.get(`/files/summary/${id}`);
};

export default {
    uploadFile,
    getFiles,
    downloadFile,
    summarizeReport
};
