
const mongoose = require("mongoose");

const crowdSchema = new mongoose.Schema(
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

        personCount: {
            type: Number,
            required: true,
            min: 0
        },

        recordedAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Crowd", crowdSchema);
