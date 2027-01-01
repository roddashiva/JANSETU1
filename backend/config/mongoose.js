/**
 * Optional real MongoDB connection.
 *
 * JanSetu works with ZERO setup using the JSON-file store in config/db.js.
 * Setting DATABASE_URL in .env upgrades every repository (see
 * backend/repositories/) to talk to real MongoDB instead -- no other code
 * changes needed. If the connection fails or DATABASE_URL isn't set, the
 * app automatically falls back to the JSON files and logs why, so a demo
 * never breaks just because Mongo isn't running.
 */
const mongoose = require("mongoose");

let connected = false;

async function connectMongo() {
  const uri = process.env.DATABASE_URL;
  if (!uri) {
    console.log("[db] DATABASE_URL not set -- using JSON-file storage.");
    return false;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    connected = true;
    console.log("[db] Connected to MongoDB.");
    return true;
  } catch (err) {
    connected = false;
    console.warn(`[db] Could not connect to MongoDB (${err.message}). Falling back to JSON-file storage.`);
    return false;
  }
}

function isMongoConnected() {
  return connected && mongoose.connection.readyState === 1;
}

module.exports = { connectMongo, isMongoConnected, mongoose };
