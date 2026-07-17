import api from "./api";

const API_URL = "/payment";

const payBill = (billId) => {
    return api.post(`${API_URL}/pay/${billId}`, {});
};

export default {
    payBill
};