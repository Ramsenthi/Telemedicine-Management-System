import React, { useEffect, useState } from "react";
import FeedbackService from "../services/FeedbackService";
import DoctorService from "../services/DoctorService";
import SkeletonLoader from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";
import ConfirmationModal from "../components/ConfirmationModal";
import { showToast } from "../components/Toast";
import { FaSearch, FaSort, FaSortUp, FaSortDown, FaCommentAlt, FaTrash } from "react-icons/fa";

function Feedback() {
    const role = localStorage.getItem("role");
    const patientId = localStorage.getItem("patientId");
    const doctorId = localStorage.getItem("doctorId");

    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [selectedDoctorId, setSelectedDoctorId] = useState("");
    const [average, setAverage] = useState(0);
    const [doctors, setDoctors] = useState([]);
    const [deleteId, setDeleteId] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("id");
    const [sortDirection, setSortDirection] = useState("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        loadData();
        DoctorService.getDoctors()
            .then(response => {
                setDoctors(response.data);
            })
            .catch(err => {
                console.error("Failed to load doctors", err);
            });
    }, []);

    const loadData = () => {
        setLoading(true);
        if (role === "ADMIN") {
            loadAllFeedback();
        } else if (role === "DOCTOR") {
            loadDoctorFeedback();
        } else if (role === "PATIENT") {
            loadPatientFeedback();
        }
    };

    const loadAllFeedback = () => {
        FeedbackService.getAllFeedback()
            .then(response => {
                setFeedbacks(response.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                showToast("Failed to load feedback", "danger");
                setLoading(false);
            });
    };

    const loadDoctorFeedback = () => {
        FeedbackService.getDoctorFeedback(doctorId)
            .then(response => {
                setFeedbacks(response.data);
                if (response.data.length > 0) {
                    const sum = response.data.reduce((acc, f) => acc + f.rating, 0);
                    setAverage(sum / response.data.length);
                } else {
                    setAverage(0);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                showToast("Failed to load doctor feedback", "danger");
                setLoading(false);
            });
    };

    const loadPatientFeedback = () => {
        FeedbackService.getPatientFeedback(patientId)
            .then(response => {
                setFeedbacks(response.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                showToast("Failed to load your feedback", "danger");
                setLoading(false);
            });
    };

    const saveFeedback = (e) => {
        e.preventDefault();
        if (!selectedDoctorId) {
            showToast("Please select a doctor", "warning");
            return;
        }
        if (!comment.trim()) {
            showToast("Please write a comment", "warning");
            return;
        }

        const feedback = {
            rating: parseInt(rating),
            comment
        };

        FeedbackService.saveFeedback(patientId, selectedDoctorId, feedback)
            .then(() => {
                showToast("Feedback submitted successfully", "success");
                setComment("");
                setSelectedDoctorId("");
                setRating(5);
                loadPatientFeedback();
            })
            .catch(error => {
                console.error(error);
                showToast("Failed to submit feedback", "danger");
            });
    };

    const handleDeleteClick = (id) => {
        setDeleteId(id);
    };

    const executeDelete = () => {
        if (!deleteId) return;
        FeedbackService.deleteFeedback(deleteId)
            .then(() => {
                showToast("Feedback deleted successfully", "success");
                setDeleteId(null);
                loadAllFeedback();
            })
            .catch(error => {
                console.error(error);
                showToast("Failed to delete feedback", "danger");
                setDeleteId(null);
            });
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

    const filteredFeedbacks = feedbacks.filter(f => {
        const patientName = f.patient?.name || "";
        const doctorName = f.doctor?.name || "";
        const search = searchTerm.toLowerCase();
        return patientName.toLowerCase().includes(search) || 
               doctorName.toLowerCase().includes(search) ||
               (f.comment && f.comment.toLowerCase().includes(search));
    });

    const sortedFeedbacks = [...filteredFeedbacks].sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        
        if (sortField === "patient") {
            valA = a.patient?.name || "";
            valB = b.patient?.name || "";
        } else if (sortField === "doctor") {
            valA = a.doctor?.name || "";
            valB = b.doctor?.name || "";
        }

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
    });

    const totalPages = Math.ceil(sortedFeedbacks.length / itemsPerPage);
    const paginatedFeedbacks = sortedFeedbacks.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div style={{ background: "var(--card)", padding: "24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "24px" }}>Patient Reviews & Feedback</h2>

            {role === "PATIENT" && (
                <form onSubmit={saveFeedback} className="mb-5 p-4" style={{ background: "var(--light)", borderRadius: "12px", border: "1px solid var(--border)" }}>
                    <h5 className="mb-3" style={{ fontWeight: "600" }}><FaCommentAlt /> Share Your Consultation Experience</h5>
                    <div className="row g-3">
                        <div className="col-md-8">
                            <label className="form-label" style={{ fontWeight: "500" }}>Select Doctor</label>
                            <select
                                className="form-select"
                                value={selectedDoctorId}
                                onChange={(e) => setSelectedDoctorId(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            >
                                <option value="">Choose your practitioner...</option>
                                {doctors.map(doc => (
                                    <option key={doc.id} value={doc.id}>
                                        {doc.name} ({doc.specialization})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label" style={{ fontWeight: "500" }}>Rating</label>
                            <select
                                className="form-select"
                                value={rating}
                                onChange={(e) => setRating(e.target.value)}
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            >
                                <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                                <option value="4">⭐⭐⭐⭐ (4/5)</option>
                                <option value="3">⭐⭐⭐ (3/5)</option>
                                <option value="2">⭐⭐ (2/5)</option>
                                <option value="1">⭐ (1/5)</option>
                            </select>
                        </div>
                        <div className="col-12">
                            <label className="form-label" style={{ fontWeight: "500" }}>Comments</label>
                            <textarea
                                className="form-control"
                                rows="3"
                                placeholder="Describe your telemedicine service experience..."
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-12 mt-4 text-end">
                            <button type="submit" className="btn btn-primary" style={{ borderRadius: "8px", fontWeight: "600", padding: "10px 24px" }}>
                                Submit Review
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {role === "DOCTOR" && (
                <div className="alert alert-info mb-4 d-flex align-items-center justify-content-between" style={{ borderRadius: "12px" }}>
                    <h5 className="m-0" style={{ fontWeight: "600" }}>
                        ⭐ Average Practitioner Rating: {average.toFixed(2)} / 5.00
                    </h5>
                    <span style={{ fontSize: "0.85rem", opacity: 0.8 }}>Based on {feedbacks.length} reviews</span>
                </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
                <h4 style={{ margin: 0, fontWeight: "700" }}>Reviews List</h4>
                
                <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "var(--light)", border: "1px solid var(--border)", borderRadius: "8px", padding: "6px 12px", width: "100%", maxWidth: "300px" }}>
                    <FaSearch style={{ color: "var(--text-muted)" }} />
                    <input 
                        type="text" 
                        placeholder="Search review comment or doctor..." 
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        style={{ border: "none", background: "none", outline: "none", width: "100%", color: "var(--text)", fontSize: "0.9rem" }}
                    />
                </div>
            </div>

            {loading ? (
                <SkeletonLoader type="table" rows={5} />
            ) : paginatedFeedbacks.length === 0 ? (
                <EmptyState title="No feedback received" message="We couldn't find any reviews matching your search criteria." />
            ) : (
                <>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle" style={{ color: "var(--text)" }}>
                            <thead style={{ background: "var(--light)", borderBottom: "2px solid var(--border)" }}>
                                <tr>
                                    <th onClick={() => handleSort("id")} style={{ cursor: "pointer", fontWeight: "600" }}>ID {getSortIcon("id")}</th>
                                    <th onClick={() => handleSort("patient")} style={{ cursor: "pointer", fontWeight: "600" }}>Patient {getSortIcon("patient")}</th>
                                    <th onClick={() => handleSort("doctor")} style={{ cursor: "pointer", fontWeight: "600" }}>Doctor {getSortIcon("doctor")}</th>
                                    <th onClick={() => handleSort("rating")} style={{ cursor: "pointer", fontWeight: "600" }}>Rating {getSortIcon("rating")}</th>
                                    <th style={{ fontWeight: "600" }}>Comment</th>
                                    {role === "ADMIN" && <th style={{ fontWeight: "600" }}>Action</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedFeedbacks.map((f) => (
                                    <tr key={f.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                        <td style={{ fontWeight: "600" }}>#{f.id}</td>
                                        <td style={{ fontWeight: "500" }}>{f.patient?.name || `Patient #${f.patient?.id}`}</td>
                                        <td>{f.doctor?.name || `Doctor #${f.doctor?.id}`}</td>
                                        <td style={{ color: "var(--warning)", fontWeight: "600" }}>
                                            {Array.from({ length: f.rating }).map((_, i) => "⭐")}
                                            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginLeft: "4px" }}>({f.rating}/5)</span>
                                        </td>
                                        <td style={{ fontStyle: "italic", color: "var(--text-muted)" }}>"{f.comment}"</td>
                                        {role === "ADMIN" && (
                                            <td>
                                                <button 
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => handleDeleteClick(f.id)}
                                                    title="Delete Review"
                                                    style={{ borderRadius: "6px", display: "flex", alignItems: "center", padding: "6px" }}
                                                >
                                                    <FaTrash size={12} />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px", flexWrap: "wrap", gap: "10px" }}>
                            <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                                Showing page {currentPage} of {totalPages} ({filteredFeedbacks.length} total)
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

            <ConfirmationModal
                show={deleteId !== null}
                title="Delete Feedback Review"
                message="Are you sure you want to permanently delete this patient review?"
                onConfirm={executeDelete}
                onCancel={() => setDeleteId(null)}
            />
        </div>
    );
}

export default Feedback;