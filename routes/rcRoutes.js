const express = require("express");
const router = express.Router();

// Import both handlers from the merged controller
const { getChassisRCAdvanceV2, getRCAdvance } = require("../controller/rcController");
const authMiddleware = require('../middleware/authMiddleware');


router.post("/chassis-advance/v2", authMiddleware, getChassisRCAdvanceV2);
router.post("/advance", authMiddleware, getRCAdvance);

module.exports = router;