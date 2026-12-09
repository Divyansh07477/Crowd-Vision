
import { useEffect, useRef, useState } from "react";
import { useSocket } from "../context/SocketContext";

function LiveCameraViewer({ cameraId, cameraName }) {
    const { socket, connected } = useSocket();

    const videoRef = useRef(null);
    const peerRef = useRef(null);
    const pendingCandidates = useRef([]);

    const [status, setStatus] = useState("Connecting...");

    useEffect(() => {
        if (!socket || !connected || !cameraId) return;

        let mounted = true;

        const peer = new RTCPeerConnection({
            iceServers: [
                { urls: "stun:stun.l.google.com:19302" }
            ]
        });

        peerRef.current = peer;

        peer.ontrack = (event) => {
            if (!mounted || !videoRef.current) return;

            videoRef.current.srcObject =
                event.streams[0];

            videoRef.current.play().catch(console.error);

            setStatus("LIVE");
        };

        peer.onicecandidate = (event) => {
            if (event.candidate && peer.remoteSocketId) {
                socket.emit("webrtc:ice-candidate", {
                    targetSocketId: peer.remoteSocketId,
                    candidate: event.candidate
                });
            }
        };

        peer.onconnectionstatechange = () => {
            if (!mounted) return;

            if (peer.connectionState === "connected") {
                setStatus("LIVE");
            } else if (
                peer.connectionState === "failed" ||
                peer.connectionState === "disconnected" ||
                peer.connectionState === "closed"
            ) {
                setStatus("Disconnected");
            }
        };

        // Receive publisher offer
        const handleOffer = async ({
            from,
            cameraId: incomingCameraId,
            offer
        }) => {
            if (
                incomingCameraId !== cameraId ||
                !from ||
                !offer
            ) return;

            try {
                peer.remoteSocketId = from;

                await peer.setRemoteDescription(
                    new RTCSessionDescription(offer)
                );

                for (const candidate of pendingCandidates.current) {
                    await peer.addIceCandidate(
                        new RTCIceCandidate(candidate)
                    );
                }

                pendingCandidates.current = [];

                const answer = await peer.createAnswer();

                await peer.setLocalDescription(answer);

                socket.emit("webrtc:answer", {
                    targetSocketId: from,
                    answer: peer.localDescription
                });

                setStatus("Connecting to mobile...");

            } catch (error) {
                console.error("Offer Error:", error);
                setStatus("Connection Failed");
            }
        };

        // Receive ICE candidates
        const handleIceCandidate = async ({
            from,
            candidate
        }) => {
            if (
                !candidate ||
                (peer.remoteSocketId && from !== peer.remoteSocketId)
            ) return;

            try {
                if (!peer.remoteDescription) {
                    pendingCandidates.current.push(candidate);
                    return;
                }

                await peer.addIceCandidate(
                    new RTCIceCandidate(candidate)
                );

            } catch (error) {
                console.error("ICE Error:", error);
            }
        };

        // Publisher disconnected or stopped
        const handlePeerLeft = ({
            socketId,
            cameraId: leftCameraId
        }) => {
            if (
                leftCameraId !== cameraId ||
                socketId !== peer.remoteSocketId
            ) return;

            peer.close();

            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }

            setStatus("Mobile Camera Offline");
        };

        socket.on("webrtc:offer", handleOffer);
        socket.on("webrtc:ice-candidate", handleIceCandidate);
        socket.on("camera:peer-left", handlePeerLeft);

        // Join as viewer
        socket.emit(
            "camera:join",
            {
                cameraId,
                mode: "viewer"
            },
            (response) => {
                if (!mounted) return;

                if (!response?.success) {
                    setStatus(
                        response?.message || "Unable to join camera"
                    );
                } else {
                    setStatus("Waiting for mobile camera...");
                }
            }
        );

        return () => {
            mounted = false;

            socket.off("webrtc:offer", handleOffer);
            socket.off("webrtc:ice-candidate", handleIceCandidate);
            socket.off("camera:peer-left", handlePeerLeft);

            socket.emit("camera:leave");

            peer.close();
            peerRef.current = null;
            pendingCandidates.current = [];

            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
        };

    }, [socket, connected, cameraId]);

    return (
        <div className="live-camera-viewer">
            <div className="camera-table-title">
                <h3>{cameraName || "Mobile Camera"}</h3>
                <span>{status}</span>
            </div>

            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                    width: "100%",
                    minHeight: "250px",
                    background: "#111",
                    borderRadius: "12px",
                    objectFit: "cover"
                }}
            />
        </div>
    );
}

export default LiveCameraViewer;
