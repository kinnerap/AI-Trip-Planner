const express = require("express");
const router = express.Router();

const {
  registerAdmin,
  loginAdmin,
  createUser,
  getAllUsers,
  toggleBlockUser,
  getAllTrips,
  getAIUsageStats,
  addDestination,
  getAllDestinations,
  updateDestination,
  deleteDestination
} = require("../controllers/admin_controller");

const { authentication, authorized } = require("../middleware/authentication");

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Admin-only middleware applied to following routes
router.use(authentication, authorized("admin"));

router.post("/create-user", createUser);
router.get("/users", getAllUsers);
router.put("/users/block/:id", toggleBlockUser);
router.get("/trips", getAllTrips);
router.get("/stats/ai", getAIUsageStats);

// Destination Management
router.post("/destinations", addDestination);
router.get("/destinations", getAllDestinations);
router.put("/destinations/:id", updateDestination);
router.delete("/destinations/:id", deleteDestination);

module.exports = router;
