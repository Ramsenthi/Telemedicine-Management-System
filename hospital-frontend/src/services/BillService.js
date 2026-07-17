import api from "./api";

const getBills = () => {
    const role = localStorage.getItem("role");
    if (role === "PATIENT") {
        return api.get("/bills/my");
    }
    return api.get("/bills");
};

export default {
    getBills
};