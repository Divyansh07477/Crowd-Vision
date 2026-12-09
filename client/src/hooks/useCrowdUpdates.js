
import { useEffect, useState } from "react";
import { getSocket } from "../socket";

const useCrowdUpdates = () => {

    const [crowdData, setCrowdData] = useState(null);

    useEffect(() => {

        const socket = getSocket();

        if (!socket) {
            console.log("Socket is not connected");
            return;
        }

        const handleCrowdUpdate = (data) => {
            console.log("Live Crowd Update:", data);
            setCrowdData(data);
        };

        socket.on("crowdUpdate", handleCrowdUpdate);

        return () => {
            socket.off("crowdUpdate", handleCrowdUpdate);
        };

    }, []);

    return crowdData;
};

export default useCrowdUpdates;
