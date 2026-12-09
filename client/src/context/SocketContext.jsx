
import { createContext, useContext, useEffect, useState } from "react";
import { connectSocket, disconnectSocket } from "../socket";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!user || !token) {
            disconnectSocket();
            setSocket(null);
            setConnected(false);
            return;
        }

        const newSocket = connectSocket(token);

        setSocket(newSocket);

        const handleConnect = () => setConnected(true);
        const handleDisconnect = () => setConnected(false);

        newSocket.on("connect", handleConnect);
        newSocket.on("disconnect", handleDisconnect);

        setConnected(newSocket.connected);

        return () => {
            newSocket.off("connect", handleConnect);
            newSocket.off("disconnect", handleDisconnect);
            disconnectSocket();
            setSocket(null);
            setConnected(false);
        };

    }, [user]);

    return (
        <SocketContext.Provider value={{ socket, connected }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => useContext(SocketContext);
