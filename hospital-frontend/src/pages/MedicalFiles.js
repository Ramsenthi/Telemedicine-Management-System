import React, { useEffect, useState } from "react";
import MedicalFileService from "../services/MedicalFileService";
import SkeletonLoader from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";
import { showToast } from "../components/Toast";
import { FaSearch, FaSort, FaSortUp, FaSortDown, FaCloudUploadAlt, FaDownload, FaBrain, FaFileAlt } from "react-icons/fa";

function MedicalFiles() {
    const role = localStorage.getItem("role");
    const doctorId = localStorage.getItem("doctorId");

    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [patientId, setPatientId] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [aiSummary, setAiSummary] = useState("");
    const [showSummaryModal, setShowSummaryModal] = useState(false);
    const [summaryFileName, setSummaryFileName] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("id");
    const [sortDirection, setSortDirection] = useState("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        loadFiles();
    }, []);

    const loadFiles = () => {
        setLoading(true);
        MedicalFileService.getFiles()
            .then(response => {
                setFiles(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(error);
                showToast("Failed to load medical files", "danger");
                setLoading(false);
            });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) {
            setSelectedFile(null);
            return;
        }

        const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
        if (!allowedTypes.includes(file.type)) {
            showToast("Invalid file type. Only PDF, JPG, JPEG, and PNG formats are allowed.", "danger");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        const maxSizeBytes = 20 * 1024 * 1024;
        if (file.size > maxSizeBytes) {
            showToast("File size exceeds the 20MB limit.", "danger");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        setSelectedFile(file);
    };

    const upload = (e) => {
        e.preventDefault();
        if (!selectedFile) {
            showToast("Please select a file to upload", "warning");
            return;
        }

        showToast("Uploading file...", "info");
        MedicalFileService.uploadFile(patientId, doctorId, selectedFile)
            .then(() => {
                showToast("File Uploaded Successfully", "success");
                setPatientId("");
                setSelectedFile(null);
                // Clear file input manually
                const fileInput = document.getElementById("medicalFileInput");
                if (fileInput) fileInput.value = "";
                loadFiles();
            })
            .catch(error => {
                console.error(error);
                showToast("Upload Failed", "danger");
            });
    };

    const download = (id, name) => {
        MedicalFileService.downloadFile(id)
            .then(response => {
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement("a");
                link.href = url;
                link.download = name;
                link.click();
                showToast("Download started", "success");
            })
            .catch(err => {
                console.error(err);
                showToast("Download failed", "danger");
            });
    };

    const summarizeReport = (file) => {
        showToast("Generating AI Summary...", "info");
        MedicalFileService.summarizeReport(file.id)
            .then(response => {
                setSummaryFileName(file.fileName);
                setAiSummary(response.data);
                setShowSummaryModal(true);
            })
            .catch(error => {
                console.error(error);
                showToast("AI Summary Failed", "danger");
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
    const filteredFiles = files.filter(f => {
        const patientName = f.patient?.name || "";
        const doctorName = f.doctor?.name || "";
        const search = searchTerm.toLowerCase();
        return (f.fileName && f.fileName.toLowerCase().includes(search)) || 
               patientName.toLowerCase().includes(search) || 
               doctorName.toLowerCase().includes(search);
    });

    // Sort
    const sortedFiles = [...filteredFiles].sort((a, b) => {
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
    const totalPages = Math.ceil(sortedFiles.length / itemsPerPage);
    const paginatedFiles = sortedFiles.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div style={{ background: "var(--card)", padding: "24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "24px" }}>Medical Files Directory</h2>

            {/* Doctor Upload Form */}
            {role === "DOCTOR" && (
                <form onSubmit={upload} className="mb-5 p-4" style={{ background: "var(--light)", borderRadius: "12px", border: "1px solid var(--border)" }}>
                    <h5 className="mb-3" style={{ fontWeight: "600" }}><FaCloudUploadAlt /> Upload New Medical Report</h5>
                    <div className="row g-3 align-items-end">
                        <div className="col-md-4">
                            <label className="form-label" style={{ fontWeight: "500" }}>Patient ID</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Enter Patient ID"
                                value={patientId}
                                onChange={(e) => setPatientId(e.target.value)}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-5">
                            <label className="form-label" style={{ fontWeight: "500" }}>Select PDF / Image File</label>
                            <input
                                type="file"
                                id="medicalFileInput"
                                className="form-control"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                                required
                                style={{ background: "var(--input-bg)", color: "var(--text)", borderColor: "var(--border)" }}
                            />
                        </div>
                        <div className="col-md-3">
                            <button type="submit" className="btn btn-primary w-100" style={{ borderRadius: "8px", fontWeight: "600", padding: "10px" }}>
                                Upload Report
                            </button>
                        </div>
                    </div>
                </form>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
                <h4 style={{ margin: 0, fontWeight: "700" }}>Reports List</h4>
                
                <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "var(--light)", border: "1px solid var(--border)", borderRadius: "8px", padding: "6px 12px", width: "100%", maxWidth: "300px" }}>
                    <FaSearch style={{ color: "var(--text-muted)" }} />
                    <input 
                        type="text" 
                        placeholder="Search files or patients..." 
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        style={{ border: "none", background: "none", outline: "none", width: "100%", color: "var(--text)", fontSize: "0.9rem" }}
                    />
                </div>
            </div>

            {loading ? (
                <SkeletonLoader type="table" rows={5} />
            ) : paginatedFiles.length === 0 ? (
                <EmptyState title="No files uploaded" message="We couldn't find any medical documents matching your search." />
            ) : (
                <>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle" style={{ color: "var(--text)" }}>
                            <thead style={{ background: "var(--light)", borderBottom: "2px solid var(--border)" }}>
                                <tr>
                                    <th onClick={() => handleSort("id")} style={{ cursor: "pointer", fontWeight: "600" }}>ID {getSortIcon("id")}</th>
                                    <th onClick={() => handleSort("patient")} style={{ cursor: "pointer", fontWeight: "600" }}>Patient {getSortIcon("patient")}</th>
                                    <th onClick={() => handleSort("doctor")} style={{ cursor: "pointer", fontWeight: "600" }}>Doctor {getSortIcon("doctor")}</th>
                                    <th onClick={() => handleSort("fileName")} style={{ cursor: "pointer", fontWeight: "600" }}>File Name {getSortIcon("fileName")}</th>
                                    <th onClick={() => handleSort("fileType")} style={{ cursor: "pointer", fontWeight: "600" }}>Type {getSortIcon("fileType")}</th>
                                    <th style={{ fontWeight: "600" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedFiles.map((file) => (
                                    <tr key={file.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                        <td style={{ fontWeight: "600" }}>#{file.id}</td>
                                        <td style={{ fontWeight: "500" }}>{file.patient?.name || `Patient #${file.patient?.id}`}</td>
                                        <td>{file.doctor?.name || `Doctor #${file.doctor?.id}`}</td>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <FaFileAlt style={{ color: "var(--primary)" }} />
                                                <span>{file.fileName}</span>
                                            </div>
                                        </td>
                                        <td><span className="badge bg-secondary" style={{ borderRadius: "8px" }}>{file.fileType}</span></td>
                                        <td>
                                            <div style={{ display: "flex", gap: "8px" }}>
                                                <button 
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => download(file.id, file.fileName)}
                                                    title="Download Report"
                                                    style={{ borderRadius: "6px", display: "flex", alignItems: "center", gap: "5px" }}
                                                >
                                                    <FaDownload size={12} /> Download
                                                </button>
                                                <button 
                                                    className="btn btn-sm btn-outline-info"
                                                    onClick={() => summarizeReport(file)}
                                                    title="Summarize with AI"
                                                    style={{ borderRadius: "6px", display: "flex", alignItems: "center", gap: "5px" }}
                                                >
                                                    <FaBrain size={12} /> AI Summary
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
                                Showing page {currentPage} of {totalPages} ({filteredFiles.length} total)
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

            {/* AI Summary Modal */}
            {showSummaryModal && (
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
                            <span>🧠 AI Medical Summary</span>
                            <button 
                                onClick={() => setShowSummaryModal(false)}
                                style={{ background: "none", border: "none", color: "var(--text)", fontSize: "1.25rem", cursor: "pointer" }}
                            >
                                &times;
                            </button>
                        </div>
                        <div style={{ padding: "20px", fontSize: "1rem", lineHeight: 1.6, maxHeight: "350px", overflowY: "auto" }}>
                            <div className="mb-3" style={{ fontWeight: "600", fontSize: "0.9rem", color: "var(--text-muted)" }}>
                                File: {summaryFileName}
                            </div>
                            <div style={{ whiteSpace: "pre-line", padding: "15px", background: "var(--light)", borderRadius: "8px", border: "1px solid var(--border)" }}>
                                {aiSummary}
                            </div>
                        </div>
                        <div style={{
                            padding: "15px 20px", background: "var(--light)", borderTop: "1px solid var(--border)",
                            display: "flex", justifyContent: "flex-end"
                        }}>
                            <button 
                                onClick={() => setShowSummaryModal(false)}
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

export default MedicalFiles;