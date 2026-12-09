
import { useEffect, useState } from "react";

import {
    Camera,
    Users,
    Bell,
    Activity,
    RefreshCw
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function SecurityDashboard() {
    const [stats, setStats] = useState({
        currentCrowd: "—",
        onlineCameras: "—",
        activeAlerts: "—"
    });

    const [loading, setLoading] = useState(true);

    const getList = (data, keys) => {
        if (Array.isArray(data)) return data;

        for (const key of keys) {
            if (Array.isArray(data?.[key])) {
                return data[key];
            }
        }

        return [];
    };

    const fetchDashboardData = async () => {
        try {
            const [cameraRes, crowdRes, alertRes] =
                await Promise.all([
                    API.get("/cameras"),
                    API.get("/crowd"),
                    API.get("/alerts")
                ]);

            const cameras = getList(
                cameraRes.data,
                ["cameras", "data"]
            );

            const crowds = getList(
                crowdRes.data,
                ["crowd", "records", "crowdRecords", "data"]
            );

            const alerts = getList(
                alertRes.data,
                ["alerts", "data"]
            );

            const onlineCameras = cameras.filter(
                camera =>
                    camera.status === "online" &&
                    camera.isActive !== false
            ).length;

            const activeAlerts = alerts.filter(
                alert => !alert.isRead
            ).length;

            const sortedCrowds = [...crowds].sort(
                (a, b) =>
                    new Date(b.recordedAt || b.createdAt) -
                    new Date(a.recordedAt || a.createdAt)
            );

            const currentCrowd =
                sortedCrowds.length > 0
                    ? sortedCrowds[0].personCount ?? 0
                    : 0;

            setStats({
                currentCrowd,
                onlineCameras,
                activeAlerts
            });

        } catch (error) {
            console.error(
                "Security Dashboard Error:",
                error.response?.data || error.message
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();

        const interval = setInterval(
            fetchDashboardData,
            5000
        );

        return () => clearInterval(interval);
    }, []);

    const statCards = [
        {
            title: "Current Crowd",
            value: stats.currentCrowd,
            icon: Users
        },
        {
            title: "Online Cameras",
            value: stats.onlineCameras,
            icon: Camera
        },
        {
            title: "Active Alerts",
            value: stats.activeAlerts,
            icon: Bell
        },
        {
            title: "Monitoring Status",
            value: "Ready",
            icon: Activity
        }
    ];

    return (
        <DashboardLayout role="security">

            <div className="welcome-section">
                <div>
                    <h1>Security Monitoring</h1>
                    <p>
                        Monitor crowd activity and location safety.
                    </p>
                </div>

                
            </div>

            <div className="stats-grid">

                {statCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div className="stat-card" key={item.title}>

                            <div className="stat-icon">
                                <Icon size={23} />
                            </div>

                            <p>{item.title}</p>

                            <h2>
                                {loading ? "Loading..." : item.value}
                            </h2>

                        </div>
                    );
                })}

            </div>

            <div className="dashboard-panel">

                <div className="panel-heading">
                    <h3>Live Crowd Monitoring</h3>
                    <Activity />
                </div>

                <p>
                    Latest recorded crowd count:
                    {" "}
                    {loading ? "Loading..." : stats.currentCrowd}
                </p>

                <small>
                    Dashboard data refreshes every 5 seconds.
                </small>

            </div>

        </DashboardLayout>
    );
}

export default SecurityDashboard;
