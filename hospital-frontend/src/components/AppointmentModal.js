import React, { useState, useEffect } from "react";
import PrescriptionService from "../services/PrescriptionService";

function AppointmentModal({ appointment, onClose, onSave }) {
    const role = localStorage.getItem("role");

    // Date & Time helper to split LocalDateTime (e.g. "2026-07-16T10:00:00")
    const getInitialDate = (dt) => {
        if (!dt) return "";
        return dt.split("T")[0];
    };

    const getInitialTime = (dt) => {
        if (!dt) return "";
        const parts = dt.split("T");
        if (parts.length > 1) {
            return parts[1].substring(0, 5); // "hh:mm"
        }
        return "";
    };

    const [editDate, setEditDate] = useState(getInitialDate(appointment?.appointmentDate));
    const [editTime, setEditTime] = useState(getInitialTime(appointment?.appointmentDate));
    const [reason, setReason] = useState(appointment?.reason || "");
    const [notes, setNotes] = useState(appointment?.notes || "");
    const [status, setStatus] = useState(appointment?.status || "PENDING");
    const [prescriptions, setPrescriptions] = useState([]);

    const isCompleted = appointment?.status === "COMPLETED";

    const isDoctor = role === "DOCTOR";
    const isAdmin = role === "ADMIN";

    useEffect(() => {
        PrescriptionService.getPrescriptions()
            .then(res => {
                setPrescriptions(res.data);
            })
            .catch(console.error);
    }, []);

    const matchedPrescription = prescriptions.find(p =>
        p.patient?.id === appointment?.patient?.id &&
        p.doctor?.id === appointment?.doctor?.id
    );

    const handleSave = () => {
        const appointmentDate = `${editDate}T${editTime}`;
        const updatedPayload = {};

        if (role === "PATIENT") {
            updatedPayload.appointmentDate = appointmentDate;
            updatedPayload.reason = reason;
        } else if (role === "DOCTOR") {
            updatedPayload.notes = notes;
            updatedPayload.status = status;
        } else if (role === "ADMIN") {
            updatedPayload.appointmentDate = appointmentDate;
            updatedPayload.reason = reason;
            updatedPayload.notes = notes;
            updatedPayload.status = status;
        }

        onSave(appointment.id, updatedPayload);
    };

    return (
        <div className="appointment-modal-backdrop" style={styles.backdrop}>
            <div className="appointment-modal-content" style={styles.content}>
                <div style={styles.header}>
                    <h3 style={{ margin: 0 }}>Appointment Details</h3>
                    <button onClick={onClose} style={styles.closeBtn}>&times;</button>
                </div>
                <div style={styles.body}>
                    <p><strong>Appointment ID:</strong> {appointment.id}</p>
                    <p><strong>Patient:</strong> {appointment.patient?.name || `Patient #${appointment.patient?.id}`}</p>
                    <p><strong>Doctor:</strong> {appointment.doctor?.name || `Doctor #${appointment.doctor?.id}`} ({appointment.doctor?.specialization})</p>

                    {/* Status Display */}
                    <p>
                        <strong>Status:</strong>{" "}
                        <span className={`badge ${
                            status === "COMPLETED" ? "bg-success" :
                            status === "UPCOMING" ? "bg-primary" :
                            status === "CANCELLED" ? "bg-danger" :
                            "bg-warning text-dark"
                        }`}>
                            {status}
                        </span>
                    </p>

                    {/* Edit Form for Patient */}
                    {role === "PATIENT" ? (
                        <>
                            <div style={styles.formGroup}>
                                <label><strong>Date:</strong></label>
                                <input
                                    type="date"
                                    value={editDate}
                                    onChange={(e) => setEditDate(e.target.value)}
                                    disabled={isCompleted}
                                    style={styles.input}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label><strong>Time:</strong></label>
                                <input
                                    type="time"
                                    value={editTime}
                                    onChange={(e) => setEditTime(e.target.value)}
                                    disabled={isCompleted}
                                    style={styles.input}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label><strong>Reason:</strong></label>
                                <input
                                    type="text"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    disabled={isCompleted}
                                    style={styles.input}
                                />
                            </div>
                            {isCompleted && (
                                <p style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "5px" }}>
                                    Completed appointments cannot be edited.
                                </p>
                            )}
                        </>
                    ) : (
                        // Date/Time/Reason view for Doctor/Admin
                        <>
                            <p><strong>Date & Time:</strong> {new Date(appointment.appointmentDate).toLocaleString()}</p>
                            <p><strong>Reason:</strong> {appointment.reason || "Not specified"}</p>

                            {isAdmin && (
                                <>
                                    <div style={styles.formGroup}>
                                        <label><strong>Edit Date:</strong></label>
                                        <input
                                            type="date"
                                            value={editDate}
                                            onChange={(e) => setEditDate(e.target.value)}
                                            style={styles.input}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label><strong>Edit Time:</strong></label>
                                        <input
                                            type="time"
                                            value={editTime}
                                            onChange={(e) => setEditTime(e.target.value)}
                                            style={styles.input}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label><strong>Edit Reason:</strong></label>
                                        <input
                                            type="text"
                                            value={reason}
                                            onChange={(e) => setReason(e.target.value)}
                                            style={styles.input}
                                        />
                                    </div>
                                </>
                            )}
                        </>
                    )}

                    {/* Status Dropdown for Doctor & Admin */}
                    {(isDoctor || isAdmin) && (
                        <div style={styles.formGroup}>
                            <label><strong>Set Status:</strong></label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                style={styles.select}
                            >
                                <option value="PENDING">PENDING</option>
                                <option value="UPCOMING">UPCOMING</option>
                                <option value="COMPLETED">COMPLETED</option>
                                <option value="CANCELLED">CANCELLED</option>
                            </select>
                        </div>
                    )}

                    <p>
                        <strong>Meeting Link:</strong>{" "}
                        {appointment.meetingLink ? (
                            <a href={appointment.meetingLink} target="_blank" rel="noreferrer" style={styles.link}>
                                Join Meeting
                            </a>
                        ) : (
                            "No link generated"
                        )}
                    </p>

                    {/* Consultation Notes Section */}
                    <div style={{ marginTop: "15px" }}>
                        <p><strong>Consultation Notes:</strong></p>
                        {(isDoctor || isAdmin) ? (
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                style={styles.textarea}
                                placeholder="Enter consultation notes here..."
                            />
                        ) : (
                            <p style={styles.notesText}>{appointment.notes || "No notes available."}</p>
                        )}
                    </div>

                    {/* Prescription Section */}
                    <div style={{ marginTop: "15px" }}>
                        <p><strong>Prescription:</strong></p>
                        {matchedPrescription ? (
                            <div style={styles.prescriptionContainer}>
                                <p style={{ margin: "2px 0" }}><strong>Medicine:</strong> {matchedPrescription.medicine}</p>
                                <p style={{ margin: "2px 0" }}><strong>Dosage:</strong> {matchedPrescription.dosage}</p>
                                <p style={{ margin: "2px 0" }}><strong>Instructions:</strong> {matchedPrescription.instructions}</p>
                            </div>
                        ) : (
                            <p style={styles.emptyText}>No prescription exists for this consultation.</p>
                        )}
                    </div>

                </div>
                <div style={styles.footer}>
                    {(!isCompleted || isAdmin || isDoctor) && (
                        <button onClick={handleSave} style={styles.saveBtn}>
                            Save Changes
                        </button>
                    )}
                    <button onClick={onClose} style={styles.cancelBtn}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    backdrop: {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
    },
    content: {
        backgroundColor: "white",
        borderRadius: "12px",
        width: "500px",
        maxWidth: "90%",
        maxHeight: "90vh",
        padding: "20px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto"
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #e2e8f0",
        paddingBottom: "10px",
        marginBottom: "15px",
    },
    closeBtn: {
        background: "none",
        border: "none",
        fontSize: "1.5rem",
        cursor: "pointer",
        color: "#64748b",
    },
    body: {
        fontSize: "0.95rem",
        color: "#334155",
        lineHeight: "1.6",
        textAlign: "left"
    },
    formGroup: {
        display: "flex",
        flexDirection: "column",
        marginBottom: "10px",
    },
    input: {
        padding: "8px",
        borderRadius: "6px",
        border: "1px solid #cbd5e1",
        outline: "none",
        fontSize: "0.9rem",
        marginTop: "4px"
    },
    select: {
        padding: "8px",
        borderRadius: "6px",
        border: "1px solid #cbd5e1",
        outline: "none",
        fontSize: "0.9rem",
        marginTop: "4px",
        backgroundColor: "white"
    },
    link: {
        color: "#2563eb",
        textDecoration: "underline",
    },
    textarea: {
        width: "100%",
        height: "80px",
        padding: "8px",
        borderRadius: "6px",
        border: "1px solid #cbd5e1",
        outline: "none",
        resize: "none",
        fontSize: "0.9rem",
    },
    notesText: {
        backgroundColor: "#f8fafc",
        padding: "10px",
        borderRadius: "6px",
        border: "1px solid #e2e8f0",
        whiteSpace: "pre-wrap",
        margin: 0,
    },
    prescriptionContainer: {
        backgroundColor: "#f0fdf4",
        border: "1px solid #bbf7d0",
        padding: "10px",
        borderRadius: "6px",
        color: "#166534",
    },
    emptyText: {
        color: "#64748b",
        margin: 0,
        fontStyle: "italic",
    },
    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "10px",
        marginTop: "20px",
        borderTop: "1px solid #e2e8f0",
        paddingTop: "15px",
    },
    saveBtn: {
        backgroundColor: "#2563eb",
        color: "white",
        border: "none",
        padding: "8px 16px",
        borderRadius: "6px",
        cursor: "pointer",
        fontWeight: "500",
    },
    cancelBtn: {
        backgroundColor: "#e2e8f0",
        color: "#334155",
        border: "none",
        padding: "8px 16px",
        borderRadius: "6px",
        cursor: "pointer",
        fontWeight: "500",
    },
};

export default AppointmentModal;
