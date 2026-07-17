import api from "./api";

const API_URL = "/settings";

// ======================
// Get All Settings
// ======================

const getSettings = () => {
    return api.get(API_URL);
};

// ======================
// Save Settings
// ======================

const saveSettings = (settings) => {
    return api.post(API_URL, settings);
};

// ======================
// Delete
// ======================

const deleteSettings = (id) => {
    return api.delete(`${API_URL}/${id}`);
};

export default {
    getSettings,
    saveSettings,
    deleteSettings
};