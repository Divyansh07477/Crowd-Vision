
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createLocation,
    getLocations,
    updateLocation,
    deactivateLocation,
     activateLocation,
     deleteLocation
} = require("../controllers/locationController");

// Create Location (Admin Only)
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    createLocation
);

// Get All Locations (Login Required)
router.get(
    "/",
    authMiddleware,
    getLocations
);

// Update Location (Admin Only)
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    updateLocation
);

// Deactivate Location (Admin Only)
router.patch(
    "/:id/deactivate",
    authMiddleware,
    roleMiddleware("admin"),
    deactivateLocation
);

// Activate Location
router.patch(
    "/:id/activate",
    authMiddleware,
    roleMiddleware("admin"),
   activateLocation
);

// Delete Location
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteLocation
);



module.exports = router;
