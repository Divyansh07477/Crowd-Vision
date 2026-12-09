import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
    MapPin,
    Camera,
    Bell,
    Users,
    Activity,
    BarChart3,
    TrendingUp,
    AlertTriangle,
    AlertCircle,
    ShieldCheck
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function AdminDashboard() {

    const [stats, setStats] = useState([
        { title: "Total Locations", value: "—", icon: MapPin },
        { title: "Total Cameras", value: "—", icon: Camera },
        { title: "Online Cameras", value: "—", icon: Activity },
        { title: "Offline Cameras", value: "—", icon: Camera },
        { title: "Current Crowd", value: "—", icon: Users },
        { title: "Today's Crowd Records", value: "—", icon: TrendingUp },
        { title: "Active Alerts", value: "—", icon: Bell },
        { title: "Critical Alerts", value: "—", icon: AlertTriangle },
        { title: "Warning Alerts", value: "—", icon: AlertCircle },
        { title: "Total Security Staff", value: "—", icon: ShieldCheck },
        { title: "Average Crowd", value: "—", icon: BarChart3 },
        { title: "System Status", value: "Online", icon: Activity }
    ]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [locationRes, cameraRes, crowdRes, alertRes] =
                    await Promise.all([
                        API.get("/locations"),
                        API.get("/cameras"),
                        API.get("/crowd"),
                        API.get("/alerts")
                    ]);

                const getList = (response, keys) => {
                    const data = response.data;

                    for (const key of keys) {
                        if (Array.isArray(data[key])) return data[key];
                    }

                    return [];
                };

                const locations = getList(locationRes, ["locations"]);
                const cameras = getList(cameraRes, ["cameras"]);
                const crowds = getList(crowdRes, ["crowds", "records", "crowdData"]);
                const alerts = getList(alertRes, ["alerts"]);

                const onlineCameras = cameras.filter(
                    camera => camera.status === "online"
                ).length;

                const offlineCameras = cameras.length - onlineCameras;

                const criticalAlerts = alerts.filter(
                    alert => alert.alertType === "critical"
                ).length;

                const warningAlerts = alerts.filter(
                    alert => alert.alertType === "warning"
                ).length;

                const unreadAlerts = alerts.filter(
                    alert => !alert.isRead
                ).length;

                // Crowd records newest-first hone chahiye.
                const latestCrowd = crowds.length
                    ? crowds.reduce((latest, current) =>
                        new Date(current.recordedAt) >
                        new Date(latest.recordedAt) ? current : latest
                    )
                    : null;

                const averageCrowd = crowds.length
                    ? Math.round(
                        crowds.reduce(
                            (total, item) => total + item.personCount, 0
                        ) / crowds.length
                    )
                    : 0;

                const today = new Date().toDateString();

                const todayRecords = crowds.filter(
                    item => new Date(item.recordedAt).toDateString() === today
                ).length;

                setStats([
                    { title: "Total Locations", value: locations.length, icon: MapPin },
                    { title: "Total Cameras", value: cameras.length, icon: Camera },
                    { title: "Online Cameras", value: onlineCameras, icon: Activity },
                    { title: "Offline Cameras", value: offlineCameras, icon: Camera },
                    { title: "Current Crowd", value: latestCrowd?.personCount ?? 0, icon: Users },
                    { title: "Today's Crowd Records", value: todayRecords, icon: TrendingUp },
                    { title: "Active Alerts", value: unreadAlerts, icon: Bell },
                    { title: "Critical Alerts", value: criticalAlerts, icon: AlertTriangle },
                    { title: "Warning Alerts", value: warningAlerts, icon: AlertCircle },
                    { title: "Total Security Staff", value: "—", icon: ShieldCheck },
                    { title: "Average Crowd", value: averageCrowd, icon: BarChart3 },
                    { title: "System Status", value: "Online", icon: Activity }
                ]);

            } catch (error) {
                console.error(
                    "Dashboard API Error:",
                    error.response?.data || error.message
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <DashboardLayout role="admin">

            <div className="welcome-section">
                <div>
                    <h1>Welcome to CrowdVision</h1>
                    <p>Manage your complete crowd monitoring system.</p>
                </div>
               
            </div>



            {loading && <p>Loading dashboard data...</p>}

            <div className="stats-grid">
                {stats.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div className="stat-card" key={item.title}>
                            <div className="stat-icon">
                                <Icon size={23} />
                            </div>

                            <p>{item.title}</p>
                            <h2>{item.value}</h2>
                        </div>
                    );
                })}
            </div>

            {/* <div className="dashboard-panel">
                <div className="panel-heading">
                    <h3>System Overview</h3>
                    <TrendingUp />
                </div>

                <p>
                    CrowdVision dashboard is connected to the backend.
                </p>
            </div> */}

        </DashboardLayout>
    );
}

export default AdminDashboard;
