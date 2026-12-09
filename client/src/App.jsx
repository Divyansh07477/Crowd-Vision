
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import MobileCamera from "./pages/MobileCamera";
import { Toaster } from "react-hot-toast";
import Cameras from "./pages/Cameras";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import SecurityDashboard from "./pages/SecurityDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Locations from "./pages/Locations";
import LiveMonitoring from "./pages/LiveMonitoring";
import Alerts from "./pages/Alerts";
import Analytics from "./pages/Analytics";
import Home from "./pages/Home";
function App() {
    return (
     
            <BrowserRouter>
                <Toaster position="top-right" />

                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                      <Route
    path="/admin/locations"
    element={
        <ProtectedRoute allowedRole="admin">
            <Locations />
        </ProtectedRoute>
    }
/>

<Route
    path="/admin/analytics"
    element={
        <ProtectedRoute allowedRole="admin">
            <Analytics />
        </ProtectedRoute>
    }
/>
<Route
    path="/admin/alerts"
    element={
        <ProtectedRoute allowedRole="admin">
            <Alerts />
        </ProtectedRoute>
    }
/>

<Route
    path="/security/alerts"
    element={
        <ProtectedRoute allowedRole="security">
            <Alerts />
        </ProtectedRoute>
    }
/>
<Route
    path="/security/monitoring"
    element={
        <ProtectedRoute allowedRole="security">
            <LiveMonitoring />
        </ProtectedRoute>
    }
/>

<Route
    path="/mobile-camera"
    element={
        <ProtectedRoute allowedRole="admin">
            <MobileCamera />
        </ProtectedRoute>
    }
/>

<Route
    path="/admin/monitoring"
    element={
        <ProtectedRoute allowedRole="admin">
            <LiveMonitoring />
        </ProtectedRoute>
    }
/>

<Route
    path="/security/cameras"
    element={
        <ProtectedRoute allowedRole="security">
            <Cameras />
        </ProtectedRoute>
    }
/>
<Route
    path="/admin/cameras"
    element={
        <ProtectedRoute allowedRole="admin">
            <Cameras />
        </ProtectedRoute>
    }
/>
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute allowedRole="admin">
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/security"
                        element={
                            <ProtectedRoute allowedRole="security">
                                <SecurityDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
            </BrowserRouter>
       
    );
}

export default App;
