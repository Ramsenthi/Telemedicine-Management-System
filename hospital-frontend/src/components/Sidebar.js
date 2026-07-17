import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaBars, FaHospital } from "react-icons/fa";

import SidebarMenu from "./SidebarMenu";
import "../styles/Sidebar.css";

function Sidebar({
    role,
    page,
    setPage,
    logout
}) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <motion.aside
            className={collapsed ? "sidebar collapsed" : "sidebar"}
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
            {/* ================= Header ================= */}
            <div className="sidebar-header">
                <button
                    className="toggle-btn"
                    onClick={() => setCollapsed(!collapsed)}
                >
                    <FaBars />
                </button>
                {!collapsed && (
                    <div className="logo">
                        <FaHospital className="hospital-icon" />
                        <div>
                            <h3>TMS Portal</h3>
                            <p>{role}</p>
                        </div>
                    </div>
                )}
            </div>

            {/* ================= Menu ================= */}
            <div className="sidebar-menu">
                <SidebarMenu
                    role={role}
                    page={page}
                    setPage={setPage}
                    collapsed={collapsed}
                    logout={logout}
                />
            </div>
        </motion.aside>
    );
}

export default Sidebar;