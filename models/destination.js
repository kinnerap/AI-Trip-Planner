const mongoose = require("mongoose");

const destinationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  imageUrl: { type: String },
  category: { type: String }, // e.g., Beach, City, Mountain
  isPopular: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Destination", destinationSchema);
