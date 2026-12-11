
import { useEffect, useState } from "react";
import {
    Plus,
    MapPin,
    Edit,
    Power,
    X,
    Trash2,
    AlertTriangle
} from "lucide-react";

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

    const [form, setForm] = useState(emptyForm);

    // Custom confirmation modal
    const [confirmAction, setConfirmAction] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    // Fetch Locations
    const fetchLocations = async () => {
        try {
            const response = await API.get("/locations");
            setLocations(response.data.locations || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Locations load failed"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLocations();
    }, []);

    // Form Change
    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    // Close Form
    const closeForm = () => {
        setShowForm(false);
        setEditId(null);
        setForm({ ...emptyForm });
    };

    // Add / Update Location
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
            await fetchLocations();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );
        }
    };

    // Edit Location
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

    // Open Confirmation
    const openConfirmModal = (type, location) => {
        setConfirmAction({
            type,
            id: location._id,
            name: location.name
        });
    };

    // Confirm Delete / Deactivate
    const handleConfirmAction = async () => {
        if (!confirmAction || actionLoading) return;

        try {
            setActionLoading(true);

            if (confirmAction.type === "delete") {
                await API.delete(`/locations/${confirmAction.id}`);
                toast.success("Location deleted successfully");
            } else {
                await API.patch(
                    `/locations/${confirmAction.id}/deactivate`
                );
                toast.success("Location deactivated successfully");
            }

            setConfirmAction(null);
            await fetchLocations();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Location operation failed"
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Activate Location
    const handleActivate = async (id) => {
        try {
            await API.patch(`/locations/${id}/activate`);

            toast.success("Location activated successfully");

            await fetchLocations();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Activation failed"
            );
        }
    };

    return (
        <DashboardLayout role="admin">

            {/* Component CSS */}
            <style>{`
                .location-confirm-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(12, 8, 25, 0.72);
                    backdrop-filter: blur(6px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 99999;
                    padding: 20px;
                    animation: locationFade 0.2s ease;
                }

                .location-confirm-modal {
                    position: relative;
                    width: 100%;
                    max-width: 430px;
                    background: #fff;
                    padding: 32px;
                    border-radius: 20px;
                    text-align: center;
                    box-shadow: 0 25px 80px rgba(0,0,0,.3);
                    animation: locationAppear .25s ease;
                }

                @keyframes locationFade {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes locationAppear {
                    from {
                        opacity: 0;
                        transform: translateY(18px) scale(.96);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                .location-confirm-icon {
                    width: 68px;
                    height: 68px;
                    margin: 0 auto 18px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .location-confirm-icon.delete {
                    background: #fee2e2;
                    color: #dc2626;
                }

                .location-confirm-icon.deactivate {
                    background: #ede9fe;
                    color: #6d28d9;
                }

                .location-confirm-close {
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
                }

                .location-confirm-close:hover {
                    background: #f3f0f8;
                }

                .location-confirm-modal h2 {
                    color: #21183b;
                    font-size: 23px;
                    margin: 0 0 12px;
                }

                .location-confirm-modal p {
                    color: #6b6478;
                    font-size: 14px;
                    line-height: 1.7;
                    margin: 0;
                }

                .location-confirm-modal strong {
                    color: #30264d;
                }

                .location-confirm-warning {
                    background: #fff1f2;
                    color: #be123c !important;
                    padding: 12px;
                    border-radius: 10px;
                    margin-top: 16px !important;
                }

                .location-confirm-info {
                    background: #f5f3ff;
                    color: #6d28d9 !important;
                    padding: 12px;
                    border-radius: 10px;
                    margin-top: 16px !important;
                }

                .location-confirm-actions {
                    display: flex;
                    gap: 12px;
                    margin-top: 25px;
                }

                .location-confirm-actions button {
                    flex: 1;
                    padding: 13px;
                    border-radius: 10px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    border: none;
                    transition: .2s ease;
                }

                .location-confirm-cancel {
                    background: #f1eff5;
                    color: #403751;
                }

                .location-confirm-submit.delete {
                    background: #dc2626;
                    color: #fff;
                }

                .location-confirm-submit.delete:hover {
                    background: #b91c1c;
                }

                .location-confirm-submit.deactivate {
                    background: #6d28d9;
                    color: #fff;
                }

                .location-confirm-submit.deactivate:hover {
                    background: #5b21b6;
                }

                .location-confirm-actions button:disabled,
                .location-confirm-close:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                @media(max-width:480px) {
                    .location-confirm-modal {
                        padding: 28px 20px;
                    }

                    .location-confirm-actions {
                        flex-direction: column;
                    }
                }
            `}</style>

            {/* Page Header */}
            <div className="welcome-section">
                <div>
                    <h1>Locations Management</h1>
                    <p>Manage all your monitoring locations.</p>
                </div>

                <button
                    className="add-location-btn"
                    onClick={() => {
                        setEditId(null);
                        setForm({ ...emptyForm });
                        setShowForm(true);
                    }}
                >
                    <Plus size={18} />
                    Add Location
                </button>
            </div>

            {/* Locations Grid */}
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
                                <strong>
                                    Capacity: {location.capacity}
                                </strong>
                            </div>

                            <div className="location-actions">

                                <button
                                    onClick={() => handleEdit(location)}
                                >
                                    <Edit size={16} />
                                    Edit
                                </button>

                                {location.isActive ? (
                                    <button
                                        onClick={() =>
                                            openConfirmModal(
                                                "deactivate",
                                                location
                                            )
                                        }
                                    >
                                        <Power size={16} />
                                        Deactivate
                                    </button>
                                ) : (
                                    <button
                                        onClick={() =>
                                            handleActivate(location._id)
                                        }
                                    >
                                        <Power size={16} />
                                        Activate
                                    </button>
                                )}

                                <button
                                    className="delete-location-btn"
                                    onClick={() =>
                                        openConfirmModal(
                                            "delete",
                                            location
                                        )
                                    }
                                >
                                    <Trash2 size={16} />
                                    Delete
                                </button>

                            </div>

                        </div>
                    ))
                )}

            </div>

            {/* Add / Edit Location Form */}
            {showForm && (
                <div
                    className="modal-overlay"
                    onClick={closeForm}
                >
                    <div
                        className="location-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="modal-header">
                            <div>
                                <h2>
                                    {editId
                                        ? "Edit Location"
                                        : "Add Location"}
                                </h2>
                                <p>
                                    Manage your monitoring location details
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeForm}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="location-form"
                        >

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

                                <button
                                    type="submit"
                                    className="add-location-btn"
                                >
                                    {editId
                                        ? "Save Changes"
                                        : "Create Location"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* Custom Delete / Deactivate Modal */}
            {confirmAction && (
                <div
                    className="location-confirm-overlay"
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
                        className="location-confirm-modal"
                        role="dialog"
                        aria-modal="true"
                    >

                        <div
                            className={`location-confirm-icon ${confirmAction.type}`}
                        >
                            {confirmAction.type === "delete" ? (
                                <Trash2 size={28} />
                            ) : (
                                <Power size={28} />
                            )}
                        </div>

                        <button
                            type="button"
                            className="location-confirm-close"
                            onClick={() => setConfirmAction(null)}
                            disabled={actionLoading}
                            aria-label="Close"
                        >
                            <X size={20} />
                        </button>

                        <h2>
                            {confirmAction.type === "delete"
                                ? "Delete Location?"
                                : "Deactivate Location?"}
                        </h2>

                        <p>
                            Are you sure you want to{" "}
                            {confirmAction.type === "delete"
                                ? "permanently delete"
                                : "deactivate"}{" "}
                            <strong>{confirmAction.name}</strong>?
                        </p>

                        {confirmAction.type === "delete" && (
                            <p className="location-confirm-warning">
                                <AlertTriangle
                                    size={16}
                                    style={{
                                        verticalAlign: "middle",
                                        marginRight: 5
                                    }}
                                />
                                This action cannot be undone. Make sure no
                                cameras or important records depend on this
                                location.
                            </p>
                        )}

                        {confirmAction.type === "deactivate" && (
                            <p className="location-confirm-info">
                                This location will no longer be available
                                for active monitoring. You can activate
                                it again later.
                            </p>
                        )}

                        <div className="location-confirm-actions">

                            <button
                                type="button"
                                className="location-confirm-cancel"
                                onClick={() => setConfirmAction(null)}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className={`location-confirm-submit ${confirmAction.type}`}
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

export default Locations;
