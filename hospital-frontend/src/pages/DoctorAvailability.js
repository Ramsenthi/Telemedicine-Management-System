import React,
{
    useEffect,
    useState
}
from "react";

import AvailabilityService
from "../services/AvailabilityService";

function DoctorAvailability() {

    const doctorId =
        localStorage.getItem("doctorId");

    const [availableDate,
           setAvailableDate]
           = useState("");

    const [startTime,
           setStartTime]
           = useState("");

    const [endTime,
           setEndTime]
           = useState("");

    const [availability,
           setAvailability]
           = useState([]);

    useEffect(() => {

        loadAvailability();

    }, []);

    const loadAvailability = () => {

        AvailabilityService

            .getDoctorAvailability(
                doctorId
            )

            .then(response => {

                setAvailability(
                    response.data
                );

            })

            .catch(error => {

                console.log(error);

                alert(
                    "Failed to load availability"
                );

            });

    };

    const saveAvailability = () => {

        const availabilityData = {

            availableDate,

            startTime,

            endTime

        };

        AvailabilityService

            .addAvailability(

                doctorId,

                availabilityData

            )

            .then(() => {

                alert(
                    "Availability Saved"
                );

                setAvailableDate("");

                setStartTime("");

                setEndTime("");

                loadAvailability();

            })

            .catch(error => {

                console.log(error);

                alert(
                    "Save Failed"
                );

            });

    };

    const deleteAvailability = (

        id

    ) => {

        if (

            !window.confirm(

                "Delete this availability?"

            )

        ) {

            return;

        }

        AvailabilityService

            .deleteAvailability(

                id

            )

            .then(() => {

                alert(

                    "Deleted Successfully"

                );

                loadAvailability();

            })

            .catch(error => {

                console.log(error);

                alert(

                    "Delete Failed"

                );

            });

    };

    return (

        <div>

            <h2>

                Doctor Availability

            </h2>

            <br/>

            <input

                type="date"

                value={availableDate}

                onChange={(e)=>

                    setAvailableDate(

                        e.target.value

                    )

                }

            />

            <br/><br/>

            <input

                type="time"

                value={startTime}

                onChange={(e)=>

                    setStartTime(

                        e.target.value

                    )

                }

            />

            <br/><br/>

            <input

                type="time"

                value={endTime}

                onChange={(e)=>

                    setEndTime(

                        e.target.value

                    )

                }

            />

            <br/><br/>

            <button

                onClick={

                    saveAvailability

                }

            >

                Save Availability

            </button>

            <hr/>

            <table border="1">

                <thead>

                <tr>

                    <th>ID</th>

                    <th>Date</th>

                    <th>Start Time</th>

                    <th>End Time</th>

                    <th>Status</th>

                    <th>Action</th>

                </tr>

                </thead>

                <tbody>

                {

                    availability.map(

                        slot => (

                        <tr

                            key={slot.id}

                        >

                            <td>

                                {slot.id}

                            </td>

                            <td>

                                {

                                    slot.availableDate

                                }

                            </td>

                            <td>

                                {

                                    slot.startTime

                                }

                            </td>

                            <td>

                                {

                                    slot.endTime

                                }

                            </td>

                            <td>

                                {

                                    slot.status

                                }

                            </td>

                            <td>

                                <button

                                    onClick={()=>

                                        deleteAvailability(

                                            slot.id

                                        )

                                    }

                                >

                                    Delete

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

export default DoctorAvailability;