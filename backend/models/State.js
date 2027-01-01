const { mongoose } = require("../config/mongoose");

const stateSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  region: String
});

module.exports = mongoose.models.State || mongoose.model("State", stateSchema);
