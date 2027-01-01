const { mongoose } = require("../config/mongoose");

const hiddenGemSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  state: String,
  nearDestination: String,
  category: String,
  description: String,
  whySpecial: String,
  suitableInterests: [String],
  bestTimeToVisit: String,
  budgetLevel: String,
  travelTips: String
});

module.exports = mongoose.models.HiddenGem || mongoose.model("HiddenGem", hiddenGemSchema);
