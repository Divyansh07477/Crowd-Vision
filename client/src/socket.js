// React Frontend ko Backend Socket.IO se connect karenge.


import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000";

let socket;

export const connectSocket = (token) => {
    if (socket) {
        socket.disconnect();
    }

    socket = io(SOCKET_URL, {
        auth: {
            token
        }
    });

    socket.on("connect", () => {
        console.log("Socket Connected:", socket.id);
    });

    socket.on("connect_error", (error) => {
        console.log("Socket Error:", error.message);
    });

    socket.on("disconnect", () => {
        console.log("Socket Disconnected");
    });

    return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
