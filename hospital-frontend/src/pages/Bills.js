import React, { useEffect, useState } from "react";
import BillService from "../services/BillService";
import PaymentService from "../services/PaymentService";
import StatCard from "../components/StatCard";
import SkeletonLoader from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";
import ConfirmationModal from "../components/ConfirmationModal";
import { showToast } from "../components/Toast";
import { FaSearch, FaSort, FaSortUp, FaSortDown, FaFileInvoiceDollar, FaCheckCircle, FaClock, FaCreditCard } from "react-icons/fa";

function Bills() {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmPayBill, setConfirmPayBill] = useState(null);
    const [confirmAmount, setConfirmAmount] = useState(0);

    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("id");
    const [sortDirection, setSortDirection] = useState("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const role = localStorage.getItem("role");

    useEffect(() => {
        loadBills();
    }, []);

    const loadBills = () => {
        setLoading(true);
        BillService.getBills()
            .then(response => {
                setBills(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error(error);
                showToast("Failed to load bills", "danger");
                setLoading(false);
            });
    };

    const payBill = () => {
        if (!confirmPayBill) return;
        showToast("Processing payment...", "info");
        PaymentService.payBill(confirmPayBill)
            .then(response => {
                showToast(response.data.message || "Payment Successful", "success");
                setConfirmPayBill(null);
                loadBills();
            })
            .catch(error => {
                console.error(error);
                showToast("Payment Failed", "danger");
                setConfirmPayBill(null);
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

    const totalRevenue = bills
        .filter(bill => bill.paymentStatus === "PAID")
        .reduce((sum, bill) => sum + bill.amount, 0);

    const paidBills = bills.filter(bill => bill.paymentStatus === "PAID").length;
    const pendingBills = bills.filter(bill => bill.paymentStatus === "PENDING").length;

    // Filter
    const filteredBills = bills.filter(b => {
        const patientName = b.patient?.name || "";
        const search = searchTerm.toLowerCase();
        return patientName.toLowerCase().includes(search) || 
               b.paymentStatus.toLowerCase().includes(search);
    });

    // Sort
    const sortedBills = [...filteredBills].sort((a, b) => {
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
    const totalPages = Math.ceil(sortedBills.length / itemsPerPage);
    const paginatedBills = sortedBills.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div style={{ background: "var(--card)", padding: "24px", borderRadius: "var(--radius)", boxShadow: "var(--shadow)", border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "700", marginBottom: "24px" }}>Billing & Invoice Dashboard</h2>

            {/* Dashboard Stat Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px", marginBottom: "30px" }}>
                {role !== "PATIENT" && (
                    <StatCard
                        title="Total Revenue"
                        value={totalRevenue}
                        subtitle="Earned revenue"
                        icon={<FaFileInvoiceDollar />}
                        color="linear-gradient(135deg, #10b981, #059669)"
                    />
                )}
                <StatCard
                    title="Paid Invoices"
                    value={paidBills}
                    subtitle="Cleared bills"
                    icon={<FaCheckCircle />}
                    color="linear-gradient(135deg, #0ea5e9, #0284c7)"
                />
                <StatCard
                    title="Pending Invoices"
                    value={pendingBills}
                    subtitle="Awaiting payment"
                    icon={<FaClock />}
                    color="linear-gradient(135deg, #f59e0b, #d97706)"
                />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
                <h4 style={{ margin: 0, fontWeight: "700" }}>Invoices History</h4>
                
                <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "var(--light)", border: "1px solid var(--border)", borderRadius: "8px", padding: "6px 12px", width: "100%", maxWidth: "300px" }}>
                    <FaSearch style={{ color: "var(--text-muted)" }} />
                    <input 
                        type="text" 
                        placeholder="Search invoice status or patient..." 
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        style={{ border: "none", background: "none", outline: "none", width: "100%", color: "var(--text)", fontSize: "0.9rem" }}
                    />
                </div>
            </div>

            {loading ? (
                <SkeletonLoader type="table" rows={5} />
            ) : paginatedBills.length === 0 ? (
                <EmptyState title="No invoices found" message="We couldn't find any invoices matching your search." />
            ) : (
                <>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle" style={{ color: "var(--text)" }}>
                            <thead style={{ background: "var(--light)", borderBottom: "2px solid var(--border)" }}>
                                <tr>
                                    <th onClick={() => handleSort("id")} style={{ cursor: "pointer", fontWeight: "600" }}>ID {getSortIcon("id")}</th>
                                    <th onClick={() => handleSort("patient")} style={{ cursor: "pointer", fontWeight: "600" }}>Patient {getSortIcon("patient")}</th>
                                    <th onClick={() => handleSort("amount")} style={{ cursor: "pointer", fontWeight: "600" }}>Amount {getSortIcon("amount")}</th>
                                    <th onClick={() => handleSort("paymentStatus")} style={{ cursor: "pointer", fontWeight: "600" }}>Status {getSortIcon("paymentStatus")}</th>
                                    <th style={{ fontWeight: "600" }}>Transaction ID</th>
                                    <th style={{ fontWeight: "600" }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedBills.map((bill) => {
                                    const isPaid = bill.paymentStatus === "PAID";
                                    return (
                                        <tr key={bill.id} style={{ borderBottom: "1px solid var(--border)" }}>
                                            <td style={{ fontWeight: "600" }}>#{bill.id}</td>
                                            <td style={{ fontWeight: "500" }}>{bill.patient?.name || `Patient #${bill.patient?.id}`}</td>
                                            <td style={{ fontWeight: "600" }}>₹ {bill.amount}</td>
                                            <td>
                                                <span className={`badge ${isPaid ? "bg-success text-white" : "bg-warning text-dark"}`} style={{ borderRadius: "20px", padding: "6px 12px", fontSize: "0.75rem", fontWeight: "600" }}>
                                                    {bill.paymentStatus}
                                                </span>
                                            </td>
                                            <td style={{ fontFamily: "monospace", color: "var(--text-muted)", fontSize: "0.9rem" }}>{bill.transactionId || "-"}</td>
                                            <td>
                                                {role === "PATIENT" ? (
                                                    !isPaid ? (
                                                        <button 
                                                            className="btn btn-sm btn-primary"
                                                            onClick={() => { setConfirmPayBill(bill.id); setConfirmAmount(bill.amount); }}
                                                            style={{ borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px", fontWeight: "600" }}
                                                        >
                                                            <FaCreditCard size={12} /> Pay Now
                                                        </button>
                                                    ) : (
                                                        <button className="btn btn-sm btn-outline-success" disabled style={{ borderRadius: "6px" }}>
                                                            Paid
                                                        </button>
                                                    )
                                                ) : (
                                                    "-"
                                                )}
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
                                Showing page {currentPage} of {totalPages} ({filteredBills.length} total)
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
                show={confirmPayBill !== null}
                title="Pay Invoice"
                message={`Are you sure you want to process payment for Invoice #${confirmPayBill} in the amount of ₹ ${confirmAmount}?`}
                onConfirm={payBill}
                onCancel={() => setConfirmPayBill(null)}
            />
        </div>
    );
}

export default Bills;