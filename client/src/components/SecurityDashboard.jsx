
import {
    Camera,
    Users,
    Bell,
    Activity
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";

function SecurityDashboard() {
    const stats = [
        { title: "Current Crowd", value: "—", icon: Users },
        { title: "Online Cameras", value: "—", icon: Camera },
        { title: "Active Alerts", value: "—", icon: Bell },
        { title: "Monitoring Status", value: "Ready", icon: Activity }
    ];

    return (
        <DashboardLayout role="security">
            <div className="welcome-section">
                <div>
                    <h1>Security Monitoring</h1>
                    <p>Monitor crowd activity and location safety.</p>
                </div>
                <span className="status-badge">
                    <span className="status-dot"></span>
                    Monitoring Panel
                </span>
            </div>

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

            <div className="dashboard-panel monitoring-panel">
                <div className="panel-heading">
                    <h3>Live Crowd Monitoring</h3>
                    <Activity size={21} />
                </div>

                <div className="empty-state">
                    <Camera size={42} />
                    <h3>Camera Monitoring</h3>
                    <p>Camera feeds and live crowd counts will appear here.</p>
                </div>
            </div>
        </DashboardLayout>
    );
}

export default SecurityDashboard;
