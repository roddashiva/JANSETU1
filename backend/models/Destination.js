const { mongoose } = require("../config/mongoose");

const destinationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  state: String,
  lat: Number,
  lng: Number,
  description: String,
  attractions: [String],
  hiddenGems: [String],
  localFood: [String],
  culturalExperiences: [String],
  bestTimeToVisit: String,
  recommendedDurationDays: Number,
  budgetRange: mongoose.Schema.Types.Mixed,
  travelTips: String,
  pointsOfInterest: mongoose.Schema.Types.Mixed
});

module.exports = mongoose.models.Destination || mongoose.model("Destination", destinationSchema);
