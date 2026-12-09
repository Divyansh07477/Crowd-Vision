
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    createCamera,
    getCameras,
    updateCamera,
    deleteCamera,
    activateCamera,
    deactivateCamera,
    assignCameraToDevice
} = require("../controllers/cameraController");

// Create Camera
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    createCamera
);

// Get All Cameras
router.get(
    "/",
    authMiddleware,
    getCameras
);

// Update Camera
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    updateCamera
);

// Delete Camera
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteCamera
);

// Activate Camera
router.patch(
    "/:id/activate",
    authMiddleware,
    roleMiddleware("admin"),
    activateCamera
);

// Deactivate Camera
router.patch(
    "/:id/deactivate",
    authMiddleware,
    roleMiddleware("admin"),
    deactivateCamera
);

// Assign Device to Camera
router.patch(
    "/:id/assign-device",
    authMiddleware,
    roleMiddleware("admin"),
    assignCameraToDevice
);

module.exports = router;
