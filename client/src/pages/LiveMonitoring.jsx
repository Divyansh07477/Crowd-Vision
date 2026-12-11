
import { useEffect, useRef, useState } from "react";

import {
    Activity,
    Camera,
    Users,
    RefreshCw,
    Maximize
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import LiveCamera from "../components/LiveCamera";
import API from "../services/api";

function LiveMonitoring() {
    const [cameras, setCameras] = useState([]);
    const [crowdRecords, setCrowdRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    const [selectedCameras, setSelectedCameras] = useState([""]);
    const [selectedDevices, setSelectedDevices] = useState([""]);

    const [devices, setDevices] = useState([]);

    const gridRef = useRef(null);

    // Fetch Monitoring Data
    const fetchMonitoringData = async () => {
        try {
            const [cameraRes, crowdRes] = await Promise.all([
                API.get("/cameras?activeOnly=true"),
                API.get("/crowd")
            ]);

            const fetchedCameras = cameraRes.data.cameras || [];

            setCameras(fetchedCameras);

            // Remove cameras that are no longer active
            const activeCameraIds = new Set(
                fetchedCameras.map(camera => camera._id)
            );

            setSelectedCameras(prev =>
                prev.map(id =>
                    id && !activeCameraIds.has(id) ? "" : id
                )
            );

            const records =
                crowdRes.data.records ||
                crowdRes.data.crowds ||
                [];

            setCrowdRecords(records);
            setLastUpdated(new Date());

        } catch (error) {
            console.error("Monitoring Error:", error);
        } finally {
            setLoading(false);
        }
    };

    // Detect Available Physical Webcams
    const detectDevices = async () => {
        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                console.error("Camera access is not supported.");
                return;
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });

            stream.getTracks().forEach(track => track.stop());

            const allDevices =
                await navigator.mediaDevices.enumerateDevices();

            const videoDevices = allDevices.filter(
                device => device.kind === "videoinput"
            );

            setDevices(videoDevices);

            if (videoDevices.length > 0) {
                setSelectedDevices(prev => {
                    const updated = [...prev];

                    if (!updated[0]) {
                        updated[0] = videoDevices[0].deviceId;
                    }

                    return updated;
                });
            }

        } catch (error) {
            console.error("Camera Detection Error:", error);
        }
    };

    // Initial Load and Auto Refresh
    useEffect(() => {
        detectDevices();
        fetchMonitoringData();

        const interval = setInterval(fetchMonitoringData, 5000);

        return () => clearInterval(interval);
    }, []);

    // Only Active Cameras in Active Locations
    const activeCameras = cameras.filter(
        camera =>
            camera.isActive === true &&
            camera.location?.isActive === true
    );

    // Add Camera Slot
    const addCameraSlot = () => {
        if (selectedCameras.length >= 6) return;

        setSelectedCameras(prev => [...prev, ""]);
        setSelectedDevices(prev => [...prev, ""]);
    };

    // Update Camera Selection
    const updateCamera = (index, cameraId) => {
        setSelectedCameras(prev =>
            prev.map((id, i) => i === index ? cameraId : id)
        );
    };

    // Update Physical Webcam Selection
    const updateDevice = (index, deviceId) => {
        setSelectedDevices(prev =>
            prev.map((id, i) => i === index ? deviceId : id)
        );
    };

    // Remove Camera Slot
    const removeCameraSlot = (index) => {
        setSelectedCameras(prev =>
            prev.filter((_, i) => i !== index)
        );

        setSelectedDevices(prev =>
            prev.filter((_, i) => i !== index)
        );
    };

    // Combined Grid Fullscreen
    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await gridRef.current?.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("Fullscreen Error:", error);
        }
    };

    // Latest Crowd Records
    const latestRecords = [...crowdRecords].sort(
        (a, b) =>
            new Date(b.recordedAt || b.createdAt) -
            new Date(a.recordedAt || a.createdAt)
    );

    const currentCrowd = latestRecords.length
        ? Number(latestRecords[0].personCount || 0)
        : 0;

    // Online Cameras
    const onlineCameras = activeCameras.filter(
        camera => camera.status === "online"
    ).length;

    return (
        <DashboardLayout role="security">

            <div className="camera-page">

                {/* Header */}
                <div className="camera-header">
                    <div>
                        <h1>Multi Camera Monitoring</h1>
                        <p>Monitor up to 6 camera feeds together.</p>
                    </div>

                    <button
                        className="camera-add-btn"
                        onClick={fetchMonitoringData}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {/* Camera Selection */}
                <div className="camera-table-card">

                    <div className="camera-table-title">
                        <h2>Select Cameras & Webcams</h2>
                        <span>{selectedCameras.length}/6 Slots</span>
                    </div>

                    {selectedCameras.map((cameraId, index) => {

                        const usedDevices = selectedDevices.filter(Boolean);

                        return (
                            <div
                                className="multi-camera-select"
                                key={index}
                            >

                                {/* Database Camera */}
                                <select
                                    value={cameraId}
                                    onChange={e =>
                                        updateCamera(index, e.target.value)
                                    }
                                >
                                    <option value="">
                                        Select Camera {index + 1}
                                    </option>

                                    {activeCameras.map(camera => (
                                        <option
                                            key={camera._id}
                                            value={camera._id}
                                            disabled={
                                                selectedCameras.includes(camera._id) &&
                                                cameraId !== camera._id
                                            }
                                        >
                                            {camera.name} - {
                                                camera.location?.name || "Unknown"
                                            }
                                        </option>
                                    ))}
                                </select>

                                {/* Physical Webcam */}
                                <select
                                    value={selectedDevices[index] || ""}
                                    onChange={e =>
                                        updateDevice(index, e.target.value)
                                    }
                                >
                                    <option value="">
                                        Select Physical Webcam
                                    </option>

                                    {devices.map((device, deviceIndex) => (
                                        <option
                                            key={device.deviceId}
                                            value={device.deviceId}
                                            disabled={
                                                usedDevices.includes(device.deviceId) &&
                                                selectedDevices[index] !== device.deviceId
                                            }
                                        >
                                            {device.label ||
                                                `Webcam ${deviceIndex + 1}`}
                                        </option>
                                    ))}
                                </select>

                                {/* Remove Slot */}
                                {selectedCameras.length > 1 && (
                                    <button
                                        className="stop-btn"
                                        onClick={() => removeCameraSlot(index)}
                                    >
                                        Remove
                                    </button>
                                )}

                            </div>
                        );
                    })}

                    {/* Add Camera */}
                    <button
                        className="camera-add-btn"
                        onClick={addCameraSlot}
                        disabled={selectedCameras.length >= 6}
                    >
                        + Add Camera
                    </button>

                    <p style={{ color: "#89849c", fontSize: "12px" }}>
                        Each camera slot needs a separate available physical webcam.
                    </p>

                </div>

                {/* Combined Camera Grid */}
                <div
                    className={`multi-camera-grid grid-count-${selectedCameras.length}`}
                    ref={gridRef}
                >

                    <div className="combined-grid-toolbar">
                        <h2>
                            <Camera size={19} />
                            Live Camera Feeds
                        </h2>

                        <button onClick={toggleFullscreen}>
                            <Maximize size={17} />
                            Full Screen
                        </button>
                    </div>

                    {selectedCameras.map((cameraId, index) => {

                        const camera = activeCameras.find(
                            item => item._id === cameraId
                        );

                        return (
                            <div
                                className="multi-camera-card"
                                key={index}
                            >

                                {camera ? (
                                    <LiveCamera
                                        selectedCamera={camera}
                                        selectedDevice={selectedDevices[index]}
                                        onFullscreen={toggleFullscreen}
                                    />
                                ) : (
                                    <div className="multi-camera-empty">
                                        <Camera size={30} />
                                        <h3>Camera {index + 1}</h3>
                                        <p>Select a camera above</p>
                                    </div>
                                )}

                            </div>
                        );
                    })}

                </div>

                {/* Statistics */}
                <div className="camera-stats">

                    <div className="camera-stat-card">
                        <Camera />
                        <div>
                            <h2>{activeCameras.length}</h2>
                            <p>Active Cameras</p>
                        </div>
                    </div>

                    <div className="camera-stat-card">
                        <Activity />
                        <div>
                            <h2>{onlineCameras}</h2>
                            <p>Online Cameras</p>
                        </div>
                    </div>

                    <div className="camera-stat-card">
                        <Users />
                        <div>
                            <h2>{currentCrowd}</h2>
                            <p>Latest Crowd Snapshot</p>
                        </div>
                    </div>

                </div>

                {/* Crowd Records */}
                <div className="camera-table-card">

                    <div className="camera-table-title">
                        <h2>Recent Crowd Updates</h2>
                        <span>{crowdRecords.length} Records</span>
                    </div>

                    {loading ? (
                        <p>Loading...</p>
                    ) : latestRecords.length === 0 ? (
                        <p className="camera-empty">
                            No crowd records available.
                        </p>
                    ) : (
                        <div className="camera-table-wrapper">
                            <table className="camera-table">

                                <thead>
                                    <tr>
                                        <th>Location</th>
                                        <th>Camera</th>
                                        <th>Person Count</th>
                                        <th>Recorded At</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {latestRecords.slice(0, 10).map(record => (
                                        <tr key={record._id}>
                                            <td>
                                                {record.location?.name || "Unknown"}
                                            </td>

                                            <td>
                                                {record.camera?.name || "Unknown"}
                                            </td>

                                            <td>{record.personCount}</td>

                                            <td>
                                                {new Date(
                                                    record.recordedAt || record.createdAt
                                                ).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    )}

                </div>

                {/* Last Updated */}
                <p style={{ color: "#89849c", fontSize: "12px" }}>
                    Last updated: {
                        lastUpdated
                            ? lastUpdated.toLocaleTimeString()
                            : "Not updated yet"
                    }
                </p>

            </div>

        </DashboardLayout>
    );
}

export default LiveMonitoring;
