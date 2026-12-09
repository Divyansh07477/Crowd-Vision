import { NavLink, Link, useNavigate } from "react-router-dom";

import {
    MapPin,
    Camera,
    Bell,
    BarChart3,
    ShieldCheck,
    LogOut,
    Activity,
    Home
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function DashboardLayout({ children, role }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const currentRole = role || user?.role;

    const adminLinks = [
        { name: "Home", path: "/admin", icon: Home },
        { name: "Locations", path: "/admin/locations", icon: MapPin },
        { name: "Cameras", path: "/admin/cameras", icon: Camera },
        { name: "Analytics", path: "/admin/analytics", icon: BarChart3 },
        { name: "Alerts", path: "/admin/alerts", icon: Bell },
        {
    name: "Live Monitoring",
    path: "/admin/monitoring",
    icon: Activity
}
    ];

    const securityLinks = [
        { name: "Home", path: "/security", icon: Home },
        { name: "Live Monitoring", path: "/security/monitoring", icon: Activity },
        { name: "Cameras", path: "/security/cameras", icon: Camera },
        { name: "Alerts", path: "/security/alerts", icon: Bell }
    ];

    const links = currentRole === "admin"
        ? adminLinks
        : securityLinks;

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="dashboard-layout">

            <aside className="sidebar">

                <div className="sidebar-brand">
                    <ShieldCheck size={28} />
                    <h2>CrowdVision</h2>
                </div>

                <p className="sidebar-label">MAIN MENU</p>

                <nav className="sidebar-nav">
                    {links.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/admin" || item.path === "/security"}
                                className={({ isActive }) =>
                                    isActive ? "nav-link active" : "nav-link"
                                }
                            >
                                <Icon size={19} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>
<Link to="/" className="back-home-sidebar">
    <Home size={19} />
    <span>Back to Home</span>
</Link>

            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">

                    <div>
                        <h3>
                            {currentRole === "admin"
                                ? "Admin Panel"
                                : "Security Panel"}
                        </h3>

                        <p>Smart Crowd Monitoring System</p>
                    </div>

                    <div className="profile-info">

                        <div className="profile-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div>
                            <strong>{user?.name || "User"}</strong>
                            <span>{currentRole}</span>
                        </div>

                    </div>

                </header>

                <section className="dashboard-content">
                    {children}
                </section>

            </main>

        </div>
    );
}

export default DashboardLayout;
