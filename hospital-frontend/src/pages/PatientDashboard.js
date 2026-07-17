import React, { useEffect, useState } from "react";
import DashboardService from "../services/DashboardService";
import "../styles/Dashboard.css";

import StatCard from "../components/StatCard";

import {
    FaCalendarAlt,
    FaNotesMedical,
    FaFileMedical,
    FaFileInvoiceDollar
} from "react-icons/fa";

function PatientDashboard() {

    const patientId = localStorage.getItem("patientId");

    const [dashboard, setDashboard] = useState({

        appointments: 0,
        prescriptions: 0,
        medicalFiles: 0,
        bills: 0

    });

    useEffect(() => {

        DashboardService
            .getPatientDashboard(patientId)
            .then((response) => {

                setDashboard(response.data);

            })
            .catch(console.error);

    }, [patientId]);

    return (

        <div className="dashboard">

            <h2>Patient Dashboard</h2>

<div className="dashboard-grid">

    <StatCard
        title="Appointments"
        value={dashboard.appointments}
        subtitle="Your appointments"
        icon={<FaCalendarAlt />}
        color="linear-gradient(135deg,#3b82f6,#2563eb)"
    />

    <StatCard
        title="Prescriptions"
        value={dashboard.prescriptions}
        subtitle="Doctor prescriptions"
        icon={<FaNotesMedical />}
        color="linear-gradient(135deg,#10b981,#059669)"
    />

    <StatCard
        title="Medical Files"
        value={dashboard.medicalFiles}
        subtitle="Uploaded reports"
        icon={<FaFileMedical />}
        color="linear-gradient(135deg,#f59e0b,#d97706)"
    />

    <StatCard
        title="Bills"
        value={dashboard.bills}
        subtitle="Hospital bills"
        icon={<FaFileInvoiceDollar />}
        color="linear-gradient(135deg,#ef4444,#dc2626)"
    />

</div>

        </div>

    );

}

export default PatientDashboard;