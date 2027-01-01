const express = require("express");
const router = express.Router();
const { planTrip, getMyTrips } = require("../controllers/tripController");
const { requireAuth, optionalAuth } = require("../middleware/auth");

router.post("/plan", optionalAuth, planTrip);
router.get("/mine", requireAuth, getMyTrips);

module.exports = router;
