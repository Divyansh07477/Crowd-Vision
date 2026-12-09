
const Alert = require("../models/Alert");
const Crowd = require("../models/Crowd");
const Location = require("../models/Location");
const Camera = require("../models/Camera");
const mongoose = require("mongoose");

const getUserId = (req) => req.user?.id || req.user?._id;

// Create Alert
const createAlert = async (req, res) => {
    try {
        const { location, camera, personCount } = req.body;
        const userId = getUserId(req);

        if (!location || !camera || personCount === undefined || personCount === null) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(location) ||
            !mongoose.Types.ObjectId.isValid(camera)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid location or camera ID"
            });
        }

        const count = Number(personCount);

        if (!Number.isInteger(count) || count < 0) {
            return res.status(400).json({
                success: false,
                message: "Person count must be a non-negative integer"
            });
        }

        // Verify admin-owned active location
        const locationData = await Location.findOne({
            _id: location,
            createdBy: userId,
            isActive: true
        });

        if (!locationData) {
            return res.status(404).json({
                success: false,
                message: "Active location not found"
            });
        }

        // Verify admin-owned camera
        const cameraData = await Camera.findOne({
            _id: camera,
            location,
            createdBy: userId,
            isActive: true
        });

        if (!cameraData) {
            return res.status(404).json({
                success: false,
                message: "Active camera not found"
            });
        }

        // Save crowd snapshot
        await Crowd.create({
            location,
            camera,
            personCount: count
        });

        const capacity = locationData.capacity;
        const percentage = (count / capacity) * 100;

        let alertType = null;
        let message = "";

        if (percentage >= 100) {
            alertType = "critical";
            message = "Critical: Location capacity reached or exceeded!";
        } else if (percentage >= 80) {
            alertType = "warning";
            message = "Warning: Location is nearing full capacity!";
        }

        if (!alertType) {
            return res.status(201).json({
                success: true,
                message: "Crowd count saved. No alert required",
                percentage: Number(percentage.toFixed(2))
            });
        }

        // Prevent repeated same alerts for 5 minutes
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

      const existingAlert = await Alert.findOne({
    location,
    camera,
    createdBy: userId,
    alertType,
    createdAt: { $gte: fiveMinutesAgo }
});

        if (existingAlert) {
            return res.status(200).json({
                success: true,
                message: "Existing alert is still active",
                alert: existingAlert,
                percentage: Number(percentage.toFixed(2))
            });
        }

       const alert = await Alert.create({
    location,
    camera,
    createdBy: userId,
    personCount: count,
    capacity,
    alertType,
    message
});
        return res.status(201).json({
            success: true,
            message: `${alertType} alert generated successfully`,
            percentage: Number(percentage.toFixed(2)),
            alert
        });

    } catch (error) {
        console.error("Create Alert Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// Get Admin Alerts
// Get Admin Alerts - Check Current Capacity
const getAlerts = async (req, res) => {
    try {
        const userId = getUserId(req);

        const alerts = await Alert.find({
            createdBy: userId
        })
            .populate("location", "name address capacity")
            .populate("camera", "name cameraId")
            .sort({ createdAt: -1 })
            .limit(100);

        const activeAlerts = [];

        for (const alert of alerts) {

            if (!alert.location || !alert.camera) {
                continue;
            }

            // Get latest crowd count for this camera
            const latestCrowd = await Crowd.findOne({
                location: alert.location._id,
                camera: alert.camera._id
            }).sort({ createdAt: -1 });

            if (!latestCrowd) continue;

            // Calculate percentage using UPDATED capacity
            const capacity = alert.location.capacity;
            const count = latestCrowd.personCount;

            const percentage = (count / capacity) * 100;

            // Below 80% means alert is no longer active
            if (percentage < 80) {
                continue;
            }

            const alertType =
                percentage >= 100 ? "critical" : "warning";

            const message =
                alertType === "critical"
                    ? "Critical: Location capacity reached or exceeded!"
                    : "Warning: Location is nearing full capacity!";

            // Update existing alert with current values
            await Alert.updateOne(
                {
                    _id: alert._id,
                    createdBy: userId
                },
                {
                    $set: {
                        personCount: count,
                        capacity,
                        alertType,
                        message
                    }
                }
            );

            alert.personCount = count;
            alert.capacity = capacity;
            alert.alertType = alertType;
            alert.message = message;

            activeAlerts.push(alert);
        }

        res.status(200).json({
            success: true,
            total: activeAlerts.length,
            unread: activeAlerts.filter(
                alert => !alert.isRead
            ).length,
            alerts: activeAlerts
        });

    } catch (error) {
        console.error("Get Alerts Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Mark Alert as Read
const markAlertAsRead = async (req, res) => {
    try {
        const userId = getUserId(req);

        const alert = await Alert.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: userId
            },
            { isRead: true },
            { new: true }
        );

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: "Alert not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Alert marked as read",
            alert
        });

    } catch (error) {
        console.error("Mark Alert Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createAlert,
    getAlerts,
    markAlertAsRead
};
