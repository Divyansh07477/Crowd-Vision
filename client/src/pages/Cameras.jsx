
import { useEffect, useState } from "react";
import {
    Camera,
    Plus,
    Search,
    MapPin,
    Pencil,
    Trash2,
    Power,
    X,
    Video,
    AlertTriangle,
    CheckCircle
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";
import toast from "react-hot-toast";
import "../index.css";

const initialForm = {
    name: "",
    cameraId: "",
    location: "",
    type: "CCTV",
    ipAddress: "",
    httpPort: "80",
    rtspPort: "554",
    username: "",
    password: "",
    channel: "1",
    streamPath: "/Streaming/Channels/101"
};

function Cameras() {
    const [cameras, setCameras] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");

    const [form, setForm] = useState(initialForm);

    // Custom confirmation modal states
    const [confirmAction, setConfirmAction] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    // Fetch Cameras and Locations
    const fetchData = async () => {
        try {
            setLoading(true);

            const [cameraRes, locationRes] = await Promise.all([
                API.get("/cameras"),
                API.get("/locations")
            ]);

            setCameras(cameraRes.data.cameras || []);
            setLocations(locationRes.data.locations || []);

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load camera data"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Handle Form Changes
    const handleChange = (e) => {
    const { name, value } = e.target;

    // IP: only numbers and dots, maximum 15 characters
    if (name === "ipAddress") {
        const cleanValue = value.replace(/[^0-9.]/g, "").slice(0, 15);

        setForm(prev => ({
            ...prev,
            ipAddress: cleanValue
        }));
        return;
    }

    // Ports: only digits, maximum 5 digits and value 65535
    if (name === "httpPort" || name === "rtspPort") {
        const cleanValue = value.replace(/\D/g, "").slice(0, 5);

        if (cleanValue !== "" && Number(cleanValue) > 65535) {
            return;
        }

        setForm(prev => ({
            ...prev,
            [name]: cleanValue
        }));
        return;
    }

    // Channel: only positive numbers
    if (name === "channel") {
        const cleanValue = value.replace(/\D/g, "").slice(0, 4);

        setForm(prev => ({
            ...prev,
            channel: cleanValue
        }));
        return;
    }

    setForm(prev => ({
        ...prev,
        [name]: value
    }));
};

    // Reset Form
    const resetForm = () => {
        setForm({ ...initialForm });
        setEditId(null);
        setShowForm(false);
    };

    // Submit Camera Form
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editId) {
                await API.put(`/cameras/${editId}`, form);
                toast.success("Camera updated successfully");
            } else {
                await API.post("/cameras", form);
                toast.success("Camera added successfully");
            }

            resetForm();
            await fetchData();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Camera operation failed"
            );
        }
    };

    // Edit Camera
    const handleEdit = (camera) => {
        setEditId(camera._id);

        setForm({
            ...initialForm,
            name: camera.name || "",
            cameraId: camera.cameraId || "",
            location: camera.location?._id || "",
            type: camera.type || "CCTV",
            ipAddress: camera.ipAddress || "",
            httpPort: camera.httpPort || "80",
            rtspPort: camera.rtspPort || "554",
            username: camera.username || "",
            password: "",
            channel: camera.channel || "1",
            streamPath:
                camera.streamPath || "/Streaming/Channels/101"
        });

        setShowForm(true);
    };

    // Open Custom Confirmation Modal
    const openConfirmModal = (type, camera) => {
        setConfirmAction({
            type,
            id: camera._id,
            name: camera.name
        });
    };

    // Confirm Delete or Deactivate
    const handleConfirmAction = async () => {
        if (!confirmAction || actionLoading) return;

        try {
            setActionLoading(true);

            if (confirmAction.type === "delete") {
                await API.delete(`/cameras/${confirmAction.id}`);

                toast.success("Camera deleted successfully");
            } else {
                await API.patch(
                    `/cameras/${confirmAction.id}/deactivate`
                );

                toast.success("Camera deactivated successfully");
            }

            setConfirmAction(null);
            await fetchData();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Action failed"
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Activate Camera
    const handleActivate = async (id) => {
        try {
            await API.patch(`/cameras/${id}/activate`);

            toast.success("Camera activated successfully");

            await fetchData();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Activation failed"
            );
        }
    };

    // Search Filter
    const filteredCameras = cameras.filter((camera) =>
        `${camera.name} ${camera.cameraId} ${camera.location?.name || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <DashboardLayout>

            {/* Custom CSS included in this file */}
            <style>{`
                .camera-page {
                    width: 100%;
                }

                .network-camera-fields {
                    margin-top: 20px;
                    padding: 20px;
                    background: #faf9ff;
                    border: 1px solid #e5defa;
                    border-radius: 12px;
                }

                .network-camera-fields h3 {
                    margin-bottom: 16px;
                    color: #30264d;
                }

                .network-camera-fields label {
                    display: block;
                    margin-top: 12px;
                    font-weight: 600;
                }

                .network-camera-fields input {
                    width: 100%;
                    padding: 12px;
                    margin-top: 7px;
                    border: 1px solid #ddd5ef;
                    border-radius: 9px;
                    box-sizing: border-box;
                }

                /* Confirmation Modal */

                .confirm-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(12, 8, 25, 0.72);
                    backdrop-filter: blur(6px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 99999;
                    padding: 20px;
                    animation: confirmFade 0.2s ease;
                }

                .confirm-modal {
                    position: relative;
                    width: 100%;
                    max-width: 430px;
                    background: #ffffff;
                    padding: 32px;
                    border-radius: 20px;
                    text-align: center;
                    box-shadow: 0 25px 80px rgba(0,0,0,0.3);
                    animation: confirmAppear 0.25s ease;
                }

                @keyframes confirmFade {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes confirmAppear {
                    from {
                        opacity: 0;
                        transform: translateY(20px) scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                .confirm-icon {
                    width: 68px;
                    height: 68px;
                    margin: 0 auto 18px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .confirm-icon.delete {
                    background: #fee2e2;
                    color: #dc2626;
                }

                .confirm-icon.deactivate {
                    background: #ede9fe;
                    color: #6d28d9;
                }

                .confirm-close {
                    position: absolute;
                    top: 15px;
                    right: 15px;
                    width: 35px;
                    height: 35px;
                    border: none;
                    border-radius: 8px;
                    background: transparent;
                    color: #777;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .confirm-close:hover {
                    background: #f3f0f8;
                    color: #30264d;
                }

                .confirm-modal h2 {
                    color: #21183b;
                    font-size: 23px;
                    margin: 0 0 12px;
                }

                .confirm-modal p {
                    color: #6b6478;
                    font-size: 14px;
                    line-height: 1.7;
                    margin: 0;
                }

                .confirm-modal p strong {
                    color: #30264d;
                }

                .confirm-warning {
                    background: #fff1f2;
                    color: #be123c !important;
                    padding: 12px;
                    border-radius: 10px;
                    margin-top: 16px !important;
                }

                .confirm-info {
                    background: #f5f3ff;
                    color: #6d28d9 !important;
                    padding: 12px;
                    border-radius: 10px;
                    margin-top: 16px !important;
                }

                .confirm-actions {
                    display: flex;
                    gap: 12px;
                    margin-top: 25px;
                }

                .confirm-actions button {
                    flex: 1;
                    padding: 13px;
                    border-radius: 10px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    border: none;
                    transition: 0.2s ease;
                }

                .confirm-cancel {
                    background: #f1eff5;
                    color: #403751;
                }

                .confirm-cancel:hover {
                    background: #e7e3ee;
                }

                .confirm-submit.delete {
                    background: #dc2626;
                    color: #ffffff;
                }

                .confirm-submit.delete:hover {
                    background: #b91c1c;
                }

                .confirm-submit.deactivate {
                    background: #6d28d9;
                    color: #ffffff;
                }

                .confirm-submit.deactivate:hover {
                    background: #5b21b6;
                }

                .confirm-actions button:disabled,
                .confirm-close:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                @media (max-width: 480px) {
                    .confirm-modal {
                        padding: 28px 20px;
                    }

                    .confirm-actions {
                        flex-direction: column;
                    }
                }
            `}</style>

            <div className="camera-page">

                {/* Header */}
                <div className="camera-header">
                    <div>
                        <h1>Camera Management</h1>
                        <p>Manage and monitor all connected cameras.</p>
                    </div>

                    <button
                        type="button"
                        className="camera-add-btn"
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                    >
                        <Plus size={18} />
                        Add Camera
                    </button>
                </div>

                {/* Camera Statistics */}
                <div className="camera-stats">

                    <div className="camera-stat-card">
                        <Camera />
                        <div>
                            <h2>{cameras.length}</h2>
                            <p>Total Cameras</p>
                        </div>
                    </div>

                    <div className="camera-stat-card">
                        <Video />
                        <div>
                            <h2>
                                {cameras.filter(
                                    c => c.status === "online"
                                ).length}
                            </h2>
                            <p>Online Cameras</p>
                        </div>
                    </div>

                    <div className="camera-stat-card">
                        <Power />
                        <div>
                            <h2>
                                {cameras.filter(
                                    c => !c.isActive
                                ).length}
                            </h2>
                            <p>Inactive Cameras</p>
                        </div>
                    </div>

                </div>

                {/* Search */}
                <div className="camera-toolbar">
                    <div className="camera-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search camera..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Add / Edit Camera Form */}
                {showForm && (
                    <div className="camera-modal-overlay">

                        <form
                            className="camera-modal"
                            onSubmit={handleSubmit}
                        >

                            <div className="camera-modal-header">
                                <h2>
                                    {editId ? "Edit Camera" : "Add New Camera"}
                                </h2>

                                <button
                                    type="button"
                                    onClick={resetForm}
                                >
                                    <X />
                                </button>
                            </div>

                            <label>Camera Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter camera name"
                                required
                            />

                            <label>Camera ID</label>
                            <input
                                name="cameraId"
                                value={form.cameraId}
                                onChange={handleChange}
                                placeholder="Enter unique camera ID"
                                required
                            />

                            <label>Location</label>

                            <select
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Location</option>

                                {locations
                                    .filter(location =>
                                        location.isActive === true ||
                                        location._id === form.location
                                    )
                                    .map(location => (
                                        <option
                                            key={location._id}
                                            value={location._id}
                                        >
                                            {location.name}
                                        </option>
                                    ))}
                            </select>

                            {locations.filter(
                                location => location.isActive
                            ).length === 0 && (
                                <p style={{
                                    color: "red",
                                    fontSize: "13px"
                                }}>
                                    Please create an active location first.
                                </p>
                            )}

                            <label>Camera Type</label>

                            <select
                                name="type"
                                value={form.type}
                                onChange={handleChange}
                            >
                                <option value="IP Camera">IP Camera</option>
                                <option value="Webcam">Webcam</option>
                                <option value="CCTV">CCTV</option>
                                <option value="Mobile Front Camera">
                                    Mobile Front Camera
                                </option>
                                <option value="Mobile Back Camera">
                                    Mobile Back Camera
                                </option>
                            </select>

                           {/* CCTV Configuration */}
{form.type === "CCTV" && (
    <div className="network-camera-fields">
        <h3>CCTV Configuration</h3>
 <label>IP Address</label>
       <input
    type="text"
    name="ipAddress"
    value={form.ipAddress}
    onChange={handleChange}
    placeholder="192.168.1.100"
    maxLength={15}
    inputMode="decimal"
    required
/>

        <label>HTTP Port</label>
     <input
    name="httpPort"
    value={form.httpPort}
    onChange={handleChange}
    placeholder=""
    inputMode="numeric"
    maxLength={4}
    required
/>

        <label>RTSP Port</label>
       <input
   
    name="rtspPort"
    value={form.rtspPort}
    onChange={handleChange}
    placeholder=""
    inputMode="numeric"
    maxLength={5}
    required
/>

        <label>Username</label>
        <input
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Camera username"
            autoComplete="off"
            required
        />

        <label>Password</label>
        <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Camera password"
            autoComplete="new-password"
            required
        />

        <label>Channel Number</label>
        <input
            type="number"
            name="channel"
            value={form.channel}
            onChange={handleChange}
            placeholder="1"
            min="1"
            step="1"
            required
        />

        <label>RTSP Stream Path</label>
        <input
            type="text"
            name="streamPath"
            value={form.streamPath}
            onChange={handleChange}
            placeholder="/Streaming/Channels/101"
            pattern="^/.*"
            title="Stream path must start with /"
            required
        />
    </div>
)}
                            <div className="camera-form-actions">

                                <button
                                    type="button"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>

                                <button type="submit">
                                    {editId
                                        ? "Update Camera"
                                        : "Save Camera"}
                                </button>

                            </div>

                        </form>
                    </div>
                )}

                {/* Camera Table */}
                <div className="camera-table-card">

                    <div className="camera-table-title">
                        <h2>All Cameras</h2>
                        <span>{filteredCameras.length} Cameras</span>
                    </div>

                    {loading ? (
                        <p className="camera-empty">
                            Loading cameras...
                        </p>
                    ) : filteredCameras.length === 0 ? (
                        <p className="camera-empty">
                            No cameras found.
                        </p>
                    ) : (

                        <div className="camera-table-wrapper">

                            <table className="camera-table">

                                <thead>
                                    <tr>
                                        <th>Camera</th>
                                        <th>Camera ID</th>
                                        <th>Location</th>
                                        <th>Type</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredCameras.map(camera => (

                                        <tr key={camera._id}>

                                            <td>
                                                <div className="camera-name">
                                                    <Camera size={19} />
                                                    {camera.name}
                                                </div>
                                            </td>

                                            <td>{camera.cameraId}</td>

                                            <td>
                                                <MapPin size={14} />
                                                {camera.location?.name || "Unknown"}
                                            </td>

                                            <td>{camera.type}</td>

                                            <td>
                                                <span
                                                    className={`camera-status ${camera.status}`}
                                                >
                                                    {camera.status}
                                                </span>

                                                <span
                                                    className={`camera-active ${
                                                        camera.isActive
                                                            ? "active"
                                                            : "inactive"
                                                    }`}
                                                >
                                                    {camera.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="camera-actions">

                                                    {/* Edit */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(camera)}
                                                        title="Edit"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    {/* Activate / Deactivate */}
                                                    {camera.isActive ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openConfirmModal(
                                                                    "deactivate",
                                                                    camera
                                                                )
                                                            }
                                                            title="Deactivate"
                                                        >
                                                            <Power size={16} />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleActivate(camera._id)
                                                            }
                                                            title="Activate"
                                                        >
                                                            <Power size={16} />
                                                        </button>
                                                    )}

                                                    {/* Delete */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openConfirmModal(
                                                                "delete",
                                                                camera
                                                            )
                                                        }
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>

                            </table>

                        </div>
                    )}

                </div>

            </div>

            {/* Custom Delete / Deactivate Confirmation Modal */}
            {confirmAction && (

                <div
                    className="confirm-overlay"
                    onMouseDown={(e) => {
                        if (
                            e.target === e.currentTarget &&
                            !actionLoading
                        ) {
                            setConfirmAction(null);
                        }
                    }}
                >

                    <div
                        className="confirm-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="confirm-title"
                    >

                        <div
                            className={`confirm-icon ${confirmAction.type}`}
                        >
                            {confirmAction.type === "delete" ? (
                                <Trash2 size={28} />
                            ) : (
                                <Power size={28} />
                            )}
                        </div>

                        <button
                            type="button"
                            className="confirm-close"
                            onClick={() => setConfirmAction(null)}
                            disabled={actionLoading}
                            aria-label="Close confirmation"
                        >
                            <X size={20} />
                        </button>

                        <h2 id="confirm-title">
                            {confirmAction.type === "delete"
                                ? "Delete Camera?"
                                : "Deactivate Camera?"}
                        </h2>

                        <p>
                            Are you sure you want to{" "}
                            {confirmAction.type === "delete"
                                ? "permanently delete"
                                : "deactivate"}{" "}
                            <strong>{confirmAction.name}</strong>?
                        </p>

                        {confirmAction.type === "delete" && (
                            <p className="confirm-warning">
                                <AlertTriangle
                                    size={16}
                                    style={{
                                        verticalAlign: "middle",
                                        marginRight: "5px"
                                    }}
                                />
                                This will also permanently delete all
                                linked crowd records and analytics history.
                            </p>
                        )}

                        {confirmAction.type === "deactivate" && (
                            <p className="confirm-info">
                                <CheckCircle
                                    size={16}
                                    style={{
                                        verticalAlign: "middle",
                                        marginRight: "5px"
                                    }}
                                />
                                Camera data will remain safe. You can
                                activate this camera again later.
                            </p>
                        )}

                        <div className="confirm-actions">

                            <button
                                type="button"
                                className="confirm-cancel"
                                onClick={() => setConfirmAction(null)}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className={`confirm-submit ${confirmAction.type}`}
                                onClick={handleConfirmAction}
                                disabled={actionLoading}
                            >
                                {actionLoading
                                    ? "Please wait..."
                                    : confirmAction.type === "delete"
                                        ? "Yes, Delete"
                                        : "Yes, Deactivate"}
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </DashboardLayout>
    );
}

export default Cameras;
