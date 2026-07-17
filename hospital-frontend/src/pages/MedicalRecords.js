import React, { useEffect, useState } from "react";
import MedicalRecordService from "../services/MedicalRecordService";
import SkeletonLoader from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";
import { showToast } from "../components/Toast";
import { FaSearch, FaSort, FaSortUp, FaSortDown } from "react-icons/fa";

function MedicalRecords() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [patientId, setPatientId] = useState("");
    const [doctorId, setDoctorId] = useState("");
    const [bloodGroup, setBloodGroup] = useState("");
    const [allergies, setAllergies] = useState("");
    const [diagnosis, setDiagnosis] = useState("");
    const [treatment, setTreatment] = useState("");
    const [remarks, setRemarks] = useState("");
    const [height, setHeight] = useState("");
    const [weight, setWeight] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("id");
    const [sortDirection, setSortDirection] = useState("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const role = localStorage.getItem("role");

    useEffect(() => {
        loadRecords();
        const storedDocId = localStorage.getItem("doctorId");
        if (storedDocId) {
            setDoctorId(storedDocId);
        }
    }, []);

    const loadRecords = () => {
        setLoading(true);
        MedicalRecordService.getRecords()
            .then(response => {
                setRecords(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(error);
                showToast("Failed to load medical records", "danger");
                setLoading(false);
            });
    };

    const saveRecord = (e) => {
        e.preventDefault();
        const record = {
            bloodGroup,
            allergies,
            diagnosis,
            treatment,
            remarks,
            height,
            weight
        };

        MedicalRecordService.createRecord(patientId, doctorId, record)
            .then(() => {
                showToast("Record Saved Successfully", "success");
                // Reset form fields
                setPatientId("");
                setBloodGroup("");
                setAllergies("");
                setDiagnosis("");
                setTreatment("");
                setRemarks("");
                setHeight("");
                setWeight("");
                loadRecords();
            })
            .catch(error => {
                console.error(error);
                showToast("Save Failed", "danger");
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
    const filteredRecords = records.filter(r => {
        const patientName = r.patient?.name || "";
        const search = searchTerm.toLowerCase();
        return patientName.toLowerCase().includes(search) || 
               (r.diagnosis && r.diagnosis.toLowerCase().includes(search)) ||
               (r.bloodGroup && r.bloodGroup.toLowerCase().includes(search));
    });

    // Sort
    const sortedRecords = [...filteredRecords].sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        
        if (sortField === "patient") {
            valA = a.patient?.name || "";
            valB = b.patient?.name || "";
        }

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
    });

    // Pagination
    const totalPages = Math.ceil(sortedRecords.length / itemsPerPage);
    const paginatedRecords = sortedRecords.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div style={{ background: "var(--card)", padding: "24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "24px" }}>Medical Records</h2>

            {/* Only Doctor Can Add Records */}
            {role === "DOCTOR" && (
                <form onSubmit={saveRecord} className="mb-5 p-4" style={{ background: "var(--light)", borderRadius: "12px", border: "1px solid var(--border)" }}>
                    <h5 className="mb-3" style={{ fontWeight: "600" }}>Add New Medical Record</h5>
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
                        <div className="col-md-3">
                            <label className="form-label" style={{ fontWeight: "500" }}>Blood Group</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Blood Group (e.g. O+)"
                                value={bloodGroup}
                                onChange={(e) => setBloodGroup(e.target.value)}
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label" style={{ fontWeight: "500" }}>Allergies</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Allergies"
                                value={allergies}
                                onChange={(e) => setAllergies(e.target.value)}
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label" style={{ fontWeight: "500" }}>Diagnosis</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Diagnosis"
                                value={diagnosis}
                                onChange={(e) => setDiagnosis(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label" style={{ fontWeight: "500" }}>Treatment Plan</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Treatment Plan"
                                value={treatment}
                                onChange={(e) => setTreatment(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label" style={{ fontWeight: "500" }}>Remarks</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Remarks"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label" style={{ fontWeight: "500" }}>Height (cm)</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Height"
                                value={height}
                                onChange={(e) => setHeight(e.target.value)}
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label" style={{ fontWeight: "500" }}>Weight (kg)</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Weight"
                                value={weight}
                                onChange={(e) => setWeight(e.target.value)}
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-12 mt-4 text-end">
                            <button type="submit" className="btn btn-primary" style={{ borderRadius: "8px", fontWeight: "600", padding: "10px 24px" }}>
                                Save Record
                            </button>
                        </div>
                    </div>
                </form>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
                <h4 style={{ margin: 0, fontWeight: "700" }}>Records Table</h4>
                
                <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "var(--light)", border: "1px solid var(--border)", borderRadius: "8px", padding: "6px 12px", width: "100%", maxWidth: "300px" }}>
                    <FaSearch style={{ color: "var(--text-muted)" }} />
                    <input 
                        type="text" 
                        placeholder="Search diagnosis or patient..." 
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        style={{ border: "none", background: "none", outline: "none", width: "100%", color: "var(--text)", fontSize: "0.9rem" }}
                    />
                </div>
            </div>

            {loading ? (
                <SkeletonLoader type="table" rows={5} />
            ) : paginatedRecords.length === 0 ? (
                <EmptyState title="No records found" message="We couldn't find any medical records matching your search." />
            ) : (
                <>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle" style={{ color: "var(--text)" }}>
                            <thead style={{ background: "var(--light)", borderBottom: "2px solid var(--border)" }}>
                                <tr>
                                    <th onClick={() => handleSort("id")} style={{ cursor: "pointer", fontWeight: "600" }}>ID {getSortIcon("id")}</th>
                                    <th onClick={() => handleSort("patient")} style={{ cursor: "pointer", fontWeight: "600" }}>Patient {getSortIcon("patient")}</th>
                                    <th onClick={() => handleSort("bloodGroup")} style={{ cursor: "pointer", fontWeight: "600" }}>Blood Group {getSortIcon("bloodGroup")}</th>
                                    <th style={{ fontWeight: "600" }}>Allergies</th>
                                    <th onClick={() => handleSort("diagnosis")} style={{ cursor: "pointer", fontWeight: "600" }}>Diagnosis {getSortIcon("diagnosis")}</th>
                                    <th style={{ fontWeight: "600" }}>Treatment</th>
                                    <th style={{ fontWeight: "600" }}>Remarks</th>
                                    <th style={{ fontWeight: "600" }}>Height</th>
                                    <th style={{ fontWeight: "600" }}>Weight</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedRecords.map((record) => (
                                    <tr key={record.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                        <td style={{ fontWeight: "600" }}>#{record.id}</td>
                                        <td style={{ fontWeight: "500" }}>{record.patient?.name || `Patient #${record.patient?.id}`}</td>
                                        <td><span className="badge bg-info text-dark" style={{ borderRadius: "10px" }}>{record.bloodGroup}</span></td>
                                        <td style={{ color: record.allergies ? "var(--danger)" : "var(--text-muted)" }}>{record.allergies || "None"}</td>
                                        <td style={{ fontWeight: "500" }}>{record.diagnosis}</td>
                                        <td>{record.treatment}</td>
                                        <td style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>{record.remarks}</td>
                                        <td>{record.height ? `${record.height} cm` : "-"}</td>
                                        <td>{record.weight ? `${record.weight} kg` : "-"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px", flexWrap: "wrap", gap: "10px" }}>
                            <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                                Showing page {currentPage} of {totalPages} ({filteredRecords.length} total)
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

export default MedicalRecords;