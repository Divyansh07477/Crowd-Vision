
const Crowd = require("../models/Crowd");
const mongoose = require("mongoose");

// Get Crowd Analytics
const getCrowdAnalytics = async (req, res) => {
    try {
        const { location, period = "today" } = req.query;

        const allowedPeriods = ["today", "week", "month"];

        if (!allowedPeriods.includes(period)) {
            return res.status(400).json({
                success: false,
                message: "Period must be today, week or month"
            });
        }

        if (location && !mongoose.Types.ObjectId.isValid(location)) {
            return res.status(400).json({
                success: false,
                message: "Invalid location ID"
            });
        }

        const now = new Date();
        const startDate = new Date(now);

        if (period === "today") {
            startDate.setHours(0, 0, 0, 0);
        } else if (period === "week") {
            startDate.setDate(now.getDate() - 7);
        } else if (period === "month") {
            startDate.setDate(now.getDate() - 30);
        }

        const filter = {
            recordedAt: { $gte: startDate, $lte: now }
        };

        if (location) {
            filter.location = new mongoose.Types.ObjectId(location);
        }

        const result = await Crowd.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalRecords: { $sum: 1 },
                    averageCrowd: { $avg: "$personCount" },
                    maximumCrowd: { $max: "$personCount" },
                    minimumCrowd: { $min: "$personCount" }
                }
            }
        ]);

        const analytics = result.length > 0
            ? result[0]
            : {
                totalRecords: 0,
                averageCrowd: 0,
                maximumCrowd: 0,
                minimumCrowd: 0
            };

        res.status(200).json({
            success: true,
            period,
            analytics: {
                totalRecords: analytics.totalRecords,
                averageCrowd: Math.round(analytics.averageCrowd),
                maximumCrowd: analytics.maximumCrowd,
                minimumCrowd: analytics.minimumCrowd
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getCrowdAnalytics };
