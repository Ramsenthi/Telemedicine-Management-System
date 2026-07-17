import React, { useState } from "react";
import AIService from "../services/AIService";

function AIChat() {

    const [question, setQuestion] = useState("");

    const [messages, setMessages] = useState([]);

    const [loading, setLoading] = useState(false);

    const askAI = () => {

        if (question.trim() === "") {

            alert("Please enter a question.");

            return;

        }

        const userMessage = {

            sender: "user",

            text: question

        };

        setMessages(prev => [...prev, userMessage]);

        setLoading(true);

        AIService.askAI(question)
            .then(response => {
                const aiMessage = {
                    sender: "ai",
                    text: response.data.response
                };
                setMessages(prev => [...prev, aiMessage]);
                setQuestion("");
            })
            .catch(error => {
                console.error(error);
                alert(error.message || "AI Error");
            })
            .finally(() => {
                setLoading(false);
            });

    };

    return (

        <div
            style={{
                width: "900px",
                margin: "20px auto"
            }}
        >

            <h2
                style={{
                    textAlign: "center"
                }}
            >
                🤖 AI Medical Assistant
            </h2>

            <div
                style={{
                    border: "1px solid gray",
                    borderRadius: "10px",
                    height: "500px",
                    overflowY: "auto",
                    padding: "15px",
                    backgroundColor: "#f8f8f8"
                }}
            >

                {

                    messages.map((msg, index) => (

                        <div
                            key={index}
                            style={{
                                textAlign:
                                    msg.sender === "user"
                                        ? "right"
                                        : "left",
                                marginBottom: "15px"
                            }}
                        >

                            <span
                                style={{
                                    display: "inline-block",
                                    padding: "12px",
                                    borderRadius: "10px",
                                    backgroundColor:
                                        msg.sender === "user"
                                            ? "#4CAF50"
                                            : "#2196F3",
                                    color: "white",
                                    maxWidth: "70%"
                                }}
                            >

                                {msg.text}

                            </span>

                        </div>

                    ))

                }

                {

                    loading &&

                    <p>

                        🤖 AI is typing...

                    </p>

                }

            </div>

            <br />

            <textarea

                rows="4"

                style={{
                    width: "100%"
                }}

                placeholder="Ask your medical question..."

                value={question}

                onChange={(e) =>
                    setQuestion(e.target.value)
                }

            />

            <br /><br />

            <button

                onClick={askAI}

                style={{
                    width: "100%",
                    padding: "12px",
                    fontSize: "18px"
                }}

            >

                Send

            </button>

        </div>

    );

}

export default AIChat;