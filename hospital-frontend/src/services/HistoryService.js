import api from "./api";

const getHistory = () => {
    return api.get("/history");
};

export default {
    getHistory
};