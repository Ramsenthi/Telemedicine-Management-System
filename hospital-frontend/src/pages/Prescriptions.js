import React, { useEffect, useState } from "react";
import AIService from "../services/AIService";
import PrescriptionService from "../services/PrescriptionService";
import SkeletonLoader from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";
import { showToast } from "../components/Toast";
import { FaSearch, FaSort, FaSortUp, FaSortDown, FaBrain, FaFilePdf, FaNotesMedical, FaPills } from "react-icons/fa";

function Prescriptions() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [patientId, setPatientId] = useState("");
    const [doctorId, setDoctorId] = useState("");
    const [medicine, setMedicine] = useState("");
    const [dosage, setDosage] = useState("");
    const [instructions, setInstructions] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("id");
    const [sortDirection, setSortDirection] = useState("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [aiExplanation, setAiExplanation] = useState("");
    const [showAiModal, setShowAiModal] = useState(false);
    const [explainMedName, setExplainMedName] = useState("");
    const [aiLoading, setAiLoading] = useState(false);

    const role = localStorage.getItem("role");

    useEffect(() => {
        loadPrescriptions();
        const storedDocId = localStorage.getItem("doctorId");
        if (storedDocId) {
            setDoctorId(storedDocId);
        }
    }, []);

    const loadPrescriptions = () => {
        setLoading(true);
        PrescriptionService.getPrescriptions()
            .then(response => {
                setPrescriptions(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(error);
                showToast("Failed to load prescriptions", "danger");
                setLoading(false);
            });
    };

    const savePrescription = (e) => {
        e.preventDefault();
        const prescription = {
            medicine,
            dosage,
            instructions
        };

        PrescriptionService.createPrescription(patientId, doctorId, prescription)
            .then(() => {
                showToast("Prescription Saved Successfully", "success");
                setMedicine("");
                setDosage("");
                setInstructions("");
                setPatientId("");
                loadPrescriptions();
            })
            .catch(error => {
                console.error(error);
                showToast("Save Failed", "danger");
            });
    };

    const downloadPdf = (id) => {
        showToast("Generating Prescription PDF...", "info");
        PrescriptionService.downloadPdf(id)
            .then(response => {
                const file = new Blob([response.data], { type: "application/pdf" });
                const fileURL = window.URL.createObjectURL(file);
                window.open(fileURL, "_blank");
                showToast("PDF opened in new tab", "success");
            })
            .catch(error => {
                console.error(error);
                showToast("PDF Download Failed", "danger");
            });
    };

    const explainWithAI = (prescription) => {
        const text = "Medicine: " + prescription.medicine + "\nDosage: " + prescription.dosage + "\nInstructions: " + prescription.instructions;
        showToast("Consulting AI...", "info");
        setAiLoading(true);
        AIService.explainPrescription(text)
            .then(response => {
                setExplainMedName(prescription.medicine);
                setAiExplanation(response.data.response);
                setShowAiModal(true);
            })
            .catch(error => {
                console.error(error);
                showToast(error.message || "AI Explanation Failed", "danger");
            })
            .finally(() => {
                setAiLoading(false);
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

    // Filter
    const filteredPrescriptions = prescriptions.filter(p => {
        const patientName = p.patient?.name || "";
        const doctorName = p.doctor?.name || "";
        const search = searchTerm.toLowerCase();
        return (p.medicine && p.medicine.toLowerCase().includes(search)) || 
               patientName.toLowerCase().includes(search) || 
               doctorName.toLowerCase().includes(search);
    });

    // Sort
    const sortedPrescriptions = [...filteredPrescriptions].sort((a, b) => {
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

    // Pagination
    const totalPages = Math.ceil(sortedPrescriptions.length / itemsPerPage);
    const paginatedPrescriptions = sortedPrescriptions.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div style={{ background: "var(--card)", padding: "24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "24px" }}>Prescriptions Directory</h2>

            {/* Doctor Form */}
            {role === "DOCTOR" && (
                <form onSubmit={savePrescription} className="mb-5 p-4" style={{ background: "var(--light)", borderRadius: "12px", border: "1px solid var(--border)" }}>
                    <h5 className="mb-3" style={{ fontWeight: "600" }}><FaNotesMedical /> Write New Prescription</h5>
                    <div className="row g-3">
                        <div className="col-md-3">
                            <label className="form-label" style={{ fontWeight: "500" }}>Patient ID</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Patient ID"
                                value={patientId}
                                onChange={(e) => setPatientId(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label" style={{ fontWeight: "500" }}>Doctor ID</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Doctor ID"
                                value={doctorId}
                                onChange={(e) => setDoctorId(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label" style={{ fontWeight: "500" }}>Medicine Name</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Medicine Name (e.g. Paracetamol 500mg)"
                                value={medicine}
                                onChange={(e) => setMedicine(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label" style={{ fontWeight: "500" }}>Dosage Frequency</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Dosage (e.g. Once daily / 1-0-1)"
                                value={dosage}
                                onChange={(e) => setDosage(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label" style={{ fontWeight: "500" }}>Usage Instructions</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Instructions (e.g. After meals)"
                                value={instructions}
                                onChange={(e) => setInstructions(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-12 mt-4 text-end">
                            <button type="submit" className="btn btn-primary" style={{ borderRadius: "8px", fontWeight: "600", padding: "10px 24px" }}>
                                Save Prescription
                            </button>
                        </div>
                    </div>
                </form>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
                <h4 style={{ margin: 0, fontWeight: "700" }}>Prescriptions Table</h4>
                
                <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "var(--light)", border: "1px solid var(--border)", borderRadius: "8px", padding: "6px 12px", width: "100%", maxWidth: "300px" }}>
                    <FaSearch style={{ color: "var(--text-muted)" }} />
                    <input 
                        type="text" 
                        placeholder="Search medicine or patient..." 
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        style={{ border: "none", background: "none", outline: "none", width: "100%", color: "var(--text)", fontSize: "0.9rem" }}
                    />
                </div>
            </div>

            {loading ? (
                <SkeletonLoader type="table" rows={5} />
            ) : paginatedPrescriptions.length === 0 ? (
                <EmptyState title="No prescriptions written" message="We couldn't find any prescriptions matching your search criteria." />
            ) : (
                <>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle" style={{ color: "var(--text)" }}>
                            <thead style={{ background: "var(--light)", borderBottom: "2px solid var(--border)" }}>
                                <tr>
                                    <th onClick={() => handleSort("id")} style={{ cursor: "pointer", fontWeight: "600" }}>ID {getSortIcon("id")}</th>
                                    <th onClick={() => handleSort("patient")} style={{ cursor: "pointer", fontWeight: "600" }}>Patient {getSortIcon("patient")}</th>
                                    <th onClick={() => handleSort("doctor")} style={{ cursor: "pointer", fontWeight: "600" }}>Doctor {getSortIcon("doctor")}</th>
                                    <th onClick={() => handleSort("medicine")} style={{ cursor: "pointer", fontWeight: "600" }}>Medicine {getSortIcon("medicine")}</th>
                                    <th style={{ fontWeight: "600" }}>Dosage</th>
                                    <th style={{ fontWeight: "600" }}>Instructions</th>
                                    <th style={{ fontWeight: "600" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedPrescriptions.map((p) => (
                                    <tr key={p.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                        <td style={{ fontWeight: "600" }}>#{p.id}</td>
                                        <td style={{ fontWeight: "500" }}>{p.patient?.name || `Patient #${p.patient?.id}`}</td>
                                        <td>{p.doctor?.name || `Doctor #${p.doctor?.id}`}</td>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <FaPills style={{ color: "var(--primary)" }} />
                                                <span style={{ fontWeight: "500" }}>{p.medicine}</span>
                                            </div>
                                        </td>
                                        <td>{p.dosage}</td>
                                        <td style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>{p.instructions}</td>
                                        <td>
                                            <div style={{ display: "flex", gap: "6px" }}>
                                                <button 
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => downloadPdf(p.id)}
                                                    title="Download PDF"
                                                    style={{ borderRadius: "6px", display: "flex", alignItems: "center", gap: "4px" }}
                                                >
                                                    <FaFilePdf size={12} /> PDF
                                                </button>
                                                <button 
                                                    className="btn btn-sm btn-outline-info"
                                                    onClick={() => explainWithAI(p)}
                                                    disabled={aiLoading}
                                                    title="Explain with AI"
                                                    style={{ borderRadius: "6px", display: "flex", alignItems: "center", gap: "4px" }}
                                                >
                                                    <FaBrain size={12} /> {aiLoading ? "Consulting..." : "AI Explain"}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px", flexWrap: "wrap", gap: "10px" }}>
                            <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                                Showing page {currentPage} of {totalPages} ({filteredPrescriptions.length} total)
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

            {/* AI Explanation Modal */}
            {showAiModal && (
                <div style={{
                    position: "fixed",
                    top: 0, left: 0, width: "100%", height: "100%",
                    backgroundColor: "rgba(15, 23, 42, 0.6)",
                    backdropFilter: "blur(4px)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    zIndex: 9999, padding: "20px"
                }}>
                    <div style={{
                        background: "var(--card)", color: "var(--text)", borderRadius: "var(--radius)",
                        maxWidth: "600px", width: "100%", boxShadow: "var(--shadow)", border: "1px solid var(--border)",
                        overflow: "hidden", animation: "scaleUp 0.2s ease"
                    }}>
                        <div style={{
                            padding: "20px", borderBottom: "1px solid var(--border)",
                            fontWeight: "700", fontSize: "1.2rem", display: "flex",
                            alignItems: "center", justifyContent: "space-between"
                        }}>
                            <span>🧠 AI Consultation Explanation</span>
                            <button 
                                onClick={() => setShowAiModal(false)}
                                style={{ background: "none", border: "none", color: "var(--text)", fontSize: "1.25rem", cursor: "pointer" }}
                            >
                                &times;
                            </button>
                        </div>
                        <div style={{ padding: "20px", fontSize: "1rem", lineHeight: 1.6, maxHeight: "350px", overflowY: "auto" }}>
                            <div className="mb-3" style={{ fontWeight: "600", fontSize: "0.9rem", color: "var(--text-muted)" }}>
                                Medicine: {explainMedName}
                            </div>
                            <div style={{ whiteSpace: "pre-line", padding: "15px", background: "var(--light)", borderRadius: "8px", border: "1px solid var(--border)" }}>
                                {aiExplanation}
                            </div>
                        </div>
                        <div style={{
                            padding: "15px 20px", background: "var(--light)", borderTop: "1px solid var(--border)",
                            display: "flex", justifyContent: "flex-end"
                        }}>
                            <button 
                                onClick={() => setShowAiModal(false)}
                                className="btn btn-secondary"
                                style={{ borderRadius: "8px", fontWeight: "600", padding: "8px 16px" }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Prescriptions;