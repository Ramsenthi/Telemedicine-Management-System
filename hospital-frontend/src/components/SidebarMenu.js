import React from "react";

import {
    FaHome,
    FaUserInjured,
    FaUserMd,
    FaCalendarAlt,
    FaFileMedical,
    FaFileInvoiceDollar,
    FaComments,
    FaVideo,
    FaRobot,
    FaChartBar,
    FaCog,
    FaSignOutAlt,
    FaClipboardList,
    FaNotesMedical,
    FaStar,
    FaHeartbeat,
    FaAppleAlt,
    FaClock,
    FaUser
} from "react-icons/fa";

function MenuButton({
    icon,
    text,
    pageName,
    page,
    setPage,
    collapsed
}) {

    return (

        <button
            className={page === pageName ? "active" : ""}
            onClick={() => setPage(pageName)}
        >

            {icon}

            {!collapsed && <span>{text}</span>}

        </button>

    );

}

function SidebarMenu({

    role,

    page,

    setPage,

    collapsed,

    logout

}) {

    return (

        <>

            <MenuButton
                icon={<FaHome />}
                text="Dashboard"
                pageName="dashboard"
                page={page}
                setPage={setPage}
                collapsed={collapsed}
            />

            {/* ================= ADMIN ================= */}

            {
                role === "ADMIN" &&
                <>

                    <MenuButton
                        icon={<FaUser />}
                        text="My Profile"
                        pageName="profile"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaUserInjured />}
                        text="Patients"
                        pageName="patients"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaUserMd />}
                        text="Doctors"
                        pageName="doctors"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaUserMd />}
                        text="Doctor Directory"
                        pageName="doctordirectory"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaCalendarAlt />}
                        text="Appointments"
                        pageName="appointments"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaFileMedical />}
                        text="Medical Records"
                        pageName="records"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaClipboardList />}
                        text="Medical Files"
                        pageName="files"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaNotesMedical />}
                        text="Prescriptions"
                        pageName="prescriptions"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaFileInvoiceDollar />}
                        text="Bills"
                        pageName="bills"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaChartBar />}
                        text="Analytics"
                        pageName="analytics"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaCalendarAlt />}
                        text="Calendar"
                        pageName="calendar"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaStar />}
                        text="Feedback"
                        pageName="feedback"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaCog />}
                        text="Settings"
                        pageName="settings"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                </>
            }

            {/* ================= DOCTOR ================= */}

            {
                role === "DOCTOR" &&
                <>

                    <MenuButton
                        icon={<FaUser />}
                        text="My Profile"
                        pageName="profile"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaNotesMedical />}
                        text="Consultations"
                        pageName="consultations"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaFileMedical />}
                        text="Medical Records"
                        pageName="records"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaClipboardList />}
                        text="Medical Files"
                        pageName="files"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaNotesMedical />}
                        text="Prescriptions"
                        pageName="prescriptions"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaCalendarAlt />}
                        text="Calendar"
                        pageName="calendar"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaClock />}
                        text="Availability"
                        pageName="availability"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaStar />}
                        text="Feedback"
                        pageName="feedback"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                </>
            }

            {/* ================= PATIENT ================= */}

            {
                role === "PATIENT" &&
                <>

                    <MenuButton
                        icon={<FaUser />}
                        text="My Profile"
                        pageName="profile"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaCalendarAlt />}
                        text="Appointments"
                        pageName="appointments"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaUserMd />}
                        text="Doctor Directory"
                        pageName="doctordirectory"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaNotesMedical />}
                        text="My Consultations"
                        pageName="myconsultations"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaFileMedical />}
                        text="Medical Records"
                        pageName="records"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaClipboardList />}
                        text="Medical Files"
                        pageName="files"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaNotesMedical />}
                        text="Prescriptions"
                        pageName="prescriptions"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaFileInvoiceDollar />}
                        text="Bills"
                        pageName="bills"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaHeartbeat />}
                        text="Symptom Checker"
                        pageName="symptoms"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaAppleAlt />}
                        text="Diet Recommendation"
                        pageName="diet"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                    <MenuButton
                        icon={<FaStar />}
                        text="Feedback"
                        pageName="feedback"
                        page={page}
                        setPage={setPage}
                        collapsed={collapsed}
                    />

                </>
            }

            {/* ================= COMMON ================= */}

            <MenuButton
                icon={<FaComments />}
                text="Chat"
                pageName="chat"
                page={page}
                setPage={setPage}
                collapsed={collapsed}
            />

            <MenuButton
                icon={<FaVideo />}
                text="Video"
                pageName="video"
                page={page}
                setPage={setPage}
                collapsed={collapsed}
            />

            <MenuButton
                icon={<FaRobot />}
                text="AI Assistant"
                pageName="ai"
                page={page}
                setPage={setPage}
                collapsed={collapsed}
            />

            <button
                className="logout-btn"
                onClick={logout}
            >
                <FaSignOutAlt />

                {!collapsed && <span>Logout</span>}
            </button>

        </>

    );

}

export default SidebarMenu;