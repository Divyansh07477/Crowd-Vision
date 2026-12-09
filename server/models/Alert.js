
const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
    {
        location: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Location",
            required: true
        },

        camera: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Camera",
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        personCount: {
            type: Number,
            required: true,
            min: 0
        },

        capacity: {
            type: Number,
            required: true,
            min: 1
        },

        alertType: {
            type: String,
            enum: ["warning", "critical"],
            required: true
        },

        message: {
            type: String,
            required: true
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

alertSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model("Alert", alertSchema);
