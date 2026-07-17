import React, { useState } from "react";
import {
    FaEye,
    FaEdit,
    FaTrash,
    FaSearch,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaTimes,
    FaCalendarAlt
} from "react-icons/fa";
import EmptyState from "./EmptyState";

function AppointmentTable({ appointments, onView, onDelete, onCancel, onReschedule }) {
    const role = localStorage.getItem("role");
    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("id");
    const [sortDirection, setSortDirection] = useState("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const getStatus = (date) => {
        const appointmentDate = new Date(date);
        const now = new Date();
        if (appointmentDate > now) return "Upcoming";
        return "Completed";
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDirection("asc");
        }
    };

    const getSortIcon = (field) => {
        if (sortField !== field) return <FaSort style={{ marginLeft: "6px", opacity: 0.5 }} />;
        return sortDirection === "asc" ? 
            <FaSortUp style={{ marginLeft: "6px", color: "var(--primary)" }} /> : 
            <FaSortDown style={{ marginLeft: "6px", color: "var(--primary)" }} />;
    };

    // Filter
    const filteredAppointments = appointments.filter(a => {
        const patientName = a.patient?.name || "";
        const doctorName = a.doctor?.name || "";
        const status = a.status || getStatus(a.appointmentDate);
        const search = searchTerm.toLowerCase();
        return patientName.toLowerCase().includes(search) || 
               doctorName.toLowerCase().includes(search) ||
               status.toLowerCase().includes(search);
    });

    // Sort
    const sortedAppointments = [...filteredAppointments].sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        
        if (sortField === "patient") {
            valA = a.patient?.name || "";
            valB = b.patient?.name || "";
        } else if (sortField === "doctor") {
            valA = a.doctor?.name || "";
            valB = b.doctor?.name || "";
        } else if (sortField === "status") {
            valA = a.status || getStatus(a.appointmentDate);
            valB = b.status || getStatus(b.appointmentDate);
        }

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
    });

    // Pagination
    const totalPages = Math.ceil(sortedAppointments.length / itemsPerPage);
    const paginatedAppointments = sortedAppointments.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div style={{ marginTop: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
                <h4 style={{ margin: 0, fontWeight: "700" }}>Appointments List</h4>
                
                <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "var(--light)", border: "1px solid var(--border)", borderRadius: "8px", padding: "6px 12px", width: "100%", maxWidth: "300px" }}>
                    <FaSearch style={{ color: "var(--text-muted)" }} />
                    <input 
                        type="text" 
                        placeholder="Search appointments..." 
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        style={{ border: "none", background: "none", outline: "none", width: "100%", color: "var(--text)", fontSize: "0.9rem" }}
                    />
                </div>
            </div>

            {paginatedAppointments.length === 0 ? (
                <EmptyState title="No appointments scheduled" message="There are no active appointments matching your filter." />
            ) : (
                <>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle" style={{ color: "var(--text)" }}>
                            <thead style={{ background: "var(--light)", borderBottom: "2px solid var(--border)" }}>
                                <tr>
                                    <th onClick={() => handleSort("id")} style={{ cursor: "pointer", fontWeight: "600" }}>ID {getSortIcon("id")}</th>
                                    <th onClick={() => handleSort("patient")} style={{ cursor: "pointer", fontWeight: "600" }}>Patient {getSortIcon("patient")}</th>
                                    <th onClick={() => handleSort("doctor")} style={{ cursor: "pointer", fontWeight: "600" }}>Doctor {getSortIcon("doctor")}</th>
                                    <th onClick={() => handleSort("appointmentDate")} style={{ cursor: "pointer", fontWeight: "600" }}>Date {getSortIcon("appointmentDate")}</th>
                                    <th onClick={() => handleSort("status")} style={{ cursor: "pointer", fontWeight: "600" }}>Status {getSortIcon("status")}</th>
                                    <th style={{ fontWeight: "600" }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedAppointments.map((appointment) => {
                                    const rawStatus = appointment.status || getStatus(appointment.appointmentDate);
                                    let badgeColor = "bg-warning text-dark";
                                    if (rawStatus === "COMPLETED") badgeColor = "bg-success text-white";
                                    else if (rawStatus === "UPCOMING" || rawStatus === "Upcoming") badgeColor = "bg-primary text-white";
                                    else if (rawStatus === "CANCELLED") badgeColor = "bg-danger text-white";

                                    return (
                                        <tr key={appointment.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                            <td style={{ fontWeight: "600" }}>#{appointment.id}</td>
                                            <td style={{ fontWeight: "500" }}>
                                                {appointment.patient?.name || `Patient #${appointment.patient?.id}`}
                                            </td>
                                            <td>
                                                {appointment.doctor?.name || `Doctor #${appointment.doctor?.id}`}
                                            </td>
                                            <td style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                                                {new Date(appointment.appointmentDate).toLocaleString()}
                                            </td>
                                            <td>
                                                <span className={`badge ${badgeColor}`} style={{ padding: "6px 10px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: "600" }}>
                                                    {rawStatus}
                                                </span>
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", gap: "6px" }}>
                                                    <button 
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() => onView && onView(appointment)}
                                                        title="View Details"
                                                        style={{ borderRadius: "6px", display: "flex", alignItems: "center", padding: "6px" }}
                                                    >
                                                        <FaEye size={14} />
                                                    </button>
                                                    {(role === "DOCTOR" || role === "ADMIN") && (
                                                        <button 
                                                            className="btn btn-sm btn-outline-warning"
                                                            onClick={() => onView && onView(appointment)}
                                                            title="Edit Notes"
                                                            style={{ borderRadius: "6px", display: "flex", alignItems: "center", padding: "6px" }}
                                                        >
                                                            <FaEdit size={14} />
                                                        </button>
                                                    )}
                                                    {rawStatus !== "COMPLETED" && rawStatus !== "CANCELLED" && (
                                                        <button 
                                                            className="btn btn-sm btn-outline-info"
                                                            onClick={() => onReschedule && onReschedule(appointment)}
                                                            title="Reschedule Appointment"
                                                            style={{ borderRadius: "6px", display: "flex", alignItems: "center", padding: "6px" }}
                                                        >
                                                            <FaCalendarAlt size={14} />
                                                        </button>
                                                    )}
                                                    {rawStatus !== "COMPLETED" && rawStatus !== "CANCELLED" && (
                                                        <button 
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() => onCancel && onCancel(appointment.id)}
                                                            title="Cancel Appointment"
                                                            style={{ borderRadius: "6px", display: "flex", alignItems: "center", padding: "6px" }}
                                                        >
                                                            <FaTimes size={14} />
                                                        </button>
                                                    )}
                                                    {role === "ADMIN" && (
                                                        <button 
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() => onDelete && onDelete(appointment.id)}
                                                            title="Delete Record"
                                                            style={{ borderRadius: "6px", display: "flex", alignItems: "center", padding: "6px" }}
                                                        >
                                                            <FaTrash size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px", flexWrap: "wrap", gap: "10px" }}>
                            <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                                Showing page {currentPage} of {totalPages} ({filteredAppointments.length} total)
                            </span>
                            <div className="pagination" style={{ margin: 0, gap: "5px" }}>
                                <button 
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="btn btn-sm btn-outline-primary"
                                    style={{ borderRadius: "6px" }}
                                >
                                    Previous
                                </button>
                                {Array.from({ length: totalPages }).map((_, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => setCurrentPage(idx + 1)}
                                        className={`btn btn-sm ${currentPage === idx + 1 ? "btn-primary" : "btn-outline-primary"}`}
                                        style={{ borderRadius: "6px", minWidth: "32px" }}
                                    >
                                        {idx + 1}
                                    </button>
                                ))}
                                <button 
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="btn btn-sm btn-outline-primary"
                                    style={{ borderRadius: "6px" }}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default AppointmentTable;