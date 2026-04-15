const mongoose = require("mongoose");

const userTripSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    destination_place: {
      type: String,
      required: true
    },

    origin_place: {
      type: String,
      required: true
    },

    number_of_days: {
      type: Number,
      required: true
    },

    trip_start_date: {
      type: Date,
      required: true
    },

    trip_end_date: {
      type: Date,
      required: true
    },

    rest_days: {
      type: [Date], // ex: ["2026-02-07"]
      default: []
    },

    preference: {
      type: String,
      required: true
    },
    
    trip_style: {
      type: String,
      default: "Solo"
    },

    budget_level: {
      type: String,
      default: "Mid-range"
    },

    status: {
      type: String,
      enum: ["planned", "updated", "cancelled", "completed"],
      default: "planned"
    },

    rating: {
      type: Number,
      min: 1,
      max: 5
    },

    comment: {
      type: String
    },
    
    reminders_sent: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserTrip", userTripSchema);
