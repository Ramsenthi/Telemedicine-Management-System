import React,
{
    useEffect,
    useState
}
from "react";

import AppointmentService
from "../services/AppointmentService";

function MyConsultations() {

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

    console.log(
        "CONSULTATIONS =",
        response.data);

    setAppointments(
        response.data);

})
            .catch(error => {

                console.log(error);

            });
    };

    return (

        <div>

            <h2>
                My Consultations
            </h2>

            <table border="1">

                <thead>

                <tr>

                    <th>ID</th>

                    <th>Doctor</th>

                    <th>Meeting Link</th>

                    <th>Notes</th>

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
                            {
                                appointment.id
                            }
                        </td>

                        <td>
                            {
                                appointment
                                .doctor?.name
                            }
                        </td>

                        <td>

                            {
appointment.meetingLink ?

<a
 href={appointment.meetingLink}
 target="_blank"
 rel="noreferrer">

 Join Meeting

</a>

:

"No Meeting Link"

}

                        </td>

                        <td>
{
    appointment.notes
    || "No Notes"
}
</td>

                    </tr>

                    ))
                }

                </tbody>

            </table>

        </div>
    );
}

export default MyConsultations;