import { useEffect, useState } from "react";
import { Plus, MapPin, Edit, Power, X, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

const emptyForm = {
    name: "",
    type: "University",
    address: "",
    capacity: ""
};

function Locations() {
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [confirmId, setConfirmId] = useState(null);
    const [deactivating, setDeactivating] = useState(false);
    const [form, setForm] = useState(emptyForm);

    const fetchLocations = async () => {
        try {
            const response = await API.get("/locations");
            setLocations(response.data.locations || []);
        } catch (error) {
            toast.error(error.response?.data?.message || "Locations load failed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLocations();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const closeForm = () => {
        setShowForm(false);
        setEditId(null);
        setForm(emptyForm);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const data = {
                ...form,
                capacity: Number(form.capacity)
            };

            if (editId) {
                await API.put(`/locations/${editId}`, data);
                toast.success("Location updated successfully");
            } else {
                await API.post("/locations", data);
                toast.success("Location added successfully");
            }

            closeForm();
            fetchLocations();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Something went wrong"
            );
        }
    };

    const handleEdit = (location) => {
        setEditId(location._id);

        setForm({
            name: location.name,
            type: location.type,
            address: location.address,
            capacity: location.capacity
        });

        setShowForm(true);
    };

    // confirmId state se ID leta hai (button seedha setConfirmId karta hai)
    const handleDeactivate = async () => {
        try {
            setDeactivating(true);

            await API.patch(`/locations/${confirmId}/deactivate`);

            toast.success("Location deactivated successfully");
            setConfirmId(null);
            fetchLocations();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Deactivation failed"
            );
        } finally {
            setDeactivating(false);
        }
    };

    const handleActivate = async (id) => {
        try {
            await API.patch(`/locations/${id}/activate`);
            toast.success("Location activated successfully");
            fetchLocations();
        } catch (error) {
            toast.error(error.response?.data?.message || "Activation failed");
        }
    };

// delete ka he 
const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to permanently delete this location?"
    );

    if (!confirmDelete) return;

    try {
        await API.delete(`/locations/${id}`);

        toast.success("Location deleted successfully");
        fetchLocations();

    } catch (error) {
        toast.error(
            error.response?.data?.message || "Location delete failed"
        );
    }
};




    return (
        <DashboardLayout role="admin">

            <div className="welcome-section">
                <div>
                    <h1>Locations Management</h1>
                    <p>Manage all your monitoring locations.</p>
                </div>

                <button
                    className="add-location-btn"
                    onClick={() => {
                        setEditId(null);
                        setForm(emptyForm);
                        setShowForm(true);
                    }}
                >
                    <Plus size={18} />
                    Add Location
                </button>
            </div>

            <div className="locations-grid">
                {loading ? (
                    <p>Loading locations...</p>
                ) : locations.length === 0 ? (
                    <p>No locations found.</p>
                ) : (
                    locations.map((location) => (
                        <div className="location-card" key={location._id}>

                            <div className="location-card-top">
                                <div className="location-icon">
                                    <MapPin size={24} />
                                </div>

                                <span
                                    className={
                                        location.isActive
                                            ? "location-active"
                                            : "location-inactive"
                                    }
                                >
                                    {location.isActive ? "Active" : "Inactive"}
                                </span>
                            </div>

                            <h3>{location.name}</h3>
                            <p>{location.type}</p>
                            <p>{location.address}</p>

                            <div className="location-capacity">
                                <strong>Capacity: {location.capacity}</strong>
                            </div>

                           <div className="location-actions">

    <button onClick={() => handleEdit(location)}>
        <Edit size={16} />
        Edit
    </button>

    {location.isActive ? (
        <button onClick={() => setConfirmId(location._id)}>
            <Power size={16} />
            Deactivate
        </button>
    ) : (
        <button onClick={() => handleActivate(location._id)}>
            <Power size={16} />
            Activate
        </button>
    )}

    <button
        className="delete-location-btn"
        onClick={() => handleDelete(location._id)}
    >
        <Trash2 size={16} />
        Delete
    </button>

</div>

                        </div>
                    ))
                )}
            </div>

            {/* ADD / EDIT POPUP */}
            {showForm && (
                <div className="modal-overlay" onClick={closeForm}>
                    <div
                        className="location-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <div>
                                <h2>{editId ? "Edit Location" : "Add Location"}</h2>
                                <p>Manage your monitoring location details</p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeForm}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="location-form">

                            <label>Location Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter location name"
                                required
                            />

                            <label>Location Type</label>
                            <select
                                name="type"
                                value={form.type}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Location Type</option>
                                <option value="University">University</option>
                                <option value="Mall">Mall</option>
                                <option value="Hospital">Hospital</option>
                                <option value="Station">Station</option>
                                <option value="Events">Events</option>
                                <option value="Airport">Airport</option>
                                <option value="Other">Other</option>
                            </select>

                            <label>Address</label>
                            <input
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                placeholder="Enter address"
                                required
                            />

                            <label>Maximum Capacity</label>
                            <input
                                type="number"
                                name="capacity"
                                value={form.capacity}
                                onChange={handleChange}
                                placeholder="Enter capacity"
                                min="1"
                                required
                            />

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                                <button type="submit" className="add-location-btn">
                                    {editId ? "Save Changes" : "Create Location"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DEACTIVATE CONFIRMATION POPUP */}
            {confirmId && (
                <div className="modal-overlay">
                    <div className="confirm-modal">

                        <div className="confirm-icon">
                            <Power size={27} />
                        </div>

                        <h2>Deactivate Location?</h2>

                        <p>
                            Are you sure you want to deactivate this location?
                            This location will no longer be available for active monitoring.
                        </p>

                        <div className="modal-actions">
                            <button
                                className="cancel-btn"
                                disabled={deactivating}
                                onClick={() => setConfirmId(null)}
                            >
                                Cancel
                            </button>

                            <button
                                className="confirm-deactivate-btn"
                                disabled={deactivating}
                                onClick={handleDeactivate}
                            >
                                {deactivating ? "Deactivating..." : "Yes, Deactivate"}
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </DashboardLayout>
    );
}

export default Locations;