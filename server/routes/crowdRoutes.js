
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createCrowdCount,
    getCrowdRecords
} = require("../controllers/crowdController");

// Create Crowd Count
router.post(
    "/",
    authMiddleware,
    createCrowdCount
);

// Get Crowd Records
router.get(
    "/",
    authMiddleware,
    getCrowdRecords
);

module.exports = router;
