import React, { useEffect, useState } from "react";
import DashboardService from "../services/DashboardService";
import StatCard from "../components/StatCard";
import { FaCalendarAlt, FaClock, FaNotesMedical, FaClipboardList, FaStar } from "react-icons/fa";
import "../styles/Dashboard.css";

function DoctorDashboard() {

      console.log("DoctorDashboard Component Loaded");

    const doctorId = localStorage.getItem("doctorId");

    const [dashboard, setDashboard] = useState({

        appointments: 0,
        availableSlots: 0,
        prescriptions: 0,
        medicalFiles: 0,
        averageRating: 0

    });

useEffect(() => {

    console.log("useEffect Running");
    console.log("Doctor ID =", doctorId);

    DashboardService
        .getDoctorDashboard(doctorId)
        .then((response) => {

            console.log("SUCCESS");
            console.log(response.data);

            setDashboard(response.data);

        })
        .catch((error) => {

            console.log("ERROR");
            console.log(error);

        });

}, [doctorId]);
    return (

        <div className="dashboard">

            <h2>Doctor Dashboard</h2>

            <div className="dashboard-grid">

                <StatCard
                    title="Appointments"
                    value={dashboard.appointments}
                    subtitle="Assigned appointments"
                    icon={<FaCalendarAlt />}
                    color="linear-gradient(135deg, #0ea5e9, #0284c7)"
                />

                <StatCard
                    title="Available Slots"
                    value={dashboard.availableSlots}
                    subtitle="Upcoming availabilities"
                    icon={<FaClock />}
                    color="linear-gradient(135deg, #10b981, #059669)"
                />

                <StatCard
                    title="Prescriptions"
                    value={dashboard.prescriptions}
                    subtitle="Written prescriptions"
                    icon={<FaNotesMedical />}
                    color="linear-gradient(135deg, #a855f7, #9333ea)"
                />

                <StatCard
                    title="Medical Files"
                    value={dashboard.medicalFiles}
                    subtitle="Uploaded reports"
                    icon={<FaClipboardList />}
                    color="linear-gradient(135deg, #f59e0b, #d97706)"
                />

                <StatCard
                    title="Average Rating"
                    value={dashboard.averageRating || 0}
                    subtitle="Rating from feedback"
                    icon={<FaStar />}
                    color="linear-gradient(135deg, #eab308, #ca8a04)"
                />

            </div>

        </div>

    );

}

export default DoctorDashboard;