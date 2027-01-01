const destinationRepo = require("../repositories/destinationRepo");

async function getAllDestinations(req, res) {
  const { state } = req.query;
  const destinations = await destinationRepo.getAllDestinations(state);
  res.json({ destinations });
}

async function getDestinationById(req, res) {
  const destination = await destinationRepo.getDestinationByIdOrName(req.params.id);
  if (!destination) return res.status(404).json({ error: "Destination not found." });
  res.json({ destination });
}

async function getStates(req, res) {
  res.json({ states: await destinationRepo.getStates() });
}

async function getHiddenGems(req, res) {
  const { state, category } = req.query;
  res.json({ hiddenGems: await destinationRepo.getHiddenGems({ state, category }) });
}

module.exports = { getAllDestinations, getDestinationById, getStates, getHiddenGems };
