import React from "react";
import { FaUserInjured, FaUserMd, FaCalendarAlt } from "react-icons/fa";

function AppointmentCard({

    patientId,
    setPatientId,

    doctorId,
    setDoctorId,

    appointmentDate,
    setAppointmentDate,

    saveAppointment,
    doctors

}) {

    const role = localStorage.getItem("role");

    return (

        <div className="appointment-card">

            <h2>Book Appointment</h2>

            <div className="appointment-form">

                {role !== "PATIENT" && (
                    <div className="input-group">

                        <FaUserInjured className="input-icon"/>

                        <input

                            type="number"

                            placeholder="Patient ID"

                            value={patientId}

                            onChange={(e)=>

                                setPatientId(e.target.value)

                            }

                        />

                    </div>
                )}

                <div className="input-group">

                    <FaUserMd className="input-icon"/>

                    <select

                        value={doctorId}

                        onChange={(e)=>

                            setDoctorId(e.target.value)

                        }
                        className="doctor-select"
                        style={{
                            width: "100%",
                            padding: "10px 10px 10px 40px",
                            border: "1px solid #e2e8f0",
                            borderRadius: "8px",
                            background: "white",
                            outline: "none",
                            fontSize: "1rem"
                        }}

                    >
                        <option value="">Select Doctor</option>
                        {doctors && doctors.map(doc => (
                            <option key={doc.id} value={doc.id}>
                                {doc.name} ({doc.specialization})
                            </option>
                        ))}
                    </select>

                </div>

                <div className="input-group">

                    <FaCalendarAlt className="input-icon"/>

                    <input

                        type="datetime-local"

                        value={appointmentDate}

                        onChange={(e)=>

                            setAppointmentDate(e.target.value)

                        }

                    />

                </div>

                <button

                    className="book-btn"

                    onClick={saveAppointment}

                >

                    Book Appointment

                </button>

            </div>

        </div>

    );

}

export default AppointmentCard;