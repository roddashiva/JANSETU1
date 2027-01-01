const { isMongoConnected } = require("../config/mongoose");
const Destination = require("../models/Destination");
const State = require("../models/State");
const HiddenGem = require("../models/HiddenGem");
const { readCollection } = require("../config/db");

function strip(doc) {
  if (!doc) return null;
  const { _id, __v, ...rest } = doc;
  return rest;
}

async function getAllDestinations(state) {
  if (isMongoConnected()) {
    const query = state ? { state } : {};
    const docs = await Destination.find(query).lean();
    return docs.map(strip);
  }
  let destinations = readCollection("destinations");
  if (state) destinations = destinations.filter((d) => d.state === state);
  return destinations;
}

async function getDestinationByIdOrName(idOrName) {
  if (isMongoConnected()) {
    const doc = await Destination.findOne({
      $or: [{ id: idOrName }, { name: new RegExp(`^${idOrName}$`, "i") }]
    }).lean();
    return strip(doc);
  }
  const destinations = readCollection("destinations");
  return (
    destinations.find((d) => d.id === idOrName || d.name.toLowerCase() === idOrName.toLowerCase()) || null
  );
}

async function getStates() {
  if (isMongoConnected()) {
    const docs = await State.find().lean();
    return docs.map(strip);
  }
  return readCollection("states");
}

async function getHiddenGems({ state, category } = {}) {
  if (isMongoConnected()) {
    const query = {};
    if (state) query.state = state;
    if (category) query.category = new RegExp(`^${category}$`, "i");
    const docs = await HiddenGem.find(query).lean();
    return docs.map(strip);
  }
  let gems = readCollection("hiddenGems");
  if (state) gems = gems.filter((g) => g.state === state);
  if (category) gems = gems.filter((g) => g.category.toLowerCase() === category.toLowerCase());
  return gems;
}

module.exports = { getAllDestinations, getDestinationByIdOrName, getStates, getHiddenGems };
