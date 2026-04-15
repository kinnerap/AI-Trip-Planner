const express = require("express");
const router = express.Router();

const {
  createTrip,
  getMyTrips,
  updateTrip,
  submitFeedback
} = require("../controllers/user_trip_controller");

const { authentication } = require("../middleware/authentication");

// User Trip Routes
router.post("/create", authentication, createTrip);
router.get("/my-trips", authentication, getMyTrips);
router.put("/update/:id", authentication, updateTrip);
router.put("/feedback/:id", authentication, submitFeedback);

module.exports = router;
