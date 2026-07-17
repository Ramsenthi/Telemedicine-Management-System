import api from "./api";

const API = "/consultations";

const getConsultations = () => {
    return api.get(API);
};

export default {
    getConsultations
};