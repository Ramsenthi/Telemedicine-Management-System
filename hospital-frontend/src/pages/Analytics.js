import React,
{
    useEffect,
    useState
}
from "react";

import AnalyticsService
from "../services/AnalyticsService";

function Analytics() {

    const [data,
           setData]
           = useState({});

    useEffect(() => {

        AnalyticsService
            .getAnalytics()
            .then(response => {

                setData(
                    response.data);

            });

    }, []);

    return (

        <div>

            <h1>
                Hospital Analytics
            </h1>

            <div
                style={{
                    display:"flex",
                    gap:"20px",
                    flexWrap:"wrap"
                }}
            >

                <div style={{
                    border:"1px solid black",
                    padding:"20px"
                }}>
                    <h3>Patients</h3>
                    <h2>{data.totalPatients}</h2>
                </div>

                <div style={{
                    border:"1px solid black",
                    padding:"20px"
                }}>
                    <h3>Doctors</h3>
                    <h2>{data.totalDoctors}</h2>
                </div>

                <div style={{
                    border:"1px solid black",
                    padding:"20px"
                }}>
                    <h3>Appointments</h3>
                    <h2>{data.totalAppointments}</h2>
                </div>

                <div style={{
                    border:"1px solid black",
                    padding:"20px"
                }}>
                    <h3>Bills</h3>
                    <h2>{data.totalBills}</h2>
                </div>

                <div style={{
                    border:"1px solid black",
                    padding:"20px"
                }}>
                    <h3>Revenue</h3>
                    <h2>₹ {data.totalRevenue}</h2>
                </div>

            </div>

        </div>
    );
}

export default Analytics;