
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Camera = require("../models/Camera");

// Allowed frontend URLs
const allowedOrigins = [
    "http://localhost:5173",
    process.env.CLIENT_URL
].filter(Boolean);

const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // JWT Authentication
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication token required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            const userId = decoded.id || decoded._id;

            if (!userId || !decoded.role) {
                return next(new Error("Invalid user information"));
            }

            socket.user = {
                id: userId.toString(),
                role: decoded.role
            };

            next();

        } catch (error) {
            next(new Error("Invalid or expired token"));
        }
    });

    io.on("connection", (socket) => {

        const userId = socket.user.id;

        console.log(`Socket Connected: ${userId}`);

        // User-specific room
        socket.join(`user:${userId}`);

        // Register device
        socket.on("device:register", ({ deviceId } = {}, callback) => {

            if (
                typeof deviceId !== "string" ||
                !deviceId.trim() ||
                deviceId.length > 150
            ) {
                return callback?.({
                    success: false,
                    message: "Valid device ID required"
                });
            }

            socket.data.deviceId = deviceId.trim();

            socket.join(`device:${userId}:${deviceId.trim()}`);

            callback?.({
                success: true,
                message: "Device registered successfully"
            });
        });

        // Join authorized camera room
        socket.on("camera:join", async (data = {}, callback) => {

            try {
                const { cameraId, mode } = data;

                if (
                    !cameraId ||
                    !["publisher", "viewer"].includes(mode)
                ) {
                    return callback?.({
                        success: false,
                        message: "Invalid camera details"
                    });
                }

                // Verify camera belongs to this user
                const camera = await Camera.findOne({
                    _id: cameraId,
                    createdBy: userId,
                    isActive: true
                });

                if (!camera) {
                    return callback?.({
                        success: false,
                        message: "Camera not found or access denied"
                    });
                }

                // Publisher must use assigned device
                if (mode === "publisher") {

                    if (
                        !socket.data.deviceId ||
                        !camera.deviceId ||
                        camera.deviceId !== socket.data.deviceId
                    ) {
                        return callback?.({
                            success: false,
                            message: "This device is not assigned to this camera"
                        });
                    }
                }

                // Leave previous camera room
                if (socket.data.cameraRoom) {
                    socket.leave(socket.data.cameraRoom);
                }

                const room = `camera:${userId}:${cameraId}`;

                socket.join(room);

                socket.data.cameraRoom = room;
                socket.data.cameraId = cameraId.toString();
                socket.data.mode = mode;

                // Find connected peers
                const peers = await io.in(room).fetchSockets();

                // Viewer joins: notify publishers
                if (mode === "viewer") {

                    const publishers = peers.filter(
                        (peer) =>
                            peer.id !== socket.id &&
                            peer.data.mode === "publisher"
                    );

                    publishers.forEach((publisher) => {
                        io.to(publisher.id).emit("camera:peer-joined", {
                            socketId: socket.id,
                            cameraId
                        });
                    });
                }

                // Publisher joins: notify viewers
                if (mode === "publisher") {

                    const viewers = peers.filter(
                        (peer) =>
                            peer.id !== socket.id &&
                            peer.data.mode === "viewer"
                    );

                    viewers.forEach((viewer) => {
                        socket.emit("camera:peer-joined", {
                            socketId: viewer.id,
                            cameraId
                        });
                    });
                }

                callback?.({
                    success: true,
                    message: "Camera room joined",
                    cameraId
                });

            } catch (error) {
                console.error("Camera Join Error:", error.message);

                callback?.({
                    success: false,
                    message: "Unable to join camera"
                });
            }
        });

        // WebRTC Offer: Publisher -> Viewer
        socket.on("webrtc:offer", async ({ targetSocketId, offer } = {}) => {

            if (
                socket.data.mode !== "publisher" ||
                !socket.data.cameraRoom ||
                !targetSocketId ||
                !offer
            ) {
                return;
            }

            const peers = await io
                .in(socket.data.cameraRoom)
                .fetchSockets();

            const target = peers.find(
                (peer) =>
                    peer.id === targetSocketId &&
                    peer.data.mode === "viewer"
            );

            if (!target) return;

            io.to(targetSocketId).emit("webrtc:offer", {
                offer,
                from: socket.id,
                cameraId: socket.data.cameraId
            });
        });

        // WebRTC Answer: Viewer -> Publisher
        socket.on("webrtc:answer", async ({ targetSocketId, answer } = {}) => {

            if (
                socket.data.mode !== "viewer" ||
                !socket.data.cameraRoom ||
                !targetSocketId ||
                !answer
            ) {
                return;
            }

            const peers = await io
                .in(socket.data.cameraRoom)
                .fetchSockets();

            const target = peers.find(
                (peer) =>
                    peer.id === targetSocketId &&
                    peer.data.mode === "publisher"
            );

            if (!target) return;

            io.to(targetSocketId).emit("webrtc:answer", {
                answer,
                from: socket.id
            });
        });

        // ICE Candidate Exchange
        socket.on(
            "webrtc:ice-candidate",
            async ({ targetSocketId, candidate } = {}) => {

                if (
                    !socket.data.cameraRoom ||
                    !targetSocketId ||
                    !candidate
                ) {
                    return;
                }

                const peers = await io
                    .in(socket.data.cameraRoom)
                    .fetchSockets();

                const target = peers.find(
                    (peer) => peer.id === targetSocketId
                );

                if (
                    !target ||
                    target.data.mode === socket.data.mode
                ) {
                    return;
                }

                io.to(targetSocketId).emit("webrtc:ice-candidate", {
                    candidate,
                    from: socket.id
                });
            }
        );

        // Leave camera room
        socket.on("camera:leave", () => {

            const room = socket.data.cameraRoom;
            const cameraId = socket.data.cameraId;

            if (room) {

                socket.to(room).emit("camera:peer-left", {
                    socketId: socket.id,
                    cameraId
                });

                socket.leave(room);

                socket.data.cameraRoom = null;
                socket.data.cameraId = null;
                socket.data.mode = null;
            }
        });

        // Disconnect
        socket.on("disconnect", () => {

            console.log(`Socket Disconnected: ${userId}`);

            const room = socket.data.cameraRoom;

            if (room) {
                socket.to(room).emit("camera:peer-left", {
                    socketId: socket.id,
                    cameraId: socket.data.cameraId
                });
            }
        });

    });

    return io;
};

module.exports = initializeSocket;
