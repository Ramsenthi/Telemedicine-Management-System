import api from "./api";

const API_URL = "/analytics";

const getAnalytics = () => {
    return api.get(API_URL);
};

export default {
    getAnalytics
};