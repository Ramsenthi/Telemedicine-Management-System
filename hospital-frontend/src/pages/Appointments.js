import React, { useEffect, useState } from "react";
import "../styles/Appointment.css";
import AppointmentTable from "../components/AppointmentTable";
import AppointmentModal from "../components/AppointmentModal";
import ConfirmationModal from "../components/ConfirmationModal";
import SkeletonLoader from "../components/SkeletonLoader";
import { showToast } from "../components/Toast";

import AppointmentService from "../services/AppointmentService";
import DoctorService from "../services/DoctorService";
import PatientService from "../services/PatientService";
import AvailabilityService from "../services/AvailabilityService";
import { FaUserInjured, FaUserMd, FaCalendarAlt, FaSearch, FaFilter, FaClock } from "react-icons/fa";

function Appointments() {
    const role = localStorage.getItem("role");

    // Existing state
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);

    // Confirmation Modals State
    const [deleteId, setDeleteId] = useState(null);
    const [cancelId, setCancelId] = useState(null);

    // Book Appointment Form State
    const todayStr = new Date().toISOString().split("T")[0];
    const [patientId, setPatientId] = useState("");
    const [doctorId, setDoctorId] = useState("");
    const [availableSlots, setAvailableSlots] = useState([]);
    const [selectedDate, setSelectedDate] = useState(todayStr);
    const [selectedSlot, setSelectedSlot] = useState(null);

    // Searchable Patient Dropdown (Admin)
    const [patientSearch, setPatientSearch] = useState("");
    const [showPatientSuggestions, setShowPatientSuggestions] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);

    // Searchable Doctor Dropdown
    const [doctorSearch, setDoctorSearch] = useState("");
    const [showDoctorSuggestions, setShowDoctorSuggestions] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    // Filters for Doctor Cards
    const [specializationFilter, setSpecializationFilter] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");

    // Rescheduling Modal State
    const [reschedulingAppointment, setReschedulingAppointment] = useState(null);
    const [rescheduleSlots, setRescheduleSlots] = useState([]);
    const [rescheduleDate, setRescheduleDate] = useState(todayStr);
    const [rescheduleSlot, setRescheduleSlot] = useState(null);

    useEffect(() => {
        loadAppointments();
        loadDoctors();
        loadPatients();

        const storedPatientId = localStorage.getItem("patientId");
        if (storedPatientId) {
            setPatientId(storedPatientId);
        }
    }, []);

    const loadDoctors = () => {
        DoctorService.getDoctors()
            .then(response => {
                setDoctors(response.data);
            })
            .catch(console.error);
    };

    const loadPatients = () => {
        if (role === "ADMIN") {
            PatientService.getPatients()
                .then(response => {
                    setPatients(response.data);
                })
                .catch(console.error);
        }
    };

    const loadAppointments = () => {
        setLoading(true);
        AppointmentService.getAppointments()
            .then(response => {
                setAppointments(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(error);
                showToast("Failed to load appointments", "danger");
                setLoading(false);
            });
    };

    // Load available slots for selected doctor
    useEffect(() => {
        if (doctorId) {
            AvailabilityService.getDoctorAvailableSlots(doctorId)
                .then(response => {
                    // Only show slots that are AVAILABLE
                    const activeSlots = response.data.filter(s => !s.booked && s.status !== "BOOKED");
                    setAvailableSlots(activeSlots);
                    if (activeSlots.length > 0) {
                        const firstDate = activeSlots[0].appointmentDate.split("T")[0];
                        setSelectedDate(firstDate);
                    } else {
                        setSelectedDate(todayStr);
                    }
                    setSelectedSlot(null);
                })
                .catch(err => {
                    console.error("Failed to load availability slots", err);
                    setAvailableSlots([]);
                });
        } else {
            setAvailableSlots([]);
            setSelectedDate(todayStr);
            setSelectedSlot(null);
        }
    }, [doctorId]);

    // Load slots for Rescheduling Doctor
    useEffect(() => {
        if (reschedulingAppointment) {
            AvailabilityService.getDoctorAvailableSlots(reschedulingAppointment.doctor.id)
                .then(response => {
                    const activeSlots = response.data.filter(s => !s.booked && s.status !== "BOOKED");
                    setRescheduleSlots(activeSlots);
                    if (activeSlots.length > 0) {
                        const firstDate = activeSlots[0].appointmentDate.split("T")[0];
                        setRescheduleDate(firstDate);
                    } else {
                        setRescheduleDate(todayStr);
                    }
                    setRescheduleSlot(null);
                })
                .catch(err => {
                    console.error("Failed to load reschedule slots", err);
                    setRescheduleSlots([]);
                });
        }
    }, [reschedulingAppointment]);

    // Dynamic Specializations & Departments
    const getDepartment = (spec) => {
        if (!spec) return "General Clinic";
        const s = spec.toLowerCase();
        if (s.includes("cardio") || s.includes("heart")) return "Cardiology Dept";
        if (s.includes("pediat") || s.includes("child")) return "Pediatrics Dept";
        if (s.includes("derma") || s.includes("skin")) return "Dermatology Dept";
        if (s.includes("ortho") || s.includes("bone")) return "Orthopedics Dept";
        if (s.includes("neuro") || s.includes("brain")) return "Neurology Dept";
        return "General Medicine Dept";
    };

    const uniqueSpecializations = [...new Set(doctors.map(d => d.specialization).filter(Boolean))];
    const uniqueDepartments = [...new Set(doctors.map(d => getDepartment(d.specialization)))];

    // Filtered Doctors
    const filteredDoctors = doctors.filter(doc => {
        const matchesSpec = specializationFilter ? doc.specialization === specializationFilter : true;
        const matchesDept = departmentFilter ? getDepartment(doc.specialization) === departmentFilter : true;
        const matchesSearch = doctorSearch ? (
            (doc.name && doc.name.toLowerCase().includes(doctorSearch.toLowerCase())) ||
            (doc.specialization && doc.specialization.toLowerCase().includes(doctorSearch.toLowerCase()))
        ) : true;
        return matchesSpec && matchesDept && matchesSearch;
    });

    const handleSelectDoctor = (doc) => {
        setSelectedDoctor(doc);
        setDoctorId(doc.id);
        setDoctorSearch(doc.name);
        setShowDoctorSuggestions(false);
    };

    const handleSelectPatient = (pat) => {
        setSelectedPatient(pat);
        setPatientId(pat.id);
        setPatientSearch(pat.name);
        setShowPatientSuggestions(false);
    };

    const saveAppointment = () => {
        if (!patientId) {
            showToast("Please select a patient", "warning");
            return;
        }
        if (!selectedSlot) {
            showToast("Please select an available time slot", "warning");
            return;
        }

        const handleSuccess = () => {
            showToast("Appointment Booked Successfully", "success");
            // Reset form state
            setSelectedSlot(null);
            setDoctorId("");
            setSelectedDoctor(null);
            setDoctorSearch("");
            if (role === "ADMIN") {
                setPatientId("");
                setSelectedPatient(null);
                setPatientSearch("");
            }
            loadAppointments();
        };

        const handleFailure = (error) => {
            console.error(error);
            showToast("Booking Failed", "danger");
        };

        if (selectedSlot.id.toString().startsWith("fallback")) {
            AppointmentService.createAppointment(patientId, doctorId, {
                appointmentDate: selectedSlot.appointmentDate
            })
            .then(handleSuccess)
            .catch(handleFailure);
        } else {
            AppointmentService.createAppointmentUsingAvailability(patientId, selectedSlot.id)
            .then(handleSuccess)
            .catch(handleFailure);
        }
    };

    // Reschedule Action
    const executeReschedule = () => {
        if (!rescheduleSlot || !reschedulingAppointment) {
            showToast("Please select a new time slot", "warning");
            return;
        }

        const updatedPayload = {
            appointmentDate: rescheduleSlot.appointmentDate,
            reason: reschedulingAppointment.reason || "Rescheduled"
        };

        AppointmentService.updateAppointment(reschedulingAppointment.id, updatedPayload)
            .then(() => {
                showToast("Appointment Rescheduled Successfully", "success");
                setReschedulingAppointment(null);
                loadAppointments();
            })
            .catch(error => {
                console.error(error);
                showToast("Failed to reschedule appointment", "danger");
            });
    };

    // Cancellation Action (Status -> CANCELLED)
    const executeCancel = () => {
        if (!cancelId) return;
        const updatedPayload = {
            status: "CANCELLED"
        };
        AppointmentService.updateAppointment(cancelId, updatedPayload)
            .then(() => {
                showToast("Appointment Cancelled Successfully", "success");
                setCancelId(null);
                loadAppointments();
            })
            .catch(error => {
                console.error(error);
                showToast("Cancellation Failed", "danger");
                setCancelId(null);
            });
    };

    // Permanent Deletion Action (Admin only)
    const executeDelete = () => {
        if (!deleteId) return;
        AppointmentService.deleteAppointment(deleteId)
            .then(() => {
                showToast("Appointment Record Deleted", "success");
                setDeleteId(null);
                loadAppointments();
            })
            .catch(error => {
                console.error(error);
                showToast("Deletion Failed", "danger");
                setDeleteId(null);
            });
    };

    const handleView = (appointment) => {
        setSelectedAppointment(appointment);
        setShowModal(true);
    };

    const handleSaveAppointment = (id, updatedPayload) => {
        AppointmentService.updateAppointment(id, updatedPayload)
            .then(() => {
                showToast("Appointment Updated", "success");
                setShowModal(false);
                loadAppointments();
            })
            .catch(error => {
                console.error(error);
                showToast("Update Failed", "danger");
            });
    };

    // Calendar logic helpers
    const getNext7Days = () => {
        const dates = [];
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setDate(d.getDate() + i);
            dates.push({
                dateString: d.toISOString().split("T")[0],
                dayLabel: days[d.getDay()],
                dateLabel: d.getDate(),
                monthLabel: d.toLocaleString("default", { month: "short" })
            });
        }
        return dates;
    };

    const calendarDates = getNext7Days();

    // Filter available slots for the selected date
    const dbSlotsForSelectedDate = availableSlots.filter(s => s.appointmentDate.startsWith(selectedDate));
    const slotsForSelectedDate = dbSlotsForSelectedDate.length > 0 ? dbSlotsForSelectedDate : [
        { id: `fallback-9`, appointmentDate: `${selectedDate}T09:00:00`, time: "09:00" },
        { id: `fallback-11`, appointmentDate: `${selectedDate}T11:00:00`, time: "11:00" },
        { id: `fallback-14`, appointmentDate: `${selectedDate}T14:00:00`, time: "14:00" },
        { id: `fallback-16`, appointmentDate: `${selectedDate}T16:00:00`, time: "16:00" }
    ];

    const dbSlotsForRescheduleDate = rescheduleSlots.filter(s => s.appointmentDate.startsWith(rescheduleDate));
    const slotsForRescheduleDate = dbSlotsForRescheduleDate.length > 0 ? dbSlotsForRescheduleDate : [
        { id: `fallback-res-9`, appointmentDate: `${rescheduleDate}T09:00:00`, time: "09:00" },
        { id: `fallback-res-11`, appointmentDate: `${rescheduleDate}T11:00:00`, time: "11:00" },
        { id: `fallback-res-14`, appointmentDate: `${rescheduleDate}T14:00:00`, time: "14:00" },
        { id: `fallback-res-16`, appointmentDate: `${rescheduleDate}T16:00:00`, time: "16:00" }
    ];

    return (
        <div className="appointment-page">
            <div className="booking-dashboard glass-card">
                <h2>Advanced Appointment Scheduling</h2>

                <div className="booking-controls-grid">
                    {/* Patient Selection (Admin only) */}
                    {role === "ADMIN" && (
                        <div className="control-group">
                            <label><FaUserInjured /> Patient Account</label>
                            <div className="searchable-combobox">
                                <input
                                    type="text"
                                    placeholder="Search patient by name..."
                                    value={patientSearch}
                                    onChange={(e) => {
                                        setPatientSearch(e.target.value);
                                        setSelectedPatient(null);
                                        setPatientId("");
                                        setShowPatientSuggestions(true);
                                    }}
                                    onFocus={() => setShowPatientSuggestions(true)}
                                />
                                {showPatientSuggestions && patientSearch && (
                                    <div className="combobox-dropdown">
                                        {patients.filter(p => p.name.toLowerCase().includes(patientSearch.toLowerCase())).map(p => (
                                            <div
                                                key={p.id}
                                                className="combobox-item"
                                                onClick={() => handleSelectPatient(p)}
                                            >
                                                <strong>{p.name}</strong> <span className="muted">({p.email})</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Searchable Doctor Dropdown */}
                    <div className="control-group">
                        <label><FaUserMd /> Find Consultant</label>
                        <div className="searchable-combobox">
                            <input
                                type="text"
                                placeholder="Search doctor by name or specialization..."
                                value={doctorSearch}
                                onChange={(e) => {
                                    setDoctorSearch(e.target.value);
                                    setSelectedDoctor(null);
                                    setDoctorId("");
                                    setShowDoctorSuggestions(true);
                                }}
                                onFocus={() => setShowDoctorSuggestions(true)}
                            />
                            {showDoctorSuggestions && doctorSearch && (
                                <div className="combobox-dropdown">
                                    {doctors.filter(d => (
                                        d.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
                                        d.specialization.toLowerCase().includes(doctorSearch.toLowerCase())
                                    )).map(d => (
                                        <div
                                            key={d.id}
                                            className="combobox-item"
                                            onClick={() => handleSelectDoctor(d)}
                                        >
                                            <strong>{d.name}</strong> <span className="muted">({d.specialization})</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="filters-panel">
                    <div className="filter-item">
                        <label><FaFilter /> Department</label>
                        <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
                            <option value="">All Departments</option>
                            {uniqueDepartments.map(d => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-item">
                        <label><FaFilter /> Specialization</label>
                        <select value={specializationFilter} onChange={(e) => setSpecializationFilter(e.target.value)}>
                            <option value="">All Specializations</option>
                            {uniqueSpecializations.map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Doctor Cards Selector */}
                <div className="doctor-cards-section">
                    <h4>Available Practitioners</h4>
                    <div className="doctor-cards-grid">
                        {filteredDoctors.length === 0 ? (
                            <p className="no-practitioners">No doctors match your filter constraints.</p>
                        ) : (
                            filteredDoctors.map(doc => (
                                <div
                                    key={doc.id}
                                    className={`doctor-profile-card ${doctorId === doc.id ? "active" : ""}`}
                                    onClick={() => handleSelectDoctor(doc)}
                                >
                                    <div className="doctor-avatar-circle">
                                        {doc.name.split(" ").map(n => n[0]).join("")}
                                    </div>
                                    <div className="doctor-card-info">
                                        <h5>{doc.name}</h5>
                                        <span className="spec-badge">{doc.specialization}</span>
                                        <p>{doc.email}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Available Slots Calendar booking */}
                {selectedDoctor && (
                    <div className="availability-booking-section">
                        <h4>Select Date & Time</h4>

                        {/* Calendar date row */}
                        <div className="calendar-row-picker">
                            {calendarDates.map(date => {
                                const isSelected = selectedDate === date.dateString;
                                return (
                                    <div
                                        key={date.dateString}
                                        className={`calendar-date-card ${isSelected ? "selected" : ""}`}
                                        onClick={() => setSelectedDate(date.dateString)}
                                    >
                                        <span className="cal-day">{date.dayLabel}</span>
                                        <span className="cal-date">{date.dateLabel}</span>
                                        <span className="cal-month">{date.monthLabel}</span>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Time slots grid */}
                        <div className="time-slots-wrapper">
                            <h5>Available Slots for {new Date(selectedDate + "T00:00:00").toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h5>
                            {slotsForSelectedDate.length === 0 ? (
                                <p className="no-slots">No active availability slots configured on this date.</p>
                            ) : (
                                <div className="slots-grid">
                                    {slotsForSelectedDate.map(slot => {
                                        const timeLabel = slot.appointmentDate.split("T")[1].substring(0, 5);
                                        const isSelected = selectedSlot?.id === slot.id;
                                        return (
                                            <button
                                                key={slot.id}
                                                className={`slot-pill-btn ${isSelected ? "active" : ""}`}
                                                onClick={() => setSelectedSlot(slot)}
                                            >
                                                <FaClock /> {timeLabel}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Booking Confirmation Action */}
                        <div className="booking-action-bar">
                            <button
                                className="btn btn-primary book-submit-btn"
                                onClick={saveAppointment}
                                disabled={!selectedSlot || (role === "ADMIN" && !patientId)}
                            >
                                <FaCalendarAlt /> Confirm Booking
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <hr />

            {/* List of Existing Appointments */}
            {loading ? (
                <SkeletonLoader type="table" rows={4} />
            ) : (
                <AppointmentTable
                    appointments={appointments}
                    onView={handleView}
                    onDelete={(id) => setDeleteId(id)}
                    onCancel={(id) => setCancelId(id)}
                    onReschedule={(appt) => setReschedulingAppointment(appt)}
                />
            )}

            {/* View/Edit Modal */}
            {showModal && (
                <AppointmentModal
                    appointment={selectedAppointment}
                    onClose={() => setShowModal(false)}
                    onSave={handleSaveAppointment}
                />
            )}

            {/* Rescheduling Modal */}
            {reschedulingAppointment && (
                <div className="reschedule-modal-backdrop">
                    <div className="reschedule-modal-content glass-card">
                        <div className="modal-header">
                            <h3>Reschedule Session</h3>
                            <button className="close-btn" onClick={() => setReschedulingAppointment(null)}>&times;</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Practitioner:</strong> {reschedulingAppointment.doctor.name}</p>
                            <p><strong>Current Date:</strong> {new Date(reschedulingAppointment.appointmentDate).toLocaleString()}</p>

                            <div className="calendar-row-picker" style={{ marginTop: "16px" }}>
                                {calendarDates.map(date => {
                                    const isSelected = rescheduleDate === date.dateString;
                                    return (
                                        <div
                                            key={date.dateString}
                                            className={`calendar-date-card ${isSelected ? "selected" : ""}`}
                                            onClick={() => setRescheduleDate(date.dateString)}
                                        >
                                            <span className="cal-day">{date.dayLabel}</span>
                                            <span className="cal-date">{date.dateLabel}</span>
                                            <span className="cal-month">{date.monthLabel}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="time-slots-wrapper" style={{ marginTop: "16px" }}>
                                <h5>Choose New Slot</h5>
                                {slotsForRescheduleDate.length === 0 ? (
                                    <p className="no-slots">No slots configured on this date.</p>
                                ) : (
                                    <div className="slots-grid">
                                        {slotsForRescheduleDate.map(slot => {
                                            const timeLabel = slot.appointmentDate.split("T")[1].substring(0, 5);
                                            const isSelected = rescheduleSlot?.id === slot.id;
                                            return (
                                                <button
                                                    key={slot.id}
                                                    className={`slot-pill-btn ${isSelected ? "active" : ""}`}
                                                    onClick={() => setRescheduleSlot(slot)}
                                                >
                                                    <FaClock /> {timeLabel}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn btn-primary"
                                onClick={executeReschedule}
                                disabled={!rescheduleSlot}
                            >
                                Confirm Reschedule
                            </button>
                            <button className="btn btn-secondary" onClick={() => setReschedulingAppointment(null)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Confirmation Modal */}
            <ConfirmationModal
                show={cancelId !== null}
                title="Cancel Appointment"
                message="Are you sure you want to cancel this appointment? The status will be set to CANCELLED."
                onConfirm={executeCancel}
                onCancel={() => setCancelId(null)}
            />

            {/* Permanent Deletion Confirmation Modal */}
            <ConfirmationModal
                show={deleteId !== null}
                title="Delete Appointment Record"
                message="Are you sure you want to permanently delete this appointment record from the database?"
                onConfirm={executeDelete}
                onCancel={() => setDeleteId(null)}
            />
        </div>
    );
}

export default Appointments;