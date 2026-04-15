const express = require("express");
const router = express.Router();

// ✅ IMPORT CONTROLLER FUNCTIONS (ONLY ONCE)
const {
  generateAITripFromUserTrip,
  getMyAITrips,
  getAllAITrips,
  getAITripById,
  getSuggestedDestinations
} = require("../controllers/ai_trip_controller");

// ✅ IMPORT AUTH MIDDLEWARE
const { authentication } = require("../middleware/authentication");

/* ================= AI TRIP ROUTES ================= */

// 🔹 Generate AI Trip from User Trip (Public for now)
router.post(
  "/generate/:userTripId",
  generateAITripFromUserTrip
);

// 🔹 Suggest Destinations based on mood/interests (Public)
router.post(
  "/suggest-destinations",
  getSuggestedDestinations
);

// 🔹 Get logged-in user's AI trips
router.get(
  "/my-trips",
  authentication,
  getMyAITrips
);



// 🔹 Get AI Trip by ID (Public)
router.get(
  "/:aiTripId",
  getAITripById
);

module.exports = router;
