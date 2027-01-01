const { mongoose } = require("../config/mongoose");

// Loosely typed on purpose -- a trip result is a rich nested object
// (travel modes, budget, itinerary, route geometry) and re-declaring every
// nested field here would just duplicate what tripController already
// produces. Mongoose's Mixed type stores it as-is.
const tripSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  startLocation: mongoose.Schema.Types.Mixed,
  destination: mongoose.Schema.Types.Mixed,
  days: Number,
  travelers: Number,
  interests: [String],
  keyOverview: mongoose.Schema.Types.Mixed,
  travelModes: mongoose.Schema.Types.Mixed,
  selectedTravelMode: String,
  routeGeometry: mongoose.Schema.Types.Mixed,
  budget: mongoose.Schema.Types.Mixed,
  hiddenGems: mongoose.Schema.Types.Mixed,
  itinerary: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Trip || mongoose.model("Trip", tripSchema);
