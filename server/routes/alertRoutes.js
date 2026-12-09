
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createAlert,
    getAlerts,
    markAlertAsRead
} = require("../controllers/alertController");

// Create Alert and save crowd count
router.post("/", authMiddleware, createAlert);

// Get All Alerts
router.get("/", authMiddleware, getAlerts);

// Mark Alert as Read
router.patch("/:id/read", authMiddleware, markAlertAsRead);

module.exports = router;
