import React from "react";

import AdminDashboard from "./AdminDashboard";
import DoctorDashboard from "./DoctorDashboard";
import PatientDashboard from "./PatientDashboard";

function Dashboard() {

    const role = localStorage.getItem("role");

    if (role === "ADMIN") {

        return <AdminDashboard />;

    }

    if (role === "DOCTOR") {

        return <DoctorDashboard />;

    }

    if (role === "PATIENT") {

        return <PatientDashboard />;

    }

    return <h2>No Dashboard Available</h2>;

}

export default Dashboard;