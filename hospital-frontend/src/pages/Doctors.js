import React, { useEffect, useState } from "react";
import DoctorService from "../services/DoctorService";
import SkeletonLoader from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";
import { showToast } from "../components/Toast";
import { FaSearch, FaSort, FaSortUp, FaSortDown } from "react-icons/fa";

function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("id");
    const [sortDirection, setSortDirection] = useState("asc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        loadDoctors();
    }, []);

    const loadDoctors = () => {
        setLoading(true);
        DoctorService.getDoctors()
            .then((response) => {
                setDoctors(response.data);
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                showToast("Failed to load doctors", "danger");
                setLoading(false);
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
    const filteredDoctors = doctors.filter(d => 
        (d.name && d.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (d.specialization && d.specialization.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (d.phone && d.phone.includes(searchTerm))
    );

    // Sort
    const sortedDoctors = [...filteredDoctors].sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();
        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
    });

    // Pagination
    const totalPages = Math.ceil(sortedDoctors.length / itemsPerPage);
    const paginatedDoctors = sortedDoctors.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div style={{ background: "var(--card)", padding: "24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "15px" }}>
                <h2 style={{ fontSize: "1.75rem", fontWeight: "700", margin: 0 }}>Doctors Directory</h2>
                
                <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "var(--light)", border: "1px solid var(--border)", borderRadius: "8px", padding: "6px 12px", width: "100%", maxWidth: "300px" }}>
                    <FaSearch style={{ color: "var(--text-muted)" }} />
                    <input 
                        type="text" 
                        placeholder="Search doctors..." 
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        style={{ border: "none", background: "none", outline: "none", width: "100%", color: "var(--text)", fontSize: "0.9rem" }}
                    />
                </div>
            </div>

            {loading ? (
                <SkeletonLoader type="table" rows={5} />
            ) : paginatedDoctors.length === 0 ? (
                <EmptyState title="No doctors found" message="We couldn't find any doctor matching your filter criteria." />
            ) : (
                <>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle" style={{ color: "var(--text)" }}>
                            <thead style={{ background: "var(--light)", borderBottom: "2px solid var(--border)" }}>
                                <tr>
                                    <th onClick={() => handleSort("id")} style={{ cursor: "pointer", fontWeight: "600" }}>ID {getSortIcon("id")}</th>
                                    <th onClick={() => handleSort("name")} style={{ cursor: "pointer", fontWeight: "600" }}>Name {getSortIcon("name")}</th>
                                    <th onClick={() => handleSort("specialization")} style={{ cursor: "pointer", fontWeight: "600" }}>Specialization {getSortIcon("specialization")}</th>
                                    <th onClick={() => handleSort("phone")} style={{ cursor: "pointer", fontWeight: "600" }}>Phone {getSortIcon("phone")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedDoctors.map((doctor) => (
                                    <tr key={doctor.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                        <td style={{ fontWeight: "600" }}>#{doctor.id}</td>
                                        <td style={{ fontWeight: "500" }}>{doctor.name}</td>
                                        <td style={{ color: "var(--primary)", fontWeight: "500" }}>{doctor.specialization}</td>
                                        <td style={{ color: "var(--text-muted)" }}>{doctor.phone}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px", flexWrap: "wrap", gap: "10px" }}>
                            <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                                Showing page {currentPage} of {totalPages} ({filteredDoctors.length} total)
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

export default Doctors;