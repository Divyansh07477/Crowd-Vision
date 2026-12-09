
const mongoose = require("mongoose");

const cameraSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        cameraId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        location: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Location",
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Device identification
        deviceId: {
            type: String,
            default: null,
            trim: true
        },

        deviceName: {
            type: String,
            default: null,
            trim: true
        },

        type: {
            type: String,
            enum: [
                "IP Camera",
                "Webcam",
                "CCTV",
                "Mobile Front Camera",
                "Mobile Back Camera"
            ],
            required: true
        },

        status: {
            type: String,
            enum: ["online", "offline"],
            default: "offline"
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Camera", cameraSchema);
