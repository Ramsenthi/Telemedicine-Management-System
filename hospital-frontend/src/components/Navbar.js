import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    FaBell,
    FaMoon,
    FaSun,
    FaSearch,
    FaUserCircle,
    FaCog,
    FaSignOutAlt,
    FaUser
} from "react-icons/fa";
import api from "../services/api";
import "../styles/Navbar.css";

function Navbar({ role, setPage }) {
    const [time, setTime] = useState(new Date());
    const [darkMode, setDarkMode] = useState(
        localStorage.getItem("theme") === "dark"
    );
    const [notifications, setNotifications] = useState([]);
    const [showNotifDropdown, setShowNotifDropdown] = useState(false);
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);

    const notifRef = useRef(null);
    const profileRef = useRef(null);

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Dark Mode initialization
    useEffect(() => {
        if (darkMode) {
            document.body.classList.add("dark-theme");
        } else {
            document.body.classList.remove("dark-theme");
        }
    }, [darkMode]);

    // Fetch Notifications
    const loadNotifications = () => {
        if (!role) return;
        api.get("/notifications/" + role.toLowerCase())
            .then(response => {
                setNotifications(response.data);
            })
            .catch(error => {
                console.error("Failed to load notifications", error);
            });
    };

    useEffect(() => {
        loadNotifications();
        const notifTimer = setInterval(loadNotifications, 10000);
        return () => clearInterval(notifTimer);
    }, [role]);

    // Handle clicks outside of dropdowns to close them
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notifRef.current && !notifRef.current.contains(event.target)) {
                setShowNotifDropdown(false);
            }
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setShowProfileDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleTheme = () => {
        const newTheme = !darkMode;
        setDarkMode(newTheme);
        localStorage.setItem("theme", newTheme ? "dark" : "light");
    };

    const handleMarkAsRead = (id) => {
        api.put(`/notifications/read/${id}`)
            .then(() => {
                setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
                loadNotifications();
            })
            .catch(error => {
                console.error("Failed to mark notification as read", error);
            });
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.reload();
    };

    const unreadCount = notifications.filter(n => !n.read).length;
    const username = localStorage.getItem("username") || "User";

    return (
        <div className="navbar">
            {/* Left */}
            <div className="navbar-left">
                <h2>🏥 Telemedicine Portal</h2>
            </div>

            {/* Center Search */}
            <div className="search-box">
                <FaSearch className="search-icon" />
                <input
                    type="text"
                    placeholder="Search consultations, diagnostics..."
                />
            </div>

            {/* Right Controls */}
            <div className="navbar-right">
                <div className="clock">
                    <span className="clock-date">{time.toLocaleDateString()}</span>
                    <span className="clock-time">{time.toLocaleTimeString()}</span>
                </div>

                {/* Notifications Bell */}
                <div className="dropdown-wrapper" ref={notifRef}>
                    <button 
                        className={`icon-btn ${showNotifDropdown ? "active" : ""}`} 
                        onClick={() => { setShowNotifDropdown(!showNotifDropdown); setShowProfileDropdown(false); }}
                        title="Notifications"
                    >
                        <FaBell />
                        {unreadCount > 0 && <span className="badge-dot" />}
                    </button>

                    <AnimatePresence>
                        {showNotifDropdown && (
                            <motion.div 
                                className="notif-dropdown"
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 15 }}
                                transition={{ duration: 0.2 }}
                            >
                                <div className="dropdown-header">
                                    <strong>Notifications</strong>
                                    {unreadCount > 0 && <span className="badge-pill">{unreadCount} New</span>}
                                </div>
                                <div className="dropdown-body">
                                    {notifications.length === 0 ? (
                                        <p className="empty-notif">No new announcements</p>
                                    ) : (
                                        notifications.map(n => (
                                            <div 
                                                key={n.id} 
                                                onClick={() => handleMarkAsRead(n.id)}
                                                className={`notif-item ${!n.read ? "unread" : ""}`}
                                            >
                                                <div className="notif-item-title">{n.title}</div>
                                                <div className="notif-item-message">{n.message}</div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Theme Toggle */}
                <button className="icon-btn" onClick={toggleTheme} title="Toggle Theme">
                    {darkMode ? <FaSun /> : <FaMoon />}
                </button>

                {/* Profile Widget */}
                <div className="dropdown-wrapper" ref={profileRef}>
                    <div 
                        className={`profile ${showProfileDropdown ? "active" : ""}`} 
                        onClick={() => { setShowProfileDropdown(!showProfileDropdown); setShowNotifDropdown(false); }}
                    >
                        <FaUserCircle size={36} className="profile-avatar" />
                        <div className="profile-info">
                            <strong>{username}</strong>
                            <span>{role}</span>
                        </div>
                    </div>

                    <AnimatePresence>
                        {showProfileDropdown && (
                            <motion.div 
                                className="profile-dropdown"
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 15 }}
                                transition={{ duration: 0.2 }}
                            >
                                <div className="dropdown-profile-header">
                                    <FaUserCircle size={44} className="profile-avatar-large" />
                                    <div className="profile-header-info">
                                        <strong>{username}</strong>
                                        <span>{role}</span>
                                    </div>
                                </div>
                                <hr className="dropdown-divider" />
                                <button className="dropdown-item" onClick={() => { setPage("profile"); setShowProfileDropdown(false); }}>
                                    <FaUser className="dropdown-item-icon" /> My Profile
                                </button>
                                <button className="dropdown-item" onClick={() => setShowProfileDropdown(false)}>
                                    <FaCog className="dropdown-item-icon" /> Settings
                                </button>
                                <hr className="dropdown-divider" />
                                <button className="dropdown-item logout-action" onClick={handleLogout}>
                                    <FaSignOutAlt className="dropdown-item-icon" /> Logout
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

export default Navbar;