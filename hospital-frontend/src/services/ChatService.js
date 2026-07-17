import api from "./api";

import SockJS from "sockjs-client";

import { Client } from "@stomp/stompjs";

let stompClient = null;

const connect = (onMessageReceived) => {

    const socket =
        new SockJS(
            `${api.defaults.baseURL || "http://localhost:8080"}/ws`
        );

    stompClient =
        new Client({

            webSocketFactory: () => socket,

            reconnectDelay: 5000,

            onConnect: () => {

                console.log(
                    "Connected to WebSocket"
                );

                stompClient.subscribe(

                    "/topic/messages",

                    (message) => {

                        onMessageReceived(

                            JSON.parse(
                                message.body
                            )

                        );

                    }

                );

            }

        });

    stompClient.activate();

};

const disconnect = () => {

    if (stompClient) {

        stompClient.deactivate();

    }

};

const sendMessage = (message) => {

    if (

        stompClient &&
        stompClient.connected

    ) {

        stompClient.publish({

            destination:
                "/app/chat",

            body:
                JSON.stringify(
                    message
                )

        });

    }

};

const getHistory = (appointmentId) => {
    return api.get(`/chat/${appointmentId}`);
};

export default {

    connect,

    disconnect,

    sendMessage,

    getHistory

};