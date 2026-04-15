const UserTrip = require("../models/user_trip");

/* ========== CREATE TRIP PLAN ========== */
exports.createTrip = async (req, res) => {
  try {
    console.log("DEBUG: Creating Trip for user:", req.user?.id);
    console.log("DEBUG: Trip Body:", req.body);
    const trip = await UserTrip.create({
      user_id: req.user.id,
      ...req.body
    });

    console.log("DEBUG: Trip Created ID:", trip._id);
    res.status(201).json({
      message: "Trip plan created successfully",
      trip
    });
  } catch (error) {
    console.error("DEBUG: Create Trip Error:", error);
    res.status(500).json({ error: error.message });
  }
};

/* ========== GET USER TRIPS ========== */
exports.getMyTrips = async (req, res) => {
  try {
    const trips = await UserTrip.find({ user_id: req.user.id });

    res.json({
      message: "User trips fetched",
      trips
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/* ========== UPDATE TRIP (Flexible Update) ========== */
exports.updateTrip = async (req, res) => {
  try {
    const trip = await UserTrip.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      {
        ...req.body,
        status: "updated"
      },
      { new: true }
    );

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.json({
      message: "Trip updated successfully",
      trip
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/* ========== SUBMIT TRIP FEEDBACK ========== */
exports.submitFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    const trip = await UserTrip.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      {
        rating,
        comment,
        status: "completed"
      },
      { new: true }
    );

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.json({
      message: "Feedback submitted successfully",
      trip
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

