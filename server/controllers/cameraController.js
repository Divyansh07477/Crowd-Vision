
const Camera = require("../models/Camera");
const Location = require("../models/Location");
const Crowd = require("../models/Crowd");

// Create Camera
const createCamera = async (req, res) => {
    try {
        const { name, cameraId, location, type } = req.body;
        const userId = req.user.id || req.user._id;

        if (!name || !cameraId || !location || !type) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const existingCamera = await Camera.findOne({ cameraId });

        if (existingCamera) {
            return res.status(409).json({
                success: false,
                message: "Camera ID already exists"
            });
        }

        // Only allow locations owned by logged-in admin
        const locationExists = await Location.findOne({
            _id: location,
            createdBy: userId,
            isActive: true
        });

        if (!locationExists) {
            return res.status(404).json({
                success: false,
                message: "Your active location not found"
            });
        }

        const camera = await Camera.create({
            name,
            cameraId,
            location,
            type,
            createdBy: userId
        });

        res.status(201).json({
            success: true,
            message: "Camera created successfully",
            camera
        });

    } catch (error) {
        console.error("Create Camera Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get Admin's Cameras
// Get Admin's Cameras
const getCameras = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const activeOnly = req.query.activeOnly === "true";

        const cameraFilter = {
            createdBy: userId
        };

        if (activeOnly) {
            cameraFilter.isActive = true;
        }

        const cameras = await Camera.find(cameraFilter)
            .populate({
                path: "location",
                match: activeOnly
                    ? { createdBy: userId, isActive: true }
                    : { createdBy: userId },
                select: "name address isActive"
            })
            .sort({ createdAt: -1 });

        // Remove cameras whose location does not match
        const filteredCameras = cameras.filter(camera => {
            return camera.location &&
                (!activeOnly || camera.location.isActive);
        });

        return res.status(200).json({
            success: true,
            total: filteredCameras.length,
            cameras: filteredCameras
        });

    } catch (error) {
        console.error("Get Cameras Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Camera
const updateCamera = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        const { name, cameraId, location, type, status } = req.body;

        const camera = await Camera.findOne({
            _id: req.params.id,
            createdBy: userId
        });

        if (!camera) {
            return res.status(404).json({
                success: false,
                message: "Camera not found"
            });
        }

        if (cameraId) {
            const existingCamera = await Camera.findOne({
                cameraId,
                _id: { $ne: camera._id }
            });

            if (existingCamera) {
                return res.status(409).json({
                    success: false,
                    message: "Camera ID already exists"
                });
            }
        }

        if (location) {
            const locationExists = await Location.findOne({
                _id: location,
                createdBy: userId,
                isActive: true
            });

            if (!locationExists) {
                return res.status(404).json({
                    success: false,
                    message: "Your active location not found"
                });
            }

            camera.location = location;
        }

        if (name !== undefined) camera.name = name;
        if (cameraId !== undefined) camera.cameraId = cameraId;
        if (type !== undefined) camera.type = type;
        if (status !== undefined) camera.status = status;

        await camera.save();

        res.status(200).json({
            success: true,
            message: "Camera updated successfully",
            camera
        });

    } catch (error) {
        console.error("Update Camera Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Delete Camera Permanently with Linked Crowd Records
const deleteCamera = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;

        const camera = await Camera.findOne({
            _id: req.params.id,
            createdBy: userId
        });

        if (!camera) {
            return res.status(404).json({
                success: false,
                message: "Camera not found"
            });
        }

        // Delete all linked crowd records first
        const deletedCrowd = await Crowd.deleteMany({
            camera: camera._id
        });

        // Delete camera
        await Camera.findByIdAndDelete(camera._id);

        return res.status(200).json({
            success: true,
            message: "Camera and linked crowd records deleted successfully",
            deletedCrowdRecords: deletedCrowd.deletedCount
        });

    } catch (error) {
        console.error("Delete Camera Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};









// Deactivate Camera
const deactivateCamera = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;

        const camera = await Camera.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: userId
            },
            { isActive: false },
            { new: true }
        );

        if (!camera) {
            return res.status(404).json({
                success: false,
                message: "Camera not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Camera deactivated successfully",
            camera
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Activate Camera
const activateCamera = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;

        const camera = await Camera.findOne({
            _id: req.params.id,
            createdBy: userId
        });

        if (!camera) {
            return res.status(404).json({
                success: false,
                message: "Camera not found"
            });
        }

        const locationExists = await Location.findOne({
            _id: camera.location,
            createdBy: userId,
            isActive: true
        });

        if (!locationExists) {
            return res.status(400).json({
                success: false,
                message: "Activate your assigned location first"
            });
        }

        camera.isActive = true;
        await camera.save();

        res.status(200).json({
            success: true,
            message: "Camera activated successfully",
            camera
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Assign Camera to a Device
const assignCameraToDevice = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { deviceId, deviceName } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!deviceId || !deviceName) {
            return res.status(400).json({
                success: false,
                message: "Device ID and Device Name are required"
            });
        }

        const camera = await Camera.findOne({
            _id: req.params.id,
            createdBy: userId,
            isActive: true
        });

        if (!camera) {
            return res.status(404).json({
                success: false,
                message: "Active camera not found"
            });
        }

        // Assigned location must also be active
        const locationExists = await Location.findOne({
            _id: camera.location,
            createdBy: userId,
            isActive: true
        });

        if (!locationExists) {
            return res.status(400).json({
                success: false,
                message: "Activate assigned location first"
            });
        }

        const existingAssignment = await Camera.findOne({
            deviceId,
            createdBy: userId,
            _id: { $ne: camera._id },
            isActive: true
        });

        if (existingAssignment) {
            return res.status(409).json({
                success: false,
                message: "This device already has another camera assigned"
            });
        }

        camera.deviceId = deviceId;
        camera.deviceName = deviceName;

        await camera.save();

        return res.status(200).json({
            success: true,
            message: "Device assigned successfully",
            camera
        });

    } catch (error) {
        console.error("Assign Device Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Export Functions
module.exports = {
    createCamera,
    getCameras,
    updateCamera,
    deleteCamera,
    activateCamera,
    deactivateCamera,
    assignCameraToDevice
};
