import React,
{
    useEffect,
    useState
}
from "react";

import FullCalendar
from "@fullcalendar/react";

import dayGridPlugin
from "@fullcalendar/daygrid";

import interactionPlugin
from "@fullcalendar/interaction";

import AppointmentService
from "../services/AppointmentService";

function AppointmentCalendar() {

    const [events,
           setEvents]
           = useState([]);

    useEffect(() => {

        loadAppointments();

    }, []);

    const loadAppointments = () => {

        AppointmentService
            .getAppointments()
            .then(response => {

                const calendarEvents =
                    response.data.map(
                        appointment => ({

                            id:
                                appointment.id,

                            title:

                                (appointment.patient?.name || "Patient")

                                +

                                " → Dr. "

                                +

                                (appointment.doctor?.name || "Doctor"),

                            start:

                                new Date(
                                    appointment.appointmentDate
                                ).toISOString(),

                            extendedProps: {

                                patient:
                                    appointment.patient?.name,

                                doctor:
                                    appointment.doctor?.name,

                                notes:
                                    appointment.notes,

                                meetingLink:
                                    appointment.meetingLink

                            }

                        })
                    );

                setEvents(
                    calendarEvents
                );

            })
            .catch(error => {

                console.log(error);

                alert(
                    "Failed to load appointments"
                );

            });

    };

    const showAppointment = (info) => {

        const event =
            info.event;

        alert(

            "Appointment Details\n\n"

            +

            "Patient : "

            +

            event.extendedProps.patient

            +

            "\n\nDoctor : "

            +

            event.extendedProps.doctor

            +

            "\n\nMeeting Link : "

            +

            (event.extendedProps.meetingLink || "-")

            +

            "\n\nNotes : "

            +

            (event.extendedProps.notes || "-")

        );

    };

    return (

        <div>

            <h2>

                📅 Appointment Calendar

            </h2>

            <br/>

            <FullCalendar

                plugins={[

                    dayGridPlugin,

                    interactionPlugin

                ]}

                initialView="dayGridMonth"

                events={events}

                eventClick={showAppointment}

                height="700px"

                headerToolbar={{

                    left:
                        "prev,next today",

                    center:
                        "title",

                    right:
                        "dayGridMonth"

                }}

            />

        </div>

    );

}

export default AppointmentCalendar;