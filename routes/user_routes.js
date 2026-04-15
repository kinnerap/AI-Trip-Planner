const express = require("express");
const router = express.Router();
const userController = require("../controllers/user_controller");

router.post("/login", userController.loginUser);
router.post("/signup", userController.signupUser);
router.post("/forgot-password", userController.forgotPassword);
router.post("/verify-otp", userController.verifyOtp);
router.post("/reset-password", userController.resetPassword);

module.exports = router;
