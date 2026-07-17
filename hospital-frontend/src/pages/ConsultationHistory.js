import React,
{
    useEffect,
    useState
}
from "react";

import HistoryService
from "../services/HistoryService";

function ConsultationHistory() {

    const [history,
           setHistory]
           = useState([]);

    useEffect(() => {

        loadHistory();

    }, []);

    const loadHistory = () => {

        HistoryService
            .getHistory()
            .then(response => {

                setHistory(
                    response.data);

            })
            .catch(error => {

                console.log(error);

                alert(
                    "Failed to load history");
            });
    };

    return (

        <div>

            <h2>
                Consultation History
            </h2>

            <table border="1">

                <thead>

                <tr>

                    <th>ID</th>
                    <th>Date</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Meeting Link</th>
                    <th>Notes</th>
                    <th>Feedback</th>
                    <th>Status</th>

                </tr>

                </thead>

                <tbody>

                {
                    history.map(
                        item => (

                    <tr key={item.id}>

                        <td>{item.id}</td>

                        <td>
                            {
                             item.consultationDate
                            }
                        </td>

                        <td>
                            {
                             item.patient?.name
                            }
                        </td>

                        <td>
                            {
                             item.doctor?.name
                            }
                        </td>

                        <td>

                            <a
                             href={
                               item.meetingLink
                             }
                             target="_blank"
                             rel="noreferrer">

                             Join

                            </a>

                        </td>

                        <td>
                            {
                             item.doctorNotes
                            }
                        </td>

                        <td>
                            {
                             item.patientFeedback
                            }
                        </td>

                        <td>
                            {
                             item.status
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

export default ConsultationHistory;