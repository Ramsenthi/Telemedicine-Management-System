import React, { useState } from "react";
import AIService from "../services/AIService";
import { showToast } from "../components/Toast";

function SymptomChecker() {

    const [symptoms, setSymptoms] = useState("");
    const [response, setResponse] = useState("");
    const [loading, setLoading] = useState(false);

    const checkSymptoms = () => {

        if (symptoms.trim() === "") {
            showToast("Please enter symptoms", "warning");
            return;
        }

        setLoading(true);

        AIService.checkSymptoms(symptoms)
            .then(res => {
                setResponse(res.data.response);
            })
            .catch(error => {
                console.error(error);
                showToast(error.message || "AI Request Failed", "danger");
            })
            .finally(() => {
                setLoading(false);
            });

    };

    return (

        <div>

            <h2>

                🩺 AI Symptom Checker

            </h2>

            <textarea

                rows="8"

                cols="70"

                placeholder="Example:
Fever
Headache
Cough
Body Pain"

                value={symptoms}

                onChange={(e)=>

                    setSymptoms(

                        e.target.value

                    )

                }

            />

            <br/><br/>

            <button

                onClick={checkSymptoms}

            >

                Check Symptoms

            </button>

            <br/><br/>

            {

                loading &&

                <h3>

                    AI is analyzing...

                </h3>

            }

            {

                response &&

                <div
                    style={{
                        border:"1px solid #0d6efd",
                        padding:"20px",
                        borderRadius:"10px",
                        background:"#f8fbff",
                        whiteSpace:"pre-wrap"
                    }}
                >

                    <h3>

                        AI Response

                    </h3>

                    {response}

                </div>

            }

        </div>

    );

}

export default SymptomChecker;