import React, { useEffect, useState, useRef } from "react";
import "../styles/UserProfile.css";
import { showToast } from "../components/Toast";
import PatientService from "../services/PatientService";
import DoctorService from "../services/DoctorService";
import AvailabilityService from "../services/AvailabilityService";
import AppointmentService from "../services/AppointmentService";
import MedicalFileService from "../services/MedicalFileService";
import PrescriptionService from "../services/PrescriptionService";
import { 
    FaPhone, 
    FaEnvelope, 
    FaMapMarkerAlt, 
    FaCalendarAlt, 
    FaTint, 
    FaShieldAlt, 
    FaExclamationTriangle, 
    FaBriefcase, 
    FaGraduationCap, 
    FaAward, 
    FaGlobe, 
    FaDollarSign, 
    FaStar, 
    FaUsers, 
    FaCamera, 
    FaEdit,
    FaHeartbeat
} from "react-icons/fa";

const calculateBMI = (weight, height) => {
    if (!weight || !height) return { bmi: "0.0", category: "N/A", classCode: "" };
    const hMeter = parseFloat(height) / 100;
    const bmiVal = parseFloat(weight) / (hMeter * hMeter);
    const bmiStr = bmiVal.toFixed(1);
    let category = "Normal";
    let classCode = "normal";
    if (bmiVal < 18.5) {
        category = "Underweight";
        classCode = "underweight";
    } else if (bmiVal >= 25 && bmiVal < 30) {
        category = "Overweight";
        classCode = "overweight";
    } else if (bmiVal >= 30) {
        category = "Obese";
        classCode = "obese";
    }
    return { bmi: bmiStr, category, classCode };
};

function UserProfile() {
    const role = localStorage.getItem("role");
    const userId = role === "PATIENT" 
        ? localStorage.getItem("patientId") 
        : (role === "DOCTOR" ? localStorage.getItem("doctorId") : "admin");

    const fileInputRef = useRef(null);

    // Profile details state
    const [profile, setProfile] = useState({});
    const [loading, setLoading] = useState(true);
    const [photoVersion, setPhotoVersion] = useState(0);

    // Extra Profile data (stored in local storage to extend default entity tables)
    const [extras, setExtras] = useState({
        gender: "Not Specified",
        bloodGroup: "O+",
        emergencyContactName: "",
        emergencyContactPhone: "",
        emergencyContactRelation: "",
        insuranceProvider: "",
        insurancePolicyNumber: "",
        allergies: "None",
        medicalHistory: "No prior operations",
        chronicDiseases: "None",
        height: 175,
        weight: 70,
        lastVisit: "2026-06-15",
        languages: "English",
        bio: "Healthcare specialist focused on quality medical consultation.",
        certificates: "Board Certified Specialist"
    });

    // Modal state
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({});
    const [editExtras, setEditExtras] = useState({});

    // Doctor availability list
    const [availabilityList, setAvailabilityList] = useState([]);

    // Counter stats from appointments, files, prescriptions
    const [stats, setStats] = useState({
        upcomingAppointment: "None Scheduled",
        prescriptionsCount: 0,
        filesCount: 0,
        totalConsultations: 12,
        appointmentsToday: 3
    });

    useEffect(() => {
        loadProfileData();
    }, [userId, role]);

    const loadProfileData = () => {
        setLoading(true);
        const extrasKey = `${role.toLowerCase()}_profile_extras_${userId}`;
        const storedExtras = localStorage.getItem(extrasKey);
        if (storedExtras) {
            setExtras(JSON.parse(storedExtras));
        }

        if (role === "PATIENT") {
            PatientService.getPatientById(userId)
                .then(res => {
                    setProfile(res.data);
                    
                    // Fetch additional stats: upcoming appointments, files, prescriptions
                    AppointmentService.getAppointments()
                        .then(appRes => {
                            const myApps = appRes.data.filter(a => a.patient && a.patient.id.toString() === userId.toString());
                            const upcoming = myApps.find(a => new Date(a.appointmentDate) >= new Date() && a.status !== "CANCELLED");
                            setStats(prev => ({
                                ...prev,
                                upcomingAppointment: upcoming ? new Date(upcoming.appointmentDate).toLocaleString() : "None Scheduled"
                            }));
                        }).catch(console.error);

                    MedicalFileService.getFiles()
                        .then(fileRes => {
                            const count = fileRes.data.filter(f => f.patient && f.patient.id.toString() === userId.toString()).length;
                            setStats(prev => ({ ...prev, filesCount: count }));
                        }).catch(console.error);

                    PrescriptionService.getPrescriptions()
                        .then(presRes => {
                            const count = presRes.data.filter(p => p.appointment && p.appointment.patient && p.appointment.patient.id.toString() === userId.toString()).length;
                            setStats(prev => ({ ...prev, prescriptionsCount: count }));
                        }).catch(console.error);

                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    showToast("Failed to load patient profile data", "danger");
                    setLoading(false);
                });

        } else if (role === "DOCTOR") {
            DoctorService.getDoctorById(userId)
                .then(res => {
                    setProfile(res.data);
                    
                    // Fetch availability calendar slots
                    AvailabilityService.getDoctorAvailability(userId)
                        .then(availRes => {
                            setAvailabilityList(availRes.data);
                        }).catch(console.error);

                    // Fetch stats
                    AppointmentService.getAppointments()
                        .then(appRes => {
                            const myApps = appRes.data.filter(a => a.doctor && a.doctor.id.toString() === userId.toString());
                            const today = new Date().toISOString().split("T")[0];
                            const todayApps = myApps.filter(a => a.appointmentDate.startsWith(today)).length;
                            setStats(prev => ({
                                ...prev,
                                totalConsultations: myApps.length,
                                appointmentsToday: todayApps
                            }));
                        }).catch(console.error);

                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    showToast("Failed to load practitioner profile data", "danger");
                    setLoading(false);
                });
        } else {
            // Admin role profile fallback
            setProfile({
                name: "Administrator",
                email: localStorage.getItem("username") || "admin@hospital.com",
                phone: "5550199922",
                address: "Hospital HQ Command Suite"
            });
            setLoading(false);
        }
    };

    const handlePhotoUploadTrigger = () => {
        if (role !== "ADMIN") {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const handleSuccess = () => {
            showToast("Profile Photo Updated", "success");
            setPhotoVersion(prev => prev + 1);
        };

        const handleFailure = (err) => {
            console.error(err);
            showToast("Failed to upload photo", "danger");
        };

        if (role === "PATIENT") {
            PatientService.uploadPhoto(userId, file)
                .then(handleSuccess)
                .catch(handleFailure);
        } else if (role === "DOCTOR") {
            DoctorService.uploadPhoto(userId, file)
                .then(handleSuccess)
                .catch(handleFailure);
        }
    };

    const handleOpenEdit = () => {
        setEditForm({ ...profile });
        setEditExtras({ ...extras });
        setShowEditModal(true);
    };

    const handleSave = () => {
        // Validation parameters
        if (!editForm.name) {
            showToast("Name field is required", "warning");
            return;
        }

        const phoneRegex = /^[0-9]{10}$/;
        if (editForm.phone && !phoneRegex.test(editForm.phone)) {
            showToast("Phone number must be exactly 10 digits", "warning");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (editForm.email && !emailRegex.test(editForm.email)) {
            showToast("Invalid email address format", "warning");
            return;
        }

        // Validate dob in the past
        if (role === "PATIENT" && editForm.dob) {
            const today = new Date();
            const dobDate = new Date(editForm.dob);
            if (dobDate >= today) {
                showToast("Date of Birth must be in the past", "warning");
                return;
            }
        }

        // Height & Weight numeric check
        if (role === "PATIENT") {
            if (isNaN(editExtras.height) || editExtras.height <= 0 || isNaN(editExtras.weight) || editExtras.weight <= 0) {
                showToast("Height and Weight must be valid positive numbers", "warning");
                return;
            }
        }

        // Prepare request body
        const handleSuccess = () => {
            // Save extra profiles into localStorage
            const extrasKey = `${role.toLowerCase()}_profile_extras_${userId}`;
            localStorage.setItem(extrasKey, JSON.stringify(editExtras));
            setExtras(editExtras);
            setProfile(editForm);
            setShowEditModal(false);
            showToast("Profile Updated Successfully", "success");
            loadProfileData();
        };

        const handleFailure = (err) => {
            console.error(err);
            showToast("Update Failed: Check input validation parameters", "danger");
        };

        if (role === "PATIENT") {
            const requestBody = {
                name: editForm.name,
                dob: editForm.dob,
                phone: editForm.phone,
                address: editForm.address,
                email: editForm.email
            };
            PatientService.updatePatient(userId, requestBody)
                .then(handleSuccess)
                .catch(handleFailure);
        } else if (role === "DOCTOR") {
            const requestBody = {
                name: editForm.name,
                specialization: editForm.specialization,
                phone: editForm.phone
            };
            DoctorService.updateDoctor(userId, requestBody)
                .then(handleSuccess)
                .catch(handleFailure);
        } else {
            // Admin updates locally
            setProfile(editForm);
            setShowEditModal(false);
            showToast("Admin Details Saved", "success");
        }
    };

    if (loading) {
        return (
            <div className="profile-container text-center" style={{ padding: "60px 0" }}>
                <h2>Loading User Profile...</h2>
            </div>
        );
    }

    // Photo URL with cache buster
    const photoUrl = role === "PATIENT"
        ? `http://localhost:8080/patients/${userId}/photo?v=${photoVersion}`
        : `http://localhost:8080/doctors/${userId}/photo?v=${photoVersion}`;

    const { bmi, category: bmiCategory, classCode: bmiClassCode } = role === "PATIENT"
        ? calculateBMI(extras.weight, extras.height)
        : { bmi: "0.0", category: "", classCode: "" };

    return (
        <div className="profile-container">
            <div className="profile-layout-grid">
                {/* Left Card: Avatar and quick details */}
                <div className="profile-glass-card profile-avatar-section">
                    <div className="profile-avatar-wrapper" onClick={handlePhotoUploadTrigger}>
                        {role !== "ADMIN" ? (
                            <img 
                                src={photoUrl} 
                                alt={profile.name} 
                                className="profile-avatar-image" 
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.style.display = "none";
                                    e.target.parentNode.querySelector(".profile-avatar-fallback").style.display = "flex";
                                }}
                            />
                        ) : null}
                        <div className="profile-avatar-fallback" style={{ display: role === "ADMIN" ? "flex" : "none" }}>
                            {profile.name ? profile.name.split(" ").map(n => n[0]).join("") : "U"}
                        </div>
                        {role !== "ADMIN" && (
                            <div className="avatar-upload-overlay">
                                <FaCamera size={20} />
                                <span>Upload Photo</span>
                            </div>
                        )}
                    </div>
                    
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        style={{ display: "none" }} 
                        accept="image/*" 
                        onChange={handleFileChange}
                    />

                    <div className="profile-meta">
                        <h3>{profile.name}</h3>
                        <span className={`profile-role-badge ${role.toLowerCase()}`}>{role}</span>
                    </div>

                    <div className="profile-quick-details">
                        <div className="quick-detail-item">
                            <span className="label"><FaEnvelope /> Email</span>
                            <span className="value">{profile.email || "N/A"}</span>
                        </div>
                        <div className="quick-detail-item">
                            <span className="label"><FaPhone /> Phone</span>
                            <span className="value">{profile.phone || "N/A"}</span>
                        </div>
                        {profile.address && (
                            <div className="quick-detail-item">
                                <span className="label"><FaMapMarkerAlt /> Address</span>
                                <span className="value" style={{ textAlign: "right" }}>{profile.address}</span>
                            </div>
                        )}
                        {role === "PATIENT" && profile.dob && (
                            <div className="quick-detail-item">
                                <span className="label"><FaCalendarAlt /> DOB</span>
                                <span className="value">{profile.dob}</span>
                            </div>
                        )}
                    </div>

                    <button className="book-dir-btn" style={{ marginTop: "24px" }} onClick={handleOpenEdit}>
                        <FaEdit /> Edit Profile Details
                    </button>
                </div>

                {/* Right Area: Dynamic layout based on Role */}
                <div className="profile-details-content">
                    {role === "PATIENT" && (
                        <div>
                            {/* Health Indicators */}
                            <div className="profile-glass-card">
                                <div className="profile-content-header">
                                    <h4>Health Indicators & BMI</h4>
                                    {bmi !== "0.0" && (
                                        <span className={`bmi-pill ${bmiClassCode}`}>
                                            BMI: {bmi} ({bmiCategory})
                                        </span>
                                    )}
                                </div>
                                <div className="profile-grid-cards">
                                    <div className="vital-display-card">
                                        <div className="vital-icon-box bp">
                                            <FaHeartbeat />
                                        </div>
                                        <div className="vital-info-block">
                                            <span className="vital-label">Height / Weight</span>
                                            <span className="vital-value">{extras.height} cm / {extras.weight} kg</span>
                                        </div>
                                    </div>
                                    <div className="vital-display-card">
                                        <div className="vital-icon-box temp">
                                            <FaTint />
                                        </div>
                                        <div className="vital-info-block">
                                            <span className="vital-label">Blood Group / Gender</span>
                                            <span className="vital-value">{extras.bloodGroup} / {extras.gender}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Medical Summary */}
                            <div className="profile-glass-card">
                                <div className="profile-content-header">
                                    <h4>Clinical Medical Summary</h4>
                                </div>
                                <div className="profile-grid-cards">
                                    <div>
                                        <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}><FaExclamationTriangle /> Allergies</h5>
                                        <div className="history-tag-list" style={{ marginBottom: "16px" }}>
                                            {extras.allergies.split(",").map(a => (
                                                <span key={a} className="history-tag">{a.trim()}</span>
                                            ))}
                                        </div>
                                        
                                        <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}><FaShieldAlt /> Medical History</h5>
                                        <p className="bullet-list" style={{ paddingLeft: 0, listStyle: "none" }}>{extras.medicalHistory}</p>
                                    </div>
                                    <div>
                                        <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>Chronic Conditions</h5>
                                        <p className="bullet-list" style={{ paddingLeft: 0, listStyle: "none" }}>{extras.chronicDiseases}</p>
                                        
                                        <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>Emergency Contact</h5>
                                        <div className="vital-display-card" style={{ padding: "12px", background: "rgba(226,232,240,0.3)" }}>
                                            <div className="vital-info-block">
                                                <span className="vital-label">{extras.emergencyContactRelation || "Relation"}</span>
                                                <span className="vital-value" style={{ fontSize: "1rem" }}>{extras.emergencyContactName || "Not Setup"}</span>
                                                <span className="vital-label">{extras.emergencyContactPhone}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* System metrics */}
                            <div className="profile-glass-card">
                                <div className="profile-content-header">
                                    <h4>Consultation History Stats</h4>
                                </div>
                                <div className="profile-grid-cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                                    <div className="vital-display-card text-center" style={{ flexDirection: "column" }}>
                                        <span className="vital-label">Last Visit Date</span>
                                        <span className="vital-value" style={{ fontSize: "1.25rem", color: "#2563eb" }}>{extras.lastVisit}</span>
                                    </div>
                                    <div className="vital-display-card text-center" style={{ flexDirection: "column" }}>
                                        <span className="vital-label">Upcoming Appointment</span>
                                        <span className="vital-value" style={{ fontSize: "1.05rem", color: "#10b981", textAlign: "center" }}>{stats.upcomingAppointment}</span>
                                    </div>
                                    <div className="vital-display-card text-center" style={{ flexDirection: "column" }}>
                                        <span className="vital-label">Prescriptions Count</span>
                                        <span className="vital-value" style={{ fontSize: "1.6rem" }}>{stats.prescriptionsCount}</span>
                                    </div>
                                    <div className="vital-display-card text-center" style={{ flexDirection: "column" }}>
                                        <span className="vital-label">Medical Files Count</span>
                                        <span className="vital-value" style={{ fontSize: "1.6rem" }}>{stats.filesCount}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {role === "DOCTOR" && (
                        <div>
                            {/* Qualifications & certificates */}
                            <div className="profile-glass-card">
                                <div className="profile-content-header">
                                    <h4>Professional Background</h4>
                                </div>
                                <div className="profile-grid-cards">
                                    <div>
                                        <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}><FaGraduationCap /> Qualifications</h5>
                                        <p style={{ fontSize: "0.95rem", color: "#475569" }}>{profile.specialization} specialist with degree background.</p>

                                        <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}><FaBriefcase /> Focus & Bio</h5>
                                        <p style={{ fontSize: "0.95rem", color: "#475569", fontStyle: "italic" }}>{extras.bio}</p>
                                    </div>
                                    <div>
                                        <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}><FaGlobe /> Spoken Languages</h5>
                                        <p style={{ fontSize: "0.95rem", color: "#475569" }}>{extras.languages}</p>

                                        <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}><FaAward /> Board Certifications</h5>
                                        <div className="history-tag-list">
                                            {extras.certificates.split(",").map(c => (
                                                <span key={c} className="history-tag">{c.trim()}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Service and Metrics */}
                            <div className="profile-glass-card">
                                <div className="profile-content-header">
                                    <h4>Practice Dashboard Statistics</h4>
                                </div>
                                <div className="profile-grid-cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                                    <div className="vital-display-card text-center" style={{ flexDirection: "column" }}>
                                        <span className="vital-label">Consultation Fee</span>
                                        <span className="vital-value" style={{ fontSize: "1.5rem", color: "#16a34a" }}><FaDollarSign />{extras.consultationFee || 100}</span>
                                    </div>
                                    <div className="vital-display-card text-center" style={{ flexDirection: "column" }}>
                                        <span className="vital-label">Rating score</span>
                                        <span className="vital-value" style={{ fontSize: "1.5rem", color: "#eab308" }}><FaStar /> 4.8</span>
                                    </div>
                                    <div className="vital-display-card text-center" style={{ flexDirection: "column" }}>
                                        <span className="vital-label">Total Patients treated</span>
                                        <span className="vital-value" style={{ fontSize: "1.5rem" }}><FaUsers /> {stats.totalConsultations}</span>
                                    </div>
                                    <div className="vital-display-card text-center" style={{ flexDirection: "column" }}>
                                        <span className="vital-label">Appointments Today</span>
                                        <span className="vital-value" style={{ fontSize: "1.5rem", color: "#3b82f6" }}>{stats.appointmentsToday}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Availability Calendar */}
                            <div className="profile-glass-card">
                                <div className="profile-content-header">
                                    <h4>Availability Calendar</h4>
                                </div>
                                <div className="availability-calendar-profile">
                                    {availabilityList.length === 0 ? (
                                        <p style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>No calendar slots set up yet.</p>
                                    ) : (
                                        availabilityList.map(slot => (
                                            <div key={slot.id} className="profile-slot-row">
                                                <div className="profile-slot-time">
                                                    <FaCalendarAlt />
                                                    <span>{slot.availableDate} | {slot.startTime} - {slot.endTime}</span>
                                                </div>
                                                <span className={`profile-slot-status ${slot.status.toLowerCase()}`}>
                                                    {slot.status}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {role === "ADMIN" && (
                        <div className="profile-glass-card">
                            <h4>Hospital System Directors Console</h4>
                            <p>You have full system access permissions to oversee patients, doctors, scheduling availability, bills, and medical files.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit details modal overlay */}
            {showEditModal && (
                <div className="profile-modal-backdrop" onClick={() => setShowEditModal(false)}>
                    <div className="profile-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="dir-modal-header">
                            <h3>Edit Profile Information</h3>
                            <button className="dir-modal-close-btn" onClick={() => setShowEditModal(false)}>&times;</button>
                        </div>
                        <div className="profile-modal-body">
                            <div className="profile-form-grid">
                                <div className="profile-form-group">
                                    <label>Full Name</label>
                                    <input 
                                        type="text" 
                                        className="profile-form-control" 
                                        value={editForm.name || ""} 
                                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    />
                                </div>
                                <div className="profile-form-group">
                                    <label>Phone Number (10 digits)</label>
                                    <input 
                                        type="text" 
                                        className="profile-form-control" 
                                        value={editForm.phone || ""} 
                                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                    />
                                </div>
                                <div className="profile-form-group">
                                    <label>Contact Email</label>
                                    <input 
                                        type="email" 
                                        className="profile-form-control" 
                                        value={editForm.email || ""} 
                                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                    />
                                </div>

                                {role === "PATIENT" && (
                                    <>
                                        <div className="profile-form-group">
                                            <label>DOB (Date of Birth)</label>
                                            <input 
                                                type="date" 
                                                className="profile-form-control" 
                                                value={editForm.dob || ""} 
                                                onChange={(e) => setEditForm({ ...editForm, dob: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Gender</label>
                                            <select 
                                                className="profile-form-control" 
                                                value={editExtras.gender || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, gender: e.target.value })}
                                            >
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Blood Group</label>
                                            <select 
                                                className="profile-form-control" 
                                                value={editExtras.bloodGroup || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, bloodGroup: e.target.value })}
                                            >
                                                <option value="A+">A+</option>
                                                <option value="A-">A-</option>
                                                <option value="B+">B+</option>
                                                <option value="B-">B-</option>
                                                <option value="O+">O+</option>
                                                <option value="O-">O-</option>
                                                <option value="AB+">AB+</option>
                                                <option value="AB-">AB-</option>
                                            </select>
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Height (cm)</label>
                                            <input 
                                                type="number" 
                                                className="profile-form-control" 
                                                value={editExtras.height || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, height: parseInt(e.target.value) })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Weight (kg)</label>
                                            <input 
                                                type="number" 
                                                className="profile-form-control" 
                                                value={editExtras.weight || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, weight: parseInt(e.target.value) })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Emergency Contact Name</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.emergencyContactName || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, emergencyContactName: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Emergency Contact Relation</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.emergencyContactRelation || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, emergencyContactRelation: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Emergency Contact Phone</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.emergencyContactPhone || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, emergencyContactPhone: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Insurance Provider</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.insuranceProvider || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, insuranceProvider: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Insurance Policy Number</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.insurancePolicyNumber || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, insurancePolicyNumber: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group full-width">
                                            <label>Address</label>
                                            <textarea 
                                                rows="2"
                                                className="profile-form-control" 
                                                value={editForm.address || ""} 
                                                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group full-width">
                                            <label>Allergies (comma separated)</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.allergies || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, allergies: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group full-width">
                                            <label>Medical History</label>
                                            <textarea 
                                                rows="2"
                                                className="profile-form-control" 
                                                value={editExtras.medicalHistory || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, medicalHistory: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group full-width">
                                            <label>Chronic Conditions</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.chronicDiseases || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, chronicDiseases: e.target.value })}
                                            />
                                        </div>
                                    </>
                                )}

                                {role === "DOCTOR" && (
                                    <>
                                        <div className="profile-form-group">
                                            <label>Specialization</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editForm.specialization || ""} 
                                                onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Consultation Fee ($)</label>
                                            <input 
                                                type="number" 
                                                className="profile-form-control" 
                                                value={editExtras.consultationFee || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, consultationFee: parseInt(e.target.value) })}
                                            />
                                        </div>
                                        <div className="profile-form-group">
                                            <label>Spoken Languages</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.languages || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, languages: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group full-width">
                                            <label>Board Certifications (comma separated)</label>
                                            <input 
                                                type="text" 
                                                className="profile-form-control" 
                                                value={editExtras.certificates || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, certificates: e.target.value })}
                                            />
                                        </div>
                                        <div className="profile-form-group full-width">
                                            <label>Biography Bio</label>
                                            <textarea 
                                                rows="3"
                                                className="profile-form-control" 
                                                value={editExtras.bio || ""} 
                                                onChange={(e) => setEditExtras({ ...editExtras, bio: e.target.value })}
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="dir-modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cancel Changes</button>
                            <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserProfile;
