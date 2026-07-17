import React,
{
    useEffect,
    useState
}
from "react";

import ChatService
from "../services/ChatService";

function Chat() {

    const [appointmentId,
           setAppointmentId]
           = useState("");

    const [receiver,
           setReceiver]
           = useState("");

    const [message,
           setMessage]
           = useState("");

    const [messages,
           setMessages]
           = useState([]);

    const sender =
        localStorage.getItem(
            "username"
        );

    useEffect(() => {

        ChatService.connect(

            (newMessage) => {

                setMessages(

                    prev => [

                        ...prev,

                        newMessage

                    ]

                );

            }

        );

        return () => {

            ChatService.disconnect();

        };

    }, []);

    const loadHistory = () => {

        if (!appointmentId)
            return;

        ChatService
            .getHistory(
                appointmentId
            )
            .then(response => {

                setMessages(
                    response.data
                );

            })
            .catch(error => {

                console.log(error);

            });

    };

    const send = () => {

        if (

            appointmentId === "" ||

            receiver === "" ||

            message === ""

        ) {

            alert(
                "Fill all fields"
            );

            return;

        }

        ChatService.sendMessage({

            appointmentId,

            sender,

            receiver,

            message

        });

        setMessage("");

    };

    return (

        <div>

            <h2>

                Chat

            </h2>

            <input

                placeholder="Appointment ID"

                value={appointmentId}

                onChange={(e)=>

                    setAppointmentId(
                        e.target.value
                    )

                }

            />

            <button

                onClick={

                    loadHistory

                }

            >

                Load Chat

            </button>

            <br/><br/>

            <input

                placeholder="Receiver Username"

                value={receiver}

                onChange={(e)=>

                    setReceiver(
                        e.target.value
                    )

                }

            />

            <br/><br/>

            <div

                style={{

                    border:"1px solid gray",

                    height:"300px",

                    overflowY:"scroll",

                    padding:"10px",

                    marginBottom:"10px"

                }}

            >

                {

                    messages.map(

                        msg => (

                            <div

                                key={

                                    msg.id

                                }

                                style={{

                                    marginBottom:

                                    "10px"

                                }}

                            >

                                <b>

                                    {

                                        msg.sender

                                    }

                                </b>

                                {" : "}

                                {

                                    msg.message

                                }

                            </div>

                        )

                    )

                }

            </div>

            <input

                placeholder="Type Message"

                value={message}

                onChange={(e)=>

                    setMessage(

                        e.target.value

                    )

                }

                style={{

                    width:"300px"

                }}

            />

            <button

                onClick={

                    send

                }

            >

                Send

            </button>

        </div>

    );

}

export default Chat;