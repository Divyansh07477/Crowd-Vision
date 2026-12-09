
import { useEffect, useRef, useState } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";
import API from "../services/api";

function LiveCamera({ selectedCamera, selectedDevice, onFullscreen }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const modelRef = useRef(null);
    const animationRef = useRef(null);
    const lastSavedAtRef = useRef(0);
    const runningRef = useRef(false);

    const [cameraOn, setCameraOn] = useState(false);
    const [modelLoading, setModelLoading] = useState(false);
    const [personCount, setPersonCount] = useState(0);
    const [error, setError] = useState("");

    // Start Camera
    const startCamera = async () => {
        if (!selectedCamera?._id) {
            setError("Please select a camera first.");
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            setError("Camera access is not supported. Use localhost or HTTPS.");
            return;
        }

        try {
            setError("");
            setModelLoading(true);
            lastSavedAtRef.current = 0;

            // Use selected webcam, or default webcam
            let stream;

            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: selectedDevice
                        ? { deviceId: { exact: selectedDevice } }
                        : true,
                    audio: false
                });
            } catch (cameraError) {
                // If selected device is unavailable, try default webcam
                if (!selectedDevice) throw cameraError;

                console.warn("Selected webcam unavailable. Trying default webcam.");

                stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: false
                });
            }

            streamRef.current = stream;

            if (!videoRef.current) {
                throw new Error("Video element not available.");
            }

            videoRef.current.srcObject = stream;
            await videoRef.current.play();

            // Load AI model once
            if (!modelRef.current) {
                modelRef.current = await cocoSsd.load();
            }

            runningRef.current = true;
            setCameraOn(true);

            detectPeople();

        } catch (err) {
            console.error("Camera Start Error:", err);

            if (err.name === "NotAllowedError") {
                setError("Camera permission denied. Allow camera access in browser settings.");
            } else if (err.name === "NotFoundError") {
                setError("No webcam found on this device.");
            } else if (err.name === "NotReadableError") {
                setError("Camera is being used by another application.");
            } else {
                setError(err.message || "Camera or AI model could not start.");
            }

            stopCamera();

        } finally {
            setModelLoading(false);
        }
    };

    // Person Detection
    const detectPeople = async () => {
        if (!runningRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const model = modelRef.current;

        if (!video || !canvas || !model) return;

        if (
            video.readyState >= 2 &&
            video.videoWidth > 0 &&
            video.videoHeight > 0
        ) {
            try {
                const predictions = await model.detect(video);

                if (!runningRef.current) return;

                const people = predictions.filter(
                    item => item.class === "person" && item.score >= 0.5
                );

                const count = people.length;
                setPersonCount(count);

                // Save crowd count every 10 seconds
                const now = Date.now();

                const locationId =
                    selectedCamera.location?._id ||
                    selectedCamera.location;

                if (
                    now - lastSavedAtRef.current >= 10000 &&
                    locationId &&
                    selectedCamera._id
                ) {
                    lastSavedAtRef.current = now;

                    API.post("/alerts", {
                        location: locationId,
                        camera: selectedCamera._id,
                        personCount: count
                    }).then(response => {
                        console.log("Crowd Update:", response.data);
                    }).catch(err => {
                        console.error(
                            "Crowd Save Error:",
                            err.response?.data || err.message
                        );
                    });
                }

                // Draw person detection boxes
                const ctx = canvas.getContext("2d");

                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                ctx.clearRect(0, 0, canvas.width, canvas.height);

                ctx.strokeStyle = "#ff6b35";
                ctx.lineWidth = 3;
                ctx.font = "18px Arial";
                ctx.fillStyle = "#ff6b35";

                people.forEach(person => {
                    const [x, y, width, height] = person.bbox;

                    ctx.strokeRect(x, y, width, height);
                    ctx.fillText("Person", x, Math.max(y - 8, 20));
                });

            } catch (err) {
                console.error("Detection Error:", err);
            }
        }

        if (runningRef.current) {
            animationRef.current = requestAnimationFrame(detectPeople);
        }
    };

    // Stop Camera
    const stopCamera = () => {
        runningRef.current = false;

        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
        }

        streamRef.current?.getTracks().forEach(track => track.stop());
        streamRef.current = null;

        if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.srcObject = null;
        }

        const ctx = canvasRef.current?.getContext("2d");

        if (ctx && canvasRef.current) {
            ctx.clearRect(
                0,
                0,
                canvasRef.current.width,
                canvasRef.current.height
            );
        }

        setCameraOn(false);
        setPersonCount(0);
    };

    // Cleanup
    useEffect(() => {
        return () => {
            runningRef.current = false;

            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }

            streamRef.current?.getTracks().forEach(track => track.stop());
        };
    }, []);

    return (
        <div className="live-monitor-screen">

            <div className="monitor-topbar">
                <div>
                    <h2>{selectedCamera?.name || "Camera"}</h2>
                    <p>
                        Location: {
                            selectedCamera?.location?.name || "Unknown"
                        }
                    </p>
                </div>

                <div className="live-status">
                    <span className={cameraOn ? "status-dot active" : "status-dot"} />
                    {cameraOn ? "LIVE" : "OFFLINE"}
                </div>
            </div>

            <div className="monitor-count">
                <span>Current Crowd</span>
                <strong>{personCount}</strong>
                <small>People detected in current frame</small>
            </div>

            <div className="monitor-video">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                />

                <canvas ref={canvasRef} />

                {!cameraOn && (
                    <div className="camera-placeholder">
                        <h2>Camera is Offline</h2>
                        <p>Start camera to begin AI detection</p>
                    </div>
                )}
            </div>

            <div className="monitor-controls">
                {!cameraOn ? (
                    <button
                        onClick={startCamera}
                        disabled={modelLoading}
                    >
                        {modelLoading ? "Starting Camera..." : "Start Camera"}
                    </button>
                ) : (
                    <>
                        <button onClick={onFullscreen}>
                            Full Screen
                        </button>

                        <button className="stop-btn" onClick={stopCamera}>
                            Stop Camera
                        </button>
                    </>
                )}
            </div>

            {error && (
                <p className="camera-error">{error}</p>
            )}

        </div>
    );
}

export default LiveCamera;
