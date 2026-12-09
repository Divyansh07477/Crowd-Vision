
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getCrowdAnalytics
} = require("../controllers/analyticsController");

// Get Crowd Analytics
router.get("/", authMiddleware, getCrowdAnalytics);

module.exports = router;
