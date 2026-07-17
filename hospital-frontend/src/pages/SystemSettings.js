import React,
{
    useEffect,
    useState
}
from "react";

import SystemSettingsService
from "../services/SystemSettingsService";

function SystemSettings() {

    const role =
        localStorage.getItem("role");

    const [settings,
        setSettings] =
        useState([]);

    const [hospitalName,
        setHospitalName] =
        useState("");

    const [email,
        setEmail] =
        useState("");

    const [phone,
        setPhone] =
        useState("");

    const [address,
        setAddress] =
        useState("");

    const [consultationFee,
        setConsultationFee] =
        useState("");

    const [currency,
        setCurrency] =
        useState("");

    const [logoUrl,
        setLogoUrl] =
        useState("");

    useEffect(() => {

        loadSettings();

    }, []);

    const loadSettings = () => {

        SystemSettingsService

            .getSettings()

            .then(response => {

                setSettings(

                    response.data

                );

            })

            .catch(error => {

                console.log(error);

            });

    };

    const save = () => {

        const setting = {

            hospitalName,

            email,

            phone,

            address,

            consultationFee,

            currency,

            logoUrl

        };

        SystemSettingsService

            .saveSettings(setting)

            .then(() => {

                alert(
                    "Settings Saved Successfully");

                loadSettings();

            })

            .catch(error => {

                console.log(error);

            });

    };

    return (

        <div>

            <h2>

                System Settings

            </h2>

            {

                role === "ADMIN"

                &&

                <>

                    <input
                        placeholder="Hospital Name"
                        value={hospitalName}
                        onChange={(e)=>
                            setHospitalName(
                                e.target.value)}
                    />

                    <br/><br/>

                    <input
                        placeholder="Email"
                        value={email}
                        onChange={(e)=>
                            setEmail(
                                e.target.value)}
                    />

                    <br/><br/>

                    <input
                        placeholder="Phone"
                        value={phone}
                        onChange={(e)=>
                            setPhone(
                                e.target.value)}
                    />

                    <br/><br/>

                    <input
                        placeholder="Address"
                        value={address}
                        onChange={(e)=>
                            setAddress(
                                e.target.value)}
                    />

                    <br/><br/>

                    <input
                        placeholder="Consultation Fee"
                        value={consultationFee}
                        onChange={(e)=>
                            setConsultationFee(
                                e.target.value)}
                    />

                    <br/><br/>

                    <input
                        placeholder="Currency"
                        value={currency}
                        onChange={(e)=>
                            setCurrency(
                                e.target.value)}
                    />

                    <br/><br/>

                    <input
                        placeholder="Logo URL"
                        value={logoUrl}
                        onChange={(e)=>
                            setLogoUrl(
                                e.target.value)}
                    />

                    <br/><br/>

                    <button
                        onClick={save}
                    >

                        Save Settings

                    </button>

                    <hr/>

                </>

            }

            <table border="1">

                <thead>

                <tr>

                    <th>ID</th>

                    <th>Hospital</th>

                    <th>Email</th>

                    <th>Phone</th>

                    <th>Fee</th>

                    <th>Currency</th>

                </tr>

                </thead>

                <tbody>

                {

                    settings.map(item => (

                        <tr key={item.id}>

                            <td>{item.id}</td>

                            <td>{item.hospitalName}</td>

                            <td>{item.email}</td>

                            <td>{item.phone}</td>

                            <td>{item.consultationFee}</td>

                            <td>{item.currency}</td>

                        </tr>

                    ))

                }

                </tbody>

            </table>

        </div>

    );

}

export default SystemSettings;