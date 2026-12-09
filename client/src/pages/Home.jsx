import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    Activity,
    Camera,
    BarChart3,
    ArrowRight,
    Users,
    Shield,
    Zap,
    ChevronDown,
    LayoutDashboard,
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
function Home() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [dropdownOpen, setDropdownOpen] = useState(false);

    const dashboardPath =
        user?.role === "admin" ? "/admin" : "/security";

    const dashboardName =
        user?.role === "admin"
            ? "Admin Dashboard"
            : "Security Dashboard";

            
    return (
        <div className="home-page">

            {/* Navbar */}
            <nav className="home-navbar">

                <Link to="/" className="home-logo">
                    <ShieldCheck size={32} />
                    <span>CrowdVision</span>
                </Link>
<div className="home-nav-buttons">

    {!user ? (
        <>
            <Link to="/login" className="home-login-btn">
                Login
            </Link>

            <Link to="/register" className="home-register-btn">
                Register
            </Link>
        </>
    ) : (
        <div className="user-dropdown">

            <button
                className="user-dropdown-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
            >
                <span className="user-avatar">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                </span>

                <span>{user.name || "User"}</span>

                <ChevronDown size={17} />
            </button>

            {dropdownOpen && (
                <div className="user-dropdown-menu">

                    <div className="dropdown-user-info">
                        <strong>{user.name || "User"}</strong>
                        <small>{user.role}</small>
                    </div>

                    <Link
                        to={dashboardPath}
                        onClick={() => setDropdownOpen(false)}
                    >
                        <LayoutDashboard size={18} />
                        {dashboardName}
                    </Link>

                    <button
                        onClick={() => {
                            logout();
                            setDropdownOpen(false);
                        }}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                </div>
            )}

        </div>
    )}

</div>

            </nav>

            {/* Hero Section */}
            <section className="home-hero">

                <div className="home-hero-content">

                    <div className="home-tagline">
                        <Activity size={16} />
                        Smart Crowd Monitoring System
                    </div>

                    <h1>
                        See the Crowd.
                        <span> Sense the Flow.</span>
                        Stay Safe.
                    </h1>

                    <p>
                        Monitor crowd activities, track people in real time
                        and manage crowded locations with intelligent
                        monitoring technology.
                    </p>

                    <div className="home-hero-buttons">
                        <Link to="/login" className="home-get-started">
                            Get Started
                            <ArrowRight size={19} />
                        </Link>

                        <Link to="/register" className="home-explore-btn">
                            Create Account
                        </Link>
                    </div>

                    <div className="home-trust">
                        <div>
                            <Shield size={19} />
                            <span>Smart Monitoring</span>
                        </div>

                        <div>
                            <Zap size={19} />
                            <span>Live Updates</span>
                        </div>

                        <div>
                            <Users size={19} />
                            <span>Crowd Insights</span>
                        </div>
                    </div>

                </div>

                {/* Dashboard Preview */}
                <div className="home-visual">

                    <div className="home-preview-card">

                        <div className="preview-header">
                            <div>
                                <span className="preview-dot"></span>
                                LIVE MONITORING
                            </div>
                            <Activity size={20} />
                        </div>

                        <div className="preview-camera">
                            <Camera size={65} />
                            <span>Camera Monitoring Preview</span>
                            <small>Connect your camera to start monitoring</small>
                        </div>

                        <div className="preview-stats">

                            <div>
                                <Users size={20} />
                                <p>People Count</p>
                                <h3>Live Tracking</h3>
                            </div>

                            <div>
                                <BarChart3 size={20} />
                                <p>Analytics</p>
                                <h3>Smart Insights</h3>
                            </div>

                        </div>

                    </div>

                    <div className="home-floating-icon">
                        <ShieldCheck size={27} />
                    </div>

                </div>

            </section>

            {/* Features */}
            <section className="home-features">

                <div className="home-section-heading">
                    <span>OUR FEATURES</span>
                    <h2>Smarter Crowd Management</h2>
                    <p>Everything you need to monitor and manage crowded spaces.</p>
                </div>

                <div className="home-feature-grid">

                    <div className="home-feature-card">
                        <Camera size={28} />
                        <h3>Camera Monitoring</h3>
                        <p>Monitor connected cameras from a centralized dashboard.</p>
                    </div>

                    <div className="home-feature-card">
                        <Users size={28} />
                        <h3>Crowd Detection</h3>
                        <p>Track crowd levels and monitor people counts.</p>
                    </div>

                    <div className="home-feature-card">
                        <BarChart3 size={28} />
                        <h3>Analytics</h3>
                        <p>Understand crowd patterns through visual analytics.</p>
                    </div>

                    <div className="home-feature-card">
                        <ShieldCheck size={28} />
                        <h3>Smart Alerts</h3>
                        <p>Get alerts when crowd levels reach configured limits.</p>
                    </div>

                </div>

            </section>

           
{/* Premium Footer */}
<footer className="home-footer">

    <div className="footer-main">

        {/* Brand */}
        <div className="footer-brand">
            <Link to="/" className="home-logo">
                <ShieldCheck size={32} />
                <span>CrowdVision</span>
            </Link>

            <p>
                Intelligent crowd monitoring for safer spaces.
                Monitor crowd activity, understand movement
                and make smarter safety decisions.
            </p>

            <div className="footer-status">
                <span className="footer-status-dot"></span>
                Smart Crowd Monitoring System
            </div>
        </div>

        {/* Quick Links */}
        <div className="footer-column">
            <h3>Quick Links</h3>
            <Link to="/">Home</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Create Account</Link>
            {user && (
                <Link to={dashboardPath}>{dashboardName}</Link>
            )}
        </div>

        {/* Features */}
        <div className="footer-column">
            <h3>Our Features</h3>
            <span>Live Camera Monitoring</span>
            <span>Crowd Detection</span>
            <span>Smart Alerts</span>
            <span>Crowd Analytics</span>
        </div>

        {/* About */}
        <div className="footer-column footer-about">
            <h3>Our Mission</h3>
            <p>
                Making crowded places safer through
                intelligent monitoring and real-time
                crowd insights.
            </p>
        </div>

    </div>

<div className="footer-bottom">
    <p>© 2026 CrowdVision. All rights reserved.</p>

    <p>
        See the Crowd. Sense the Flow. Stay Safe.
    </p>

    <p className="footer-credit">
        Developed  by   :<strong>Divyansh Singh</strong>
    </p>
</div>


</footer>

        </div>
    );
}

export default Home;
