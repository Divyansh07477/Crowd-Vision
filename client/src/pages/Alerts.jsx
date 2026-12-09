
import { useEffect, useState } from "react";
import {
    Bell,
    AlertTriangle,
    ShieldAlert,
    CheckCircle,
    MapPin,
    Camera,
    Check,
    RefreshCw
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function Alerts() {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    const fetchAlerts = async () => {
        try {
            const response = await API.get("/alerts");
            setAlerts(response.data.alerts || []);
        } catch (error) {
            console.error("Alerts Error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    const markAsRead = async (id) => {
        try {
            await API.patch(`/alerts/${id}/read`);
            setAlerts(prev =>
                prev.map(alert =>
                    alert._id === id
                        ? { ...alert, isRead: true }
                        : alert
                )
            );
        } catch (error) {
            console.error("Mark as read failed:", error);
        }
    };

    const filteredAlerts = alerts.filter(alert => {
        if (filter === "warning") return alert.alertType === "warning";
        if (filter === "critical") return alert.alertType === "critical";
        if (filter === "unread") return !alert.isRead;
        return true;
    });

    const criticalCount = alerts.filter(
        alert => alert.alertType === "critical"
    ).length;

    const warningCount = alerts.filter(
        alert => alert.alertType === "warning"
    ).length;

    const unreadCount = alerts.filter(
        alert => !alert.isRead
    ).length;

    return (
        <DashboardLayout>
            <div className="camera-page">

                <div className="camera-header">
                    <div>
                        <h1>Alerts Management</h1>
                        <p>Monitor crowd warnings and critical alerts.</p>
                    </div>

                    <button
                        className="camera-add-btn"
                        onClick={fetchAlerts}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                <div className="camera-stats">

                    <div className="camera-stat-card">
                        <Bell />
                        <div>
                            <h2>{alerts.length}</h2>
                            <p>Total Alerts</p>
                        </div>
                    </div>

                    <div className="camera-stat-card">
                        <ShieldAlert />
                        <div>
                            <h2>{criticalCount}</h2>
                            <p>Critical Alerts</p>
                        </div>
                    </div>

                    <div className="camera-stat-card">
                        <AlertTriangle />
                        <div>
                            <h2>{warningCount}</h2>
                            <p>Warning Alerts</p>
                        </div>
                    </div>

                </div>

                <div className="camera-toolbar">
                    <div className="alert-filters">
                        {[
                            { value: "all", label: "All Alerts" },
                            { value: "critical", label: "Critical" },
                            { value: "warning", label: "Warning" },
                            { value: "unread", label: `Unread (${unreadCount})` }
                        ].map(item => (
                            <button
                                key={item.value}
                                className={filter === item.value ? "active" : ""}
                                onClick={() => setFilter(item.value)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="alert-list">

                    {loading ? (
                        <p className="camera-empty">Loading alerts...</p>
                    ) : filteredAlerts.length === 0 ? (
                        <div className="alert-empty">
                            <CheckCircle size={42} />
                            <h3>No Alerts Found</h3>
                            <p>There are no alerts in this category.</p>
                        </div>
                    ) : (
                        filteredAlerts.map(alert => (
                            <div
                                className={`alert-card ${alert.alertType} ${alert.isRead ? "read" : "unread"}`}
                                key={alert._id}
                            >
                                <div className="alert-icon">
                                    {alert.alertType === "critical"
                                        ? <ShieldAlert size={23} />
                                        : <AlertTriangle size={23} />
                                    }
                                </div>

                                <div className="alert-content">
                                    <div className="alert-title-row">
                                        <h3>{alert.message}</h3>

                                        <span className={`alert-badge ${alert.alertType}`}>
                                            {alert.alertType}
                                        </span>
                                    </div>

                                    <p className="alert-details">
                                        <MapPin size={14} />
                                        {alert.location?.name || "Unknown Location"}
                                    </p>

                                    <p className="alert-details">
                                        <Camera size={14} />
                                        {alert.camera?.name || "Unknown Camera"}
                                    </p>

                                    <p className="alert-crowd">
                                        Crowd: {alert.personCount} / {alert.capacity}
                                    </p>

                                    <small>
                                        {new Date(alert.createdAt).toLocaleString()}
                                    </small>
                                </div>

                                <div className="alert-action">
                                    {alert.isRead ? (
                                        <span className="read-label">
                                            <Check size={15} /> Read
                                        </span>
                                    ) : (
                                        <button onClick={() => markAsRead(alert._id)}>
                                            Mark as Read
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}

                </div>

            </div>
        </DashboardLayout>
    );
}

export default Alerts;
