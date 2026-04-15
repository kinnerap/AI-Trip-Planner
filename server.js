const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 5000;

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

/* ================= TEST ROUTE ================= */
app.get("/", (req, res) => {
  res.send("Server is running successfully");
});

/* ================= ROUTES ================= */
const adminRoutes = require("./routes/admin_routes");
const userRoutes = require("./routes/user_routes");
const userTripRoutes = require("./routes/user_trip_routes");
const aiTripRoutes = require("./routes/ai_trip_routes"); // 👈 ADD THIS
const { initReminderCron } = require("./service/reminder_service");
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/trip", userTripRoutes);
app.use("/api/ai-trip", aiTripRoutes); // 👈 ADD THIS LINE

/* ================= MONGODB CONNECTION ================= */
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/Ai_Trip_Planner")
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.log("MongoDB connection error:", err));

/* ================= SERVER ================= */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  initReminderCron();
});
