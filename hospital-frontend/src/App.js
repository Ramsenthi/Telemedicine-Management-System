import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/App.css";

import Login from "./components/Login";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import AIChat from "./components/AIChat";
import ErrorBoundary from "./components/ErrorBoundary";
import Toast from "./components/Toast";
import NotFound from "./components/NotFound";

// ================= Dashboard =================
import Dashboard from "./pages/Dashboard";

// ================= Admin Pages =================
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Appointments from "./pages/Appointments";
import MedicalRecords from "./pages/MedicalRecords";
import MedicalFiles from "./pages/MedicalFiles";
import Prescriptions from "./pages/Prescriptions";
import Bills from "./pages/Bills";
import Analytics from "./pages/Analytics";
import SystemSettings from "./pages/SystemSettings";

// ================= Doctor Pages =================
import Consultations from "./pages/Consultations";
import DoctorAvailability from "./pages/DoctorAvailability";

// ================= Patient Pages =================
import MyConsultations from "./pages/MyConsultations";
import SymptomChecker from "./pages/SymptomChecker";
import DietRecommendation from "./pages/DietRecommendation";

// ================= Common Pages =================
import AppointmentCalendar from "./pages/AppointmentCalendar";
import Feedback from "./pages/Feedback";
import Chat from "./pages/Chat";
import VideoConsultation from "./pages/VideoConsultation";
import DoctorDirectory from "./pages/DoctorDirectory";
import UserProfile from "./pages/UserProfile";

function App() {

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const [page, setPage] = useState("dashboard");

    const logout = () => {

        localStorage.clear();
        window.location.reload();

    };

    if (!token) {

        return <Login />;

    }

    const renderPage = () => {
        switch (page) {
            case "dashboard": return <Dashboard />;
            case "patients": return <Patients />;
            case "doctors": return <Doctors />;
            case "appointments": return <Appointments />;
            case "records": return <MedicalRecords />;
            case "files": return <MedicalFiles />;
            case "prescriptions": return <Prescriptions />;
            case "bills": return <Bills />;
            case "analytics": return <Analytics />;
            case "settings": return <SystemSettings />;
            case "consultations": return <Consultations />;
            case "availability": return <DoctorAvailability />;
            case "myconsultations": return <MyConsultations />;
            case "symptoms": return <SymptomChecker />;
            case "diet": return <DietRecommendation />;
            case "calendar": return <AppointmentCalendar />;
            case "feedback": return <Feedback />;
            case "chat": return <Chat />;
            case "video": return <VideoConsultation />;
            case "ai": return <AIChat />;
            case "doctordirectory": return <DoctorDirectory />;
            case "profile": return <UserProfile />;
            default: return <NotFound setPage={setPage} />;
        }
    };

    return (

        <ErrorBoundary>

            <div className="app-layout">

                <Sidebar
                    role={role}
                    page={page}
                    setPage={setPage}
                    logout={logout}
                />

                <div className="main-wrapper">

                    <Navbar role={role} setPage={setPage} />

                    <div className="main-content">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={page}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                                transition={{ duration: 0.2, ease: "easeInOut" }}
                                style={{ width: "100%" }}
                            >
                                {renderPage()}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                </div>

                <Toast />

            </div>

        </ErrorBoundary>

    );

}

export default App;