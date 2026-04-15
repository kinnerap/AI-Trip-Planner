const { generateAITrip, suggestDestinations } = require("../service/ai_service");
const UserTrip = require("../models/user_trip");
const AITrip = require("../models/ai_trip");
const User = require("../models/user");
const emailService = require("../service/email_service");

const calculateDays = (start, end) => {
  const s = new Date(start);
  const e = new Date(end);
  return Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
};

exports.generateAITripFromUserTrip = async (req, res) => {
  try {
    const { userTripId } = req.params;
    console.log("DEBUG: Reached generateAITripFromUserTrip (No Auth Mode). ID:", userTripId);

    // Safety Check: Authentication removed as per user request

    // Check if userTripId is a valid ObjectId
    const mongoose = require("mongoose");
    if (!mongoose.Types.ObjectId.isValid(userTripId)) {
        return res.status(400).json({ message: "Invalid trip ID format" });
    }

    const userTrip = await UserTrip.findById(userTripId);

    if (!userTrip) {
      console.log("DEBUG: Trip not found for ID:", userTripId);
      return res.status(404).json({ message: "Trip not found" });
    }
    console.log("DEBUG: Found UserTrip:", userTrip);

    // Strict Ownership Check Removed
    // const tripOwnerId = userTrip.user_id.toString();
    // const requestUserId = req.user.id; ...

    const targetTrip = userTrip;

    let totalDays = calculateDays(
      userTrip.trip_start_date,
      userTrip.trip_end_date
    );
    
    if (isNaN(totalDays) || totalDays <= 0) {
        console.warn("⚠️ Invalid totalDays calculated, defaulting to 1");
        totalDays = 1;
    }

    let aiResult;
    try {
        console.log(`DEBUG: Calling Gemini AI for ${totalDays} days in ${userTrip.destination_place}...`);
        aiResult = await generateAITrip({
          origin: userTrip.origin_place,
          destination: userTrip.destination_place,
          totalDays,
          preferences: userTrip.preference,
          startDate: userTrip.trip_start_date,
          tripStyle: userTrip.trip_style,
          budgetLevel: userTrip.budget_level
        });
        console.log("DEBUG: Gemini AI Success. Itinerary items:", aiResult.itinerary?.length);
    } catch (aiError) {
        console.error("DEBUG: Gemini AI Failed:", aiError.message);
        throw aiError;
    }

    console.log("DEBUG: Saving AITrip to DB...");
    const aiTrip = await AITrip.create({
      userId: userTrip.user_id,
      userTripId: userTrip._id,
      origin: userTrip.origin_place,
      destination: userTrip.destination_place,
      totalDays,
      preference: userTrip.preference,
      suggestedAccommodation: aiResult.accommodation,
      itinerary: aiResult.itinerary
    });

    // Send email notification
    try {
        const user = await User.findById(userTrip.user_id);
        if (user) {
            await emailService.sendItineraryEmail(user.email, user.name, aiTrip);
            console.log(`[AI Controller] Itinerary email sent to ${user.email}`);
        }
    } catch (emailError) {
        console.error("[AI Controller] Failed to send itinerary email:", emailError.message);
        // We don't fail the whole request if email fails, but it's good to log
    }



    res.status(201).json({
      message: "Full AI Trip generated",
      totalDays,
      aiTrip
    });
  } catch (error) {
    console.error("🔴 CONTROLLER ERROR:", error);
    res.status(500).json({
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined
    });
  }
};

exports.getMyAITrips = async (req, res) => {
  try {
    const aiTrips = await AITrip.find({ userId: req.user.id });
    res.status(200).json(aiTrips);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DEBUG ENDPOINT: Get ALL AI Trips (Public)
exports.getAllAITrips = async (req, res) => {
  try {
    const aiTrips = await AITrip.find({});
    res.status(200).json(aiTrips);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 🔹 Get AI Trip by ID or User Trip ID
exports.getAITripById = async (req, res) => {
  try {
    const { aiTripId } = req.params;

    const mongoose = require("mongoose");
    if (!mongoose.Types.ObjectId.isValid(aiTripId)) {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    // Try finding by direct AI Trip ID first
    let aiTrip = await AITrip.findById(aiTripId);

    // If not found, try finding by User Trip ID (very common confusion)
    if (!aiTrip) {
        aiTrip = await AITrip.findOne({ userTripId: aiTripId });
    }

    if (!aiTrip) {
      return res.status(404).json({ message: "AI Trip not discovered for this ID. Please generate it first." });
    }

    res.status(200).json({
      message: "AI Trip fetched successfully",
      aiTrip
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSuggestedDestinations = async (req, res) => {
  try {
    const { interests, mood, budgetLevel } = req.body;
    const suggestions = await suggestDestinations({ interests, mood, budgetLevel });
    res.status(200).json({
      message: "Destination suggestions discovered",
      suggestions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
