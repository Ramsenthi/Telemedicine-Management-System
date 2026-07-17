import api from "./api";

const handleRequest = (promise) => {
    return promise.catch(error => {
        if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
            const timeoutError = new Error("AI consultation timed out. Please verify the AI engine status and try again.");
            return Promise.reject(timeoutError);
        }
        return Promise.reject(error);
    });
};

const askAI = (message) => {
    return handleRequest(
        api.post("/ai/chat", { message }, { timeout: 25000 })
    );
};

const explainPrescription = (text) => {
    return handleRequest(
        api.post("/ai/prescription", { message: text }, { timeout: 25000 })
    );
};

const summarizeReport = (text) => {
    return handleRequest(
        api.post("/ai/report", { message: text }, { timeout: 25000 })
    );
};

const healthDashboard = (text) => {
    return handleRequest(
        api.post("/ai/dashboard", { message: text }, { timeout: 25000 })
    );
}; 

const checkSymptoms = (symptoms) => {
    return handleRequest(
        api.post("/ai/symptoms", { message: symptoms }, { timeout: 25000 })
    );
};

const recommendDiet = (details) => {
    return handleRequest(
        api.post("/ai/diet", { message: details }, { timeout: 25000 })
    );
};

export default {
    askAI,
    explainPrescription,
    summarizeReport,
    healthDashboard,
    checkSymptoms,
    recommendDiet
};

