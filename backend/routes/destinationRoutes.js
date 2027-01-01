const express = require("express");
const router = express.Router();
const {
  getAllDestinations,
  getDestinationById,
  getStates,
  getHiddenGems
} = require("../controllers/destinationController");

router.get("/states", getStates);
router.get("/hidden-gems", getHiddenGems);
router.get("/", getAllDestinations);
router.get("/:id", getDestinationById);

module.exports = router;
