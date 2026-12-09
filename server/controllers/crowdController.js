
const mongoose = require("mongoose");

const Crowd = require("../models/Crowd");
const Location = require("../models/Location");
const Camera = require("../models/Camera");

// Create Crowd Count
const createCrowdCount = async (req, res) => {
    try {
        const { location, camera, personCount } = req.body;

        if (!location || !camera || personCount === undefined) {
            return res.status(400).json({
                success: false,
                message: "Location, camera and personCount are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(location) ||
            !mongoose.Types.ObjectId.isValid(camera)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid Location or Camera ID"
            });
        }

        if (
            !Number.isInteger(Number(personCount)) ||
            Number(personCount) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Person count must be a non-negative integer"
            });
        }

        const locationExists = await Location.findOne({
            _id: location,
            isActive: true
        });

        if (!locationExists) {
            return res.status(404).json({
                success: false,
                message: "Active location not found"
            });
        }

        const cameraExists = await Camera.findOne({
            _id: camera,
            location: location,
            isActive: true
        });

        if (!cameraExists) {
            return res.status(404).json({
                success: false,
                message: "Active camera not found for this location"
            });
        }

        const crowdRecord = await Crowd.create({
            location,
            camera,
            personCount: Number(personCount),
            recordedAt: new Date()
        });

        return res.status(201).json({
            success: true,
            message: "Crowd record created successfully",
            crowd: crowdRecord
        });

    } catch (error) {
        console.error("Create Crowd Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create crowd record",
            error: error.message
        });
    }
};

// Get Crowd Records
const getCrowdRecords = async (req, res) => {
    try {
        const { location, camera } = req.query;

        const filter = {};

        if (location) {
            if (!mongoose.Types.ObjectId.isValid(location)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid location ID"
                });
            }

            filter.location = location;
        }

        if (camera) {
            if (!mongoose.Types.ObjectId.isValid(camera)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid camera ID"
                });
            }

            filter.camera = camera;
        }

        const records = await Crowd.find(filter)
            .populate("location", "name address")
            .populate("camera", "name cameraId type")
            .sort({ recordedAt: -1 })
            .limit(100);

        return res.status(200).json({
            success: true,
            count: records.length,
            records
        });

    } catch (error) {
        console.error("Get Crowd Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch crowd records",
            error: error.message
        });
    }
};

module.exports = {
    createCrowdCount,
    getCrowdRecords
};
