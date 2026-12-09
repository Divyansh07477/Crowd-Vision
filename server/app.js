
require("dotenv").config();

console.log("ATLASDB URL LOADED:", !!process.env.ATLASDB_URL);

// =====================================================
// IMPORTS
// =====================================================

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const http = require("http");

const initializeSocket = require("./socket/socket");

// Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const locationRoutes = require("./routes/locationRoutes");
const cameraRoutes = require("./routes/cameraRoutes");
const crowdRoutes = require("./routes/crowdRoutes");
const alertRoutes = require("./routes/alertRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

// =====================================================
// APP CONFIGURATION
// =====================================================

const app = express();

const PORT = process.env.PORT || 5000;
const dbUrl = process.env.ATLASDB_URL;

// =====================================================
// ENVIRONMENT CHECK
// =====================================================

if (!dbUrl) {
    console.error("ATLASDB_URL is missing in environment variables");
    process.exit(1);
}

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing in environment variables");
    process.exit(1);
}

// =====================================================
// ALLOWED FRONTEND ORIGINS
// =====================================================

const allowedOrigins = [
    "http://localhost:5173",
    process.env.CLIENT_URL
].filter(Boolean);

// =====================================================
// HTTP SERVER & SOCKET.IO
// =====================================================

const server = http.createServer(app);

const io = initializeSocket(server);

app.set("io", io);

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
}));

app.use(helmet());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================================
// HOME ROUTE
// =====================================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to CrowdVision API",
        status: "Server Running"
    });
});

// =====================================================
// API ROUTES
// =====================================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/cameras", cameraRoutes);
app.use("/api/crowd", crowdRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/analytics", analyticsRoutes);

// =====================================================
// 404 ROUTE
// =====================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// =====================================================
// DATABASE CONNECTION & SERVER START
// =====================================================

mongoose.connect(dbUrl, {
    dbName: "crowdflow"
})
.then(() => {

    console.log("MongoDB Atlas Connected Successfully");
    console.log("Database Name: crowdflow");

    server.listen(PORT, () => {
        console.log(`CrowdVision running on port ${PORT}`);
        console.log("Socket.IO is running");
    });

})
.catch((error) => {

    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);

});
