import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Home from "./Home"; // apne Home page ka sahi path/naam yahan likho

const css = `
.am-page { position: relative; height: 100vh; overflow: hidden; background: #f3f0ff; }
.am-bg { height: 100%; overflow: hidden; filter: blur(7px); transform: scale(1.03); pointer-events: none; user-select: none; }
.am-overlay { position: fixed; inset: 0; z-index: 1000; display: flex; overflow-y: auto; padding: 20px; background: rgba(36, 27, 61, 0.35); }
.am-card { width: 100%; max-width: 470px; margin: auto; padding: 38px 40px; text-align: center; background: rgba(255, 255, 255, 0.96); border-radius: 28px; box-shadow: 0 25px 70px rgba(36, 27, 61, 0.3); }
.am-card h1 { font-size: 34px; color: #29243e; }
.am-card h1 span, .am-card a { color: #7650d8; }
.am-sub { margin: 6px 0 28px; color: #827b98; }
.am-field { display: block; margin-bottom: 20px; text-align: left; font-size: 14px; font-weight: 600; color: #37304f; }
.am-input { display: flex; align-items: center; gap: 12px; margin-top: 8px; padding: 0 16px; height: 56px; color: #8c849d; background: #f4f1ff; border: 1px solid #e2dcef; border-radius: 13px; }
.am-input:focus-within { border-color: #7650d8; box-shadow: 0 0 0 3px rgba(118, 80, 216, 0.15); }
.am-input input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 15px; color: #29243e; }
.am-input button { display: flex; border: 0; background: none; color: inherit; cursor: pointer; }
.am-submit { width: 100%; height: 56px; margin-top: 6px; border: 0; border-radius: 13px; background: #7650d8; color: #fff; font-size: 16px; font-weight: 700; cursor: pointer; box-shadow: 0 10px 24px rgba(118, 80, 216, 0.3); }
.am-submit:disabled { opacity: 0.6; cursor: not-allowed; }
.am-switch { margin: 22px 0 18px; font-size: 14px; color: #777; }
.am-card a { font-weight: 600; text-decoration: none; }
.am-card a.am-back { font-weight: 400; font-size: 14px; color: #777; }
@media (max-width: 480px) { .am-card { padding: 30px 22px; } }
`;

function AuthLayout({ title, accent, subtitle, children }) {
    return (
        <div className="am-page">
            <style>{css}</style>
            {/* peeche blur hua Home page, click/Tab band */}
            <div className="am-bg" aria-hidden="true" ref={(el) => el && (el.inert = true)}>
                <Home />
            </div>

            <div className="am-overlay">
                <div className="am-card">
                    <h1>{title} <span>{accent}</span></h1>
                    <p className="am-sub">{subtitle}</p>
                    {children}
                    <Link to="/" className="am-back">← Back to Home</Link>
                </div>
            </div>
        </div>
    );
}

function Field({ label, icon: Icon, type = "text", ...props }) {
    const [show, setShow] = useState(false);
    const isPassword = type === "password";

    return (
        <label className="am-field">
            {label}
            <span className="am-input">
                <Icon size={18} />
                <input type={isPassword && show ? "text" : type} required {...props} />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShow(!show)}
                        aria-label={show ? "Hide password" : "Show password"}
                    >
                        {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </span>
        </label>
    );
}

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            await login(email, password);
            toast.success("Login Successful!");
            navigate("/");
        } catch (error) {
            toast.error(error.response?.data?.message || "Login Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="Welcome" accent="Back" subtitle="Sign in to CrowdVision">
            <form onSubmit={handleSubmit}>
                <Field label="Email Address" icon={Mail} type="email" placeholder="Enter email"
                    value={email} onChange={(e) => setEmail(e.target.value)} />
                <Field label="Password" icon={Lock} type="password" placeholder="Enter password"
                    value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="submit" className="am-submit" disabled={loading}>
                    {loading ? "Please Wait..." : "Log In"}
                </button>
            </form>
            <p className="am-switch">Don't have an account? <Link to="/register">Register</Link></p>
        </AuthLayout>
    );
}

export default Login;