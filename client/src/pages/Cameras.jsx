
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
    Video
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";
import toast from "react-hot-toast";
import "../index.css";

function Cameras() {
    const [cameras, setCameras] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");

    const [form, setForm] = useState({
        name: "",
        cameraId: "",
        location: "",
        type: "CCTV"
    });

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
            toast.error("Failed to load camera data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setForm({
            name: "",
            cameraId: "",
            location: "",
            type: "CCTV"
        });
        setEditId(null);
        setShowForm(false);
    };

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
            fetchData();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Camera operation failed"
            );
        }
    };

    const handleEdit = (camera) => {
        setEditId(camera._id);

        setForm({
            name: camera.name,
            cameraId: camera.cameraId,
            location: camera.location?._id || "",
            type: camera.type
        });

        setShowForm(true);
    };

    const handleDeactivate = async (id) => {
        if (!window.confirm("Deactivate this camera?")) return;

        try {
            await API.patch(`/cameras/${id}/deactivate`);
            toast.success("Camera deactivated");
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Action failed");
        }
    };

    const handleActivate = async (id) => {
        try {
            await API.patch(`/cameras/${id}/activate`);
            toast.success("Camera activated");
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Action failed");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Permanently delete this camera?")) return;

        try {
            await API.delete(`/cameras/${id}`);
            toast.success("Camera deleted");
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Delete failed");
        }
    };

    const filteredCameras = cameras.filter((camera) =>
        `${camera.name} ${camera.cameraId} ${camera.location?.name || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <DashboardLayout>
            <div className="camera-page">

                <div className="camera-header">
                    <div>
                        <h1>Camera Management</h1>
                        <p>Manage and monitor all connected cameras.</p>
                    </div>

                    <button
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
                            <h2>{cameras.filter(c => c.status === "online").length}</h2>
                            <p>Online Cameras</p>
                        </div>
                    </div>

                    <div className="camera-stat-card">
                        <Power />
                        <div>
                            <h2>{cameras.filter(c => !c.isActive).length}</h2>
                            <p>Inactive Cameras</p>
                        </div>
                    </div>
                </div>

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

                {showForm && (
                    <div className="camera-modal-overlay">
                        <form className="camera-modal" onSubmit={handleSubmit}>
                            <div className="camera-modal-header">
                                <h2>{editId ? "Edit Camera" : "Add New Camera"}</h2>
                                <button type="button" onClick={resetForm}>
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
            <option key={location._id} value={location._id}>
                {location.name}
            </option>
        ))}
</select>

{locations.filter(location => location.isActive).length === 0 && (
    <p style={{ color: "red", fontSize: "13px" }}>
        Please create an active location first.
    </p>
)}

                            <label>Camera Type</label>
                            <select
                                name="type"
                                value={form.type}
                                onChange={handleChange}
                            >
                                <option value="CCTV">CCTV</option>
                                <option value="IP Camera">IP Camera</option>
                                <option value="Webcam">Webcam</option>
                                <option value="Mobile Front Camera">Mobile Front Camera</option>
                                <option value="Mobile Back Camera">Mobile Back Camera</option>
                            </select>

                            <div className="camera-form-actions">
                                <button type="button" onClick={resetForm}>
                                    Cancel
                                </button>
                                <button type="submit">
                                    {editId ? "Update Camera" : "Save Camera"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="camera-table-card">
                    <div className="camera-table-title">
                        <h2>All Cameras</h2>
                        <span>{filteredCameras.length} Cameras</span>
                    </div>

                    {loading ? (
                        <p className="camera-empty">Loading cameras...</p>
                    ) : filteredCameras.length === 0 ? (
                        <p className="camera-empty">No cameras found.</p>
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
                                                <span className={`camera-status ${camera.status}`}>
                                                    {camera.status}
                                                </span>
                                                <span className={`camera-active ${camera.isActive ? "active" : "inactive"}`}>
                                                    {camera.isActive ? "Active" : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="camera-actions">
                                                    <button onClick={() => handleEdit(camera)} title="Edit">
                                                        <Pencil size={16} />
                                                    </button>

                                                    {camera.isActive ? (
                                                        <button onClick={() => handleDeactivate(camera._id)} title="Deactivate">
                                                            <Power size={16} />
                                                        </button>
                                                    ) : (
                                                        <button onClick={() => handleActivate(camera._id)} title="Activate">
                                                            <Power size={16} />
                                                        </button>
                                                    )}

                                                    <button onClick={() => handleDelete(camera._id)} title="Delete">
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
        </DashboardLayout>
    );
}

export default Cameras;
