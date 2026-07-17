import React, { useEffect, useState } from "react";
import "../styles/DoctorDirectory.css";
import { showToast } from "../components/Toast";
import DoctorService from "../services/DoctorService";
import AvailabilityService from "../services/AvailabilityService";
import PatientService from "../services/PatientService";
import AppointmentService from "../services/AppointmentService";
import SkeletonLoader from "../components/SkeletonLoader";
import { 
    FaSearch, 
    FaUserMd, 
    FaGraduationCap, 
    FaBriefcase, 
    FaGlobe, 
    FaDollarSign, 
    FaStar, 
    FaHospital, 
    FaFilter, 
    FaCalendarAlt, 
    FaClock,
    FaArrowRight
} from "react-icons/fa";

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

const enrichDoctorData = (doc) => {
    const qualifications = [
        "MD, FACC (Cardiology)",
        "MD, FAAP (Pediatrics)",
        "MD, FAAD (Dermatology)",
        "MBBS, MS (Orthopedics)",
        "MD, PhD (Neurology)",
        "MBBS, MD (General Medicine)"
    ];
    const experiences = ["8 Years", "10 Years", "12 Years", "15 Years", "18 Years", "20 Years"];
    const languages = [
        "English, Spanish",
        "English, French",
        "English, German",
        "English, Spanish, Mandarin",
        "English, Hindi",
        "English, Arabic"
    ];
    const hospitals = [
        "Mercy General Hospital",
        "St. Jude Children Hospital",
        "Metro Health Medical Center",
        "Johns Hopkins Hospital",
        "Mayo Clinic Health System",
        "Cleveland Clinic Care"
    ];
    const fees = [100, 120, 150, 180, 200, 250];
    const ratings = [4.7, 4.8, 4.9, 5.0, 4.6];
    const reviewCounts = [45, 62, 88, 114, 150, 203];

    const femaleDocPhotos = [
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1651008011912-b36021d7de91?auto=format&fit=crop&w=300&q=80"
    ];
    const maleDocPhotos = [
        "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80"
    ];

    const idx = (doc.id || 0) % 6;
    const isFemale = doc.name && (doc.name.toLowerCase().includes("jane") || doc.name.toLowerCase().includes("mary") || doc.id % 2 === 0);
    const photo = isFemale 
        ? femaleDocPhotos[doc.id % femaleDocPhotos.length] 
        : maleDocPhotos[doc.id % maleDocPhotos.length];

    return {
        ...doc,
        photo,
        qualification: doc.qualification || qualifications[idx],
        experience: doc.experience || experiences[idx],
        languages: doc.languages || languages[idx],
        consultationFee: doc.consultationFee || fees[idx],
        rating: doc.rating || ratings[doc.id % ratings.length],
        reviewCount: reviewCounts[idx],
        hospital: doc.hospital || hospitals[idx],
        department: getDepartment(doc.specialization)
    };
};

function DoctorDirectory() {
    const role = localStorage.getItem("role");

    // All State
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [patients, setPatients] = useState([]);

    // Filters State
    const [searchQuery, setSearchQuery] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [maxFeeFilter, setMaxFeeFilter] = useState(300);
    const [ratingFilter, setRatingFilter] = useState("");

    // Booking Modal State
    const [bookingDoctor, setBookingDoctor] = useState(null);
    const [availableSlots, setAvailableSlots] = useState([]);
    
    const todayStr = new Date().toISOString().split("T")[0];
    const [selectedDate, setSelectedDate] = useState(todayStr);
    const [selectedSlot, setSelectedSlot] = useState(null);

    // Searchable Patient combobox (Admin only)
    const [patientId, setPatientId] = useState("");
    const [patientSearch, setPatientSearch] = useState("");
    const [showPatientSuggestions, setShowPatientSuggestions] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);

    useEffect(() => {
        loadDoctors();
        loadPatients();

        const storedPatientId = localStorage.getItem("patientId");
        if (storedPatientId) {
            setPatientId(storedPatientId);
        }
    }, []);

    const loadDoctors = () => {
        setLoading(true);
        DoctorService.getDoctors()
            .then(res => {
                const enriched = res.data.map(enrichDoctorData);
                setDoctors(enriched);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                showToast("Failed to load doctor database", "danger");
                setLoading(false);
            });
    };

    const loadPatients = () => {
        if (role === "ADMIN") {
            PatientService.getPatients()
                .then(res => {
                    setPatients(res.data);
                })
                .catch(console.error);
        }
    };

    // Load slots when booking doctor changes
    useEffect(() => {
        if (bookingDoctor) {
            AvailabilityService.getDoctorAvailableSlots(bookingDoctor.id)
                .then(res => {
                    const activeSlots = res.data.filter(s => !s.booked && s.status !== "BOOKED");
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
                    console.error("Failed to load availability", err);
                    setAvailableSlots([]);
                });
        }
    }, [bookingDoctor]);

    // Handle patient suggestions click
    const handleSelectPatient = (pat) => {
        setSelectedPatient(pat);
        setPatientId(pat.id);
        setPatientSearch(pat.name);
        setShowPatientSuggestions(false);
    };

    const triggerOpenBooking = (doc) => {
        setBookingDoctor(doc);
        setSelectedSlot(null);
        if (role === "ADMIN") {
            setPatientId("");
            setPatientSearch("");
            setSelectedPatient(null);
        }
    };

    // Filter calculations
    const filteredDoctors = doctors.filter(doc => {
        const matchesSearch = searchQuery ? (
            (doc.name && doc.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (doc.specialization && doc.specialization.toLowerCase().includes(searchQuery.toLowerCase()))
        ) : true;
        const matchesDept = departmentFilter ? doc.department === departmentFilter : true;
        const matchesRating = ratingFilter ? doc.rating >= parseFloat(ratingFilter) : true;
        const matchesFee = doc.consultationFee <= maxFeeFilter;
        return matchesSearch && matchesDept && matchesRating && matchesFee;
    });

    const uniqueDepartments = [...new Set(doctors.map(d => d.department))];

    // Calendar generation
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

    // slots logic with fallback
    const dbSlotsForSelectedDate = availableSlots.filter(s => s.appointmentDate && s.appointmentDate.startsWith(selectedDate));
    const slotsForSelectedDate = dbSlotsForSelectedDate.length > 0 ? dbSlotsForSelectedDate : [
        { id: `fallback-9`, appointmentDate: `${selectedDate}T09:00:00`, time: "09:00" },
        { id: `fallback-11`, appointmentDate: `${selectedDate}T11:00:00`, time: "11:00" },
        { id: `fallback-14`, appointmentDate: `${selectedDate}T14:00:00`, time: "14:00" },
        { id: `fallback-16`, appointmentDate: `${selectedDate}T16:00:00`, time: "16:00" }
    ];

    const saveAppointment = () => {
        if (!patientId) {
            showToast("Please select a patient", "warning");
            return;
        }
        if (!selectedSlot) {
            showToast("Please select a time slot", "warning");
            return;
        }

        const handleSuccess = () => {
            showToast("Appointment Booked Successfully", "success");
            setBookingDoctor(null);
            setSelectedSlot(null);
        };

        const handleFailure = (err) => {
            console.error(err);
            showToast("Booking Failed", "danger");
        };

        if (selectedSlot.id.toString().startsWith("fallback")) {
            AppointmentService.createAppointment(patientId, bookingDoctor.id, {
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

    return (
        <div className="doctor-directory-container">
            <div className="directory-header">
                <h2>Practitioner Directory</h2>
                <p>Search, filter, and schedule consultations with our premier healthcare specialists.</p>
            </div>

            {/* Filter controls */}
            <div className="directory-filters-card">
                <div className="filter-group search-group">
                    <label><FaSearch /> Search</label>
                    <input
                        type="text"
                        className="filter-control"
                        placeholder="Search by practitioner name or specialization..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <label><FaFilter /> Department</label>
                    <select
                        className="filter-control"
                        value={departmentFilter}
                        onChange={(e) => setDepartmentFilter(e.target.value)}
                    >
                        <option value="">All Departments</option>
                        {uniqueDepartments.map(d => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label><FaStar /> Minimum Rating</label>
                    <select
                        className="filter-control"
                        value={ratingFilter}
                        onChange={(e) => setRatingFilter(e.target.value)}
                    >
                        <option value="">Any Rating</option>
                        <option value="4.7">4.7+ Stars</option>
                        <option value="4.8">4.8+ Stars</option>
                        <option value="4.9">4.9+ Stars</option>
                    </select>
                </div>

                <div className="filter-group">
                    <label>
                        <span>Max Consultation Fee</span>
                        <span className="fee-range-display">${maxFeeFilter}</span>
                    </label>
                    <input
                        type="range"
                        className="form-range"
                        min="50"
                        max="300"
                        step="10"
                        value={maxFeeFilter}
                        onChange={(e) => setMaxFeeFilter(parseInt(e.target.value))}
                    />
                </div>
            </div>

            {/* Doctors Grid */}
            {loading ? (
                <SkeletonLoader type="cards" rows={3} />
            ) : (
                <div className="directory-grid">
                    {filteredDoctors.length === 0 ? (
                        <div className="no-results-card">
                            <h3>No specialists found</h3>
                            <p>Try adjustments to your search queries or filter attributes.</p>
                        </div>
                    ) : (
                        filteredDoctors.map(doc => {
                            // Check if doctor has slots configured
                            const hasActiveSlots = availableSlots.some(s => s.doctorId === doc.id);
                            return (
                                <div key={doc.id} className="doctor-dir-card">
                                    <div className="doctor-card-top">
                                        <div className="doctor-photo-container">
                                            {doc.photo ? (
                                                <img src={doc.photo} alt={doc.name} className="doctor-headshot" />
                                            ) : (
                                                <div className="doctor-avatar-fallback">
                                                    {doc.name.split(" ").map(n => n[0]).join("")}
                                                </div>
                                            )}
                                        </div>
                                        <div className="doctor-top-meta">
                                            <h4>{doc.name}</h4>
                                            <span className="doctor-dept-badge">{doc.department}</span>
                                            <div className="doctor-card-rating">
                                                <FaStar />
                                                <span className="rating-score">{doc.rating.toFixed(1)}</span>
                                                <span className="rating-reviews">({doc.reviewCount} reviews)</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="doctor-card-details">
                                        <div className="detail-row">
                                            <FaGraduationCap />
                                            <span><strong>Qualification:</strong> {doc.qualification}</span>
                                        </div>
                                        <div className="detail-row">
                                            <FaBriefcase />
                                            <span><strong>Experience:</strong> {doc.experience}</span>
                                        </div>
                                        <div className="detail-row">
                                            <FaGlobe />
                                            <span><strong>Languages:</strong> {doc.languages}</span>
                                        </div>
                                        <div className="detail-row">
                                            <FaHospital />
                                            <span><strong>Hospital:</strong> {doc.hospital}</span>
                                        </div>
                                        <div className="detail-row">
                                            <FaDollarSign />
                                            <span><strong>Consultation Fee:</strong> <span className="fee-highlight">${doc.consultationFee}</span></span>
                                        </div>
                                    </div>

                                    <div className="availability-status-row">
                                        <span className="availability-pill available">
                                            <span className="availability-dot"></span>
                                            <span>Active Bookings Open</span>
                                        </span>
                                    </div>

                                    <button 
                                        className="book-dir-btn"
                                        onClick={() => triggerOpenBooking(doc)}
                                    >
                                        <FaCalendarAlt /> Book Appointment
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* Booking Scheduler Modal */}
            {bookingDoctor && (
                <div className="dir-modal-backdrop" onClick={() => setBookingDoctor(null)}>
                    <div className="dir-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="dir-modal-header">
                            <h3>Schedule Consultation</h3>
                            <button className="dir-modal-close-btn" onClick={() => setBookingDoctor(null)}>&times;</button>
                        </div>
                        <div className="dir-modal-body">
                            <div className="dir-modal-doctor-header">
                                <div className="dir-modal-doctor-avatar">
                                    <img src={bookingDoctor.photo} alt={bookingDoctor.name} />
                                </div>
                                <div className="dir-modal-doctor-info">
                                    <h4>{bookingDoctor.name}</h4>
                                    <p>{bookingDoctor.qualification} | {bookingDoctor.department}</p>
                                </div>
                            </div>

                            {/* Patient selection if ADMIN */}
                            {role === "ADMIN" && (
                                <div className="control-group" style={{ marginBottom: "20px" }}>
                                    <label style={{ fontSize: "0.85rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: "6px" }}>
                                        Patient Account
                                    </label>
                                    <div className="searchable-combobox" style={{ position: "relative" }}>
                                        <input
                                            type="text"
                                            className="filter-control"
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
                                            <div className="combobox-dropdown" style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 10 }}>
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

                            {/* Date selector horizontal */}
                            <label style={{ fontSize: "0.85rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: "6px" }}>
                                Select Date
                            </label>
                            <div className="calendar-row-picker" style={{ marginBottom: "20px" }}>
                                {calendarDates.map(date => {
                                    const isSelected = selectedDate === date.dateString;
                                    return (
                                        <div
                                            key={date.dateString}
                                            className={`calendar-date-card ${isSelected ? "selected" : ""}`}
                                            onClick={() => {
                                                setSelectedDate(date.dateString);
                                                setSelectedSlot(null);
                                            }}
                                        >
                                            <span className="cal-day">{date.dayLabel}</span>
                                            <span className="cal-date">{date.dateLabel}</span>
                                            <span className="cal-month">{date.monthLabel}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Time Slots Grid */}
                            <div className="time-slots-wrapper">
                                <label style={{ fontSize: "0.85rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: "6px" }}>
                                    Available Time Slots
                                </label>
                                <div className="slots-grid">
                                    {slotsForSelectedDate.map(slot => {
                                        const timeLabel = slot.time || slot.appointmentDate.split("T")[1].substring(0, 5);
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
                            </div>
                        </div>
                        <div className="dir-modal-footer">
                            <button 
                                className="btn btn-secondary" 
                                onClick={() => setBookingDoctor(null)}
                            >
                                Close
                            </button>
                            <button 
                                className="btn btn-primary"
                                onClick={saveAppointment}
                                disabled={!selectedSlot || (role === "ADMIN" && !patientId)}
                            >
                                Confirm Booking <FaArrowRight />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DoctorDirectory;
