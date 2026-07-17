import React,
{
    useState
}
from "react";

import VideoMeetingService
from "../services/VideoMeetingService";

function VideoConsultation() {

    const [appointmentId,
           setAppointmentId]
           = useState("");

    const [roomName,
           setRoomName]
           = useState("");

    const role =
        localStorage.getItem(
            "role");

    const createMeeting = () => {

        VideoMeetingService
            .createMeeting(
                appointmentId)
            .then(response => {

                setRoomName(
                    response.data.roomName);

                alert(
                    "Meeting Created");

            })
            .catch(error => {

                console.log(error);

                alert(
                    "Unable to Create Meeting");

            });

    };

    const getMeeting = () => {

        VideoMeetingService
            .getMeeting(
                appointmentId)
            .then(response => {

                setRoomName(
                    response.data.roomName);

            })
            .catch(error => {

                console.log(error);

                alert(
                    "Meeting Not Found");

            });

    };

    const joinMeeting = () => {

        window.open(

            "https://meet.jit.si/"
            + roomName,

            "_blank"

        );

    };

    return (

        <div>

            <h2>
                Video Consultation
            </h2>

            <input

                type="number"

                placeholder="Appointment ID"

                value={appointmentId}

                onChange={(e)=>

                    setAppointmentId(

                        e.target.value)

                }

            />

            <br/><br/>

            {

                role === "DOCTOR"

                &&

                <button

                    onClick={

                        createMeeting

                    }

                >

                    Create Meeting

                </button>

            }

            {

                role === "PATIENT"

                &&

                <button

                    onClick={

                        getMeeting

                    }

                >

                    Find Meeting

                </button>

            }

            <br/><br/>

            {

                roomName

                &&

                <>

                    <h3>

                        Room :

                        {

                            roomName

                        }

                    </h3>

                    <button

                        onClick={

                            joinMeeting

                        }

                    >

                        Join Video Call

                    </button>

                </>

            }

        </div>

    );

}

export default VideoConsultation;