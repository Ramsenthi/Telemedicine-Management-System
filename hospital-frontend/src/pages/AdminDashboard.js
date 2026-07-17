import React, { useEffect, useState } from "react";
import DashboardService from "../services/DashboardService";
import StatCard from "../components/StatCard";
import { FaUserInjured, FaUserMd, FaCalendarAlt } from "react-icons/fa";
import "../styles/Dashboard.css";

function AdminDashboard() {

    const [dashboard, setDashboard] = useState({

        totalPatients: 0,
        totalDoctors: 0,
        totalAppointments: 0

    });

    useEffect(() => {

        DashboardService
            .getAdminDashboard()
            .then((response) => {

                setDashboard(response.data);

            })
            .catch(console.error);

    }, []);

    return (

        <div className="dashboard">

            <h2>Admin Dashboard</h2>

            <div className="dashboard-grid">

                <StatCard
                    title="Total Patients"
                    value={dashboard.totalPatients}
                    subtitle="Registered patients"
                    icon={<FaUserInjured />}
                    color="linear-gradient(135deg, #0ea5e9, #0284c7)"
                />

                <StatCard
                    title="Total Doctors"
                    value={dashboard.totalDoctors}
                    subtitle="Registered doctors"
                    icon={<FaUserMd />}
                    color="linear-gradient(135deg, #10b981, #059669)"
                />

                <StatCard
                    title="Total Appointments"
                    value={dashboard.totalAppointments}
                    subtitle="Booked appointments"
                    icon={<FaCalendarAlt />}
                    color="linear-gradient(135deg, #f59e0b, #d97706)"
                />

            </div>

        </div>

    );

}

export default AdminDashboard;