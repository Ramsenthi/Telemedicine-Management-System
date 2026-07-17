import React,
{
    useEffect,
    useState
}
from "react";

import AppointmentService
from "../services/AppointmentService";

function Consultations() {

    const [appointments,
           setAppointments]
           = useState([]);

    useEffect(() => {

        loadAppointments();

    }, []);

    const loadAppointments = () => {

        AppointmentService
            .getAppointments()
            .then(response => {

                setAppointments(
                    response.data);

            });
    };

    const handleNotesChange = (id, newNotes) => {
        setAppointments(prev =>
            prev.map(app =>
                app.id === id ? { ...app, notes: newNotes } : app
            )
        );
    };

    const saveNotes = (
            id,
            notes) => {

        AppointmentService
            .updateNotes(
                id,
                notes)
            .then(() => {

                alert(
                    "Notes Saved");

                loadAppointments();

            })
            .catch(error => {

                console.log(error);

                alert(
                    "Failed");
            });
    };

    return (

        <div>

            <h2>
                Consultations
            </h2>

            <table border="1">

                <thead>

                <tr>

                    <th>ID</th>

                    <th>Patient</th>

                    <th>Doctor</th>

                    <th>Meeting Link</th>

                    <th>Notes</th>

                    <th>Action</th>

                </tr>

                </thead>

                <tbody>

                {
                    appointments.map(
                        appointment => (

                    <tr
                        key={
                            appointment.id
                        }>

                        <td>
                            {appointment.id}
                        </td>

                        <td>
                            {
                                appointment
                                .patient?.name
                            }
                        </td>

                        <td>
                            {
                                appointment
                                .doctor?.name
                            }
                        </td>

                        <td>

                            <a
                                href={
                                  appointment.meetingLink
                                }
                                target="_blank"
                                rel="noreferrer"
                            >

                                Join Meeting

                            </a>

                        </td>

                        <td>

                            <textarea

                                value={
                                    appointment.notes || ""
                                }

                                onChange={(e) =>

                                    handleNotesChange(
                                        appointment.id,
                                        e.target.value
                                    )

                                }

                            />

                        </td>

                        <td>

                            <button

                                onClick={() =>
                                    saveNotes(
                                        appointment.id,
                                        appointment.notes
                                    )
                                }

                            >

                                Save

                            </button>

                        </td>

                    </tr>

                    ))
                }

                </tbody>

            </table>

        </div>
    );
}

export default Consultations;