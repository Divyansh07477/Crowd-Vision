
import { useEffect, useRef, useState } from "react";
import API from "../services/api";
import { useSocket } from "../context/SocketContext";

function MobileCamera() {
    const { socket, connected } = useSocket();

    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const peerConnections = useRef(new Map());

    const [cameras, setCameras] = useState([]);
    const [selectedCamera, setSelectedCamera] = useState("");
    const [cameraOn, setCameraOn] = useState(false);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("Disconnected");

    // Load assigned cameras
    useEffect(() => {
        const fetchCameras = async () => {
            try {
                const response = await API.get("/cameras");

                const assigned = response.data.cameras.filter(
                    (camera) => camera.isActive && camera.deviceId
                );

                setCameras(assigned);
            } catch (err) {
                console.error(err);
                setError("Unable to load cameras");
            }
        };

        fetchCameras();
    }, []);

    // Register this browser device
    useEffect(() => {
        if (!socket || !connected) return;

        let deviceId = localStorage.getItem(
            "crowdvision-device-id"
        );

        if (!deviceId) {
            deviceId = crypto.randomUUID();

            localStorage.setItem(
                "crowdvision-device-id",
                deviceId
            );
        }

        socket.emit(
            "device:register",
            { deviceId },
            (response) => {
                console.log("Device Registration:", response);
            }
        );
    }, [socket, connected]);

    // Create WebRTC connection for a viewer
    const createPeerConnection = async (viewerSocketId) => {
        if (!socket || !streamRef.current) return;

        if (peerConnections.current.has(viewerSocketId)) return;

        const peer = new RTCPeerConnection({
            iceServers: [
                { urls: "stun:stun.l.google.com:19302" }
            ]
        });

        peerConnections.current.set(viewerSocketId, peer);

        streamRef.current.getTracks().forEach((track) => {
            peer.addTrack(track, streamRef.current);
        });

        peer.onicecandidate = (event) => {
            if (event.candidate) {
                socket.emit("webrtc:ice-candidate", {
                    targetSocketId: viewerSocketId,
                    candidate: event.candidate
                });
            }
        };

        peer.onconnectionstatechange = () => {
            console.log(
                "WebRTC State:",
                peer.connectionState
            );
        };

        const offer = await peer.createOffer();

        await peer.setLocalDescription(offer);

        socket.emit("webrtc:offer", {
            targetSocketId: viewerSocketId,
            offer: peer.localDescription
        });
    };

    // Handle WebRTC events
    useEffect(() => {
        if (!socket) return;

        const handlePeerJoined = async ({ socketId }) => {
            try {
                await createPeerConnection(socketId);
            } catch (err) {
                console.error("Peer Connection Error:", err);
                setError("Unable to connect viewer");
            }
        };

        const handleAnswer = async ({ answer, from }) => {
            const peer = peerConnections.current.get(from);

            if (!peer || peer.signalingState !== "have-local-offer") {
                return;
            }

            await peer.setRemoteDescription(
                new RTCSessionDescription(answer)
            );
        };

        const handleIceCandidate = async ({ candidate, from }) => {
            const peer = peerConnections.current.get(from);

            if (!peer) return;

            try {
                await peer.addIceCandidate(
                    new RTCIceCandidate(candidate)
                );
            } catch (err) {
                console.error("ICE Error:", err);
            }
        };

        const handlePeerLeft = ({ socketId }) => {
            const peer = peerConnections.current.get(socketId);

            if (peer) {
                peer.close();
                peerConnections.current.delete(socketId);
            }
        };

        socket.on("camera:peer-joined", handlePeerJoined);
        socket.on("webrtc:answer", handleAnswer);
        socket.on("webrtc:ice-candidate", handleIceCandidate);
        socket.on("camera:peer-left", handlePeerLeft);

        return () => {
            socket.off("camera:peer-joined", handlePeerJoined);
            socket.off("webrtc:answer", handleAnswer);
            socket.off("webrtc:ice-candidate", handleIceCandidate);
            socket.off("camera:peer-left", handlePeerLeft);
        };
    }, [socket]);

    // Start mobile camera and publish
    const startCamera = async () => {
        setError("");

        if (!socket || !connected) {
            setError("Socket is not connected");
            return;
        }

        if (!selectedCamera) {
            setError("Please select a camera");
            return;
        }

        try {
            const selected = cameras.find(
                (camera) => camera._id === selectedCamera
            );

            const deviceId = localStorage.getItem(
                "crowdvision-device-id"
            );

            if (!selected || selected.deviceId !== deviceId) {
                setError(
                    "This device is not assigned to the selected camera"
                );
                return;
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });

            streamRef.current = stream;

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }

            socket.emit(
                "camera:join",
                {
                    cameraId: selectedCamera,
                    mode: "publisher"
                },
                (response) => {
                    if (!response?.success) {
                        setError(
                            response?.message || "Camera access denied"
                        );

                        stopCamera();
                        return;
                    }

                    setCameraOn(true);
                    setStatus("Publishing");
                }
            );

        } catch (err) {
            console.error(err);
            stopCamera();
            setError("Camera permission denied or unavailable");
        }
    };

    // Stop camera and peer connections
    const stopCamera = () => {
        peerConnections.current.forEach((peer) => {
            peer.close();
        });

        peerConnections.current.clear();

        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => {
                track.stop();
            });

            streamRef.current = null;
        }

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        socket?.emit("camera:leave");

        setCameraOn(false);
        setStatus("Stopped");
    };

    // Cleanup
    useEffect(() => {
        return () => {
            peerConnections.current.forEach((peer) => {
                peer.close();
            });

            peerConnections.current.clear();

            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => {
                    track.stop();
                });

                streamRef.current = null;
            }

            socket?.emit("camera:leave");
        };
    }, [socket]);

    return (
        <div style={{
            padding: "25px",
            maxWidth: "600px",
            margin: "auto"
        }}>
            <h2>CrowdVision Mobile Camera</h2>

            <p>
                Socket Status:{" "}
                {connected ? "Connected" : "Disconnected"}
            </p>

            <p>Camera Status: {status}</p>

            <select
                value={selectedCamera}
                onChange={(e) => setSelectedCamera(e.target.value)}
                disabled={cameraOn}
                style={{ padding: "10px", width: "100%" }}
            >
                <option value="">Select Assigned Camera</option>

                {cameras.map((camera) => (
                    <option key={camera._id} value={camera._id}>
                        {camera.name}
                    </option>
                ))}
            </select>

            <div style={{ marginTop: "20px" }}>
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    style={{
                        width: "100%",
                        background: "#111",
                        borderRadius: "12px"
                    }}
                />
            </div>

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {!cameraOn ? (
                <button
                    onClick={startCamera}
                    disabled={!connected}
                    style={{ marginTop: "15px" }}
                >
                    Start Camera
                </button>
            ) : (
                <button
                    onClick={stopCamera}
                    style={{ marginTop: "15px" }}
                >
                    Stop Camera
                </button>
            )}
        </div>
    );
}

export default MobileCamera;
