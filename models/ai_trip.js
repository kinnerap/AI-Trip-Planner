const mongoose = require("mongoose");

const itinerarySchema = new mongoose.Schema({
  day: Number,
  place: String,
  category: String,
  visitType: String,
  startTime: String,
  endTime: String,
  duration: String,
  transport: String,
  distance: String,
  weather: String,
  crowdLevel: String,
  bestFoodNearby: String,
  avgCost: String,
  priority: String,
  nextPlace: String,
  restNeeded: String,
  safetyTips: String,
  localTip: String,
  rating: String,
  
  // New fields
  highlights: [String],
  coordinates: {
    lat: Number,
    lng: Number
  },
  transportOptions: [{
    mode: { type: String, enum: ["Car", "Airplane", "Bus", "Train"] },
    duration: String,
    routeSnippet: String
  }]
});

const aiTripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    userTripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserTrip",
      required: true
    },

    destination: {
      type: String,
      required: true
    },

    origin: {
      type: String
    },

    totalDays: {
      type: Number,
      required: true
    },

    preference: {
      type: String
    },

    suggestedAccommodation: {
      name: String,
      accommodationType: String,
      costPerNight: String,
      description: String,
      coordinates: {
        lat: Number,
        lng: Number
      },
      nearbyAttractions: [String]
    },

    itinerary: {
      type: [itinerarySchema],
      required: true
    },

    aiModel: {
      type: String,
      default: "Gemini 1.5 Flash"
    },
    
    arrivalLogistics: [{
      mode: String,
      fromHub: String,
      duration: String,
      description: String
    }]
  },
  { timestamps: true }
);

module.exports = mongoose.model("AITrip", aiTripSchema);
