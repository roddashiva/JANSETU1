const { isMongoConnected } = require("../config/mongoose");
const Trip = require("../models/Trip");
const { readCollection, writeCollection } = require("../config/db");

async function create(tripData) {
  if (isMongoConnected()) {
    const doc = await Trip.create(tripData);
    return doc.toObject();
  }
  const trips = readCollection("trips");
  trips.push(tripData);
  writeCollection("trips", trips);
  return tripData;
}

async function findByUser(userId) {
  if (isMongoConnected()) {
    return Trip.find({ userId }).sort({ createdAt: -1 }).lean();
  }
  const trips = readCollection("trips");
  return trips.filter((t) => t.userId === userId);
}

module.exports = { create, findByUser };
