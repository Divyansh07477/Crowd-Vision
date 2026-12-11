const Location = require("../models/Location");
const Camera = require("../models/Camera");
const Crowd = require("../models/Crowd");
const mongoose = require("mongoose");
const Alert = require("../models/Alert");
// Create Location
const createLocation = async (req, res) => {
    try {
        const { name, type, address, capacity } = req.body;

        if (!name || !type || !address || capacity === undefined || capacity === null || capacity === "") {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Get logged-in user's ID
        const userId = req.user?.id || req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User authentication required"
            });
        }

        const location = await Location.create({
            name,
            type,
            address,
            capacity,
            createdBy: userId
        });

        res.status(201).json({
            success: true,
            message: "Location created successfully",
            location
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get All Locations
const getLocations = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;

        const locations = await Location.find({
            createdBy: userId
        })
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: locations.length,
            locations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Activate Location (Cameras remain inactive)
const activateLocation = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const location = await Location.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: userId
            },
            {
                isActive: true
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!location) {
            return res.status(404).json({
                success: false,
                message: "Location not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Location activated successfully. Cameras remain inactive.",
            location
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Location
const updateLocation = async (req, res) => {
    try {
        const { name, type, address, capacity } = req.body;

        const location = await Location.findByIdAndUpdate(
            req.params.id,
            { name, type, address, capacity },
            { new: true, runValidators: true }
        );

        if (!location) {
            return res.status(404).json({
                success: false,
                message: "Location not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Location updated successfully",
            location
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Deactivate Location + All Linked Cameras
const deactivateLocation = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const userId = req.user?.id || req.user?._id;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        let location;

        await session.withTransaction(async () => {

            // Find location owned by logged-in user
            location = await Location.findOneAndUpdate(
                {
                    _id: id,
                    createdBy: userId
                },
                { isActive: false },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!location) {
                const error = new Error("Location not found");
                error.statusCode = 404;
                throw error;
            }

            // Automatically deactivate linked cameras
            await Camera.updateMany(
                {
                    location: location._id,
                    createdBy: userId
                },
                {
                    $set: { isActive: false }
                },
                { session }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Location and all linked cameras deactivated successfully",
            location
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to deactivate location"
        });

    } finally {
        await session.endSession();
    }
};


// delete location
const deleteLocation = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid location ID"
            });
        }

        await session.withTransaction(async () => {

            const location = await Location.findById(id).session(session);

            if (!location) {
                const error = new Error("Location not found");
                error.statusCode = 404;
                throw error;
            }


if (location.isActive) {
    const error = new Error(
        "Please deactivate this location before deleting it."
    );
    error.statusCode = 400;
    throw error;
}




            // Find cameras linked to this location
            const cameras = await Camera.find({
                location: id
            }).select("_id").session(session);

            const cameraIds = cameras.map(camera => camera._id);

          // Delete old alerts for this location
await Alert.deleteMany({
    location: id
}).session(session);

// Delete crowd history for this location
await Crowd.deleteMany({
    location: id
}).session(session);


            // Delete linked cameras
            await Camera.deleteMany({
                location: id
            }).session(session);

            // Delete location
            await Location.findByIdAndDelete(id).session(session);
        });

        return res.status(200).json({
            success: true,
            message: "Location and linked camera/crowd records permanently deleted"
        });

    } catch (error) {
        console.error("Delete Location Error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to delete location"
        });

    } finally {
        await session.endSession();
    }
};


// Export Functions
module.exports = {
    createLocation,
    getLocations,
    updateLocation,
    deactivateLocation,
    activateLocation,
    deleteLocation
};
