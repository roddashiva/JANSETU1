const mongoose = require("mongoose");

let connected = false;

async function connectMongo() {
  const uri = process.env.DATABASE_URL;
  if (!uri) {
    console.log("[db] DATABASE_URL not set -- using JSON-file storage.");
    return false;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    connected = true;
    console.log("[db] Connected to MongoDB.");
    return true;
  } catch (err) {
    connected = false;
    console.warn("[db] MongoDB connection failed.");
    return false;
  }
}

function isMongoConnected() {
  return connected && mongoose.connection.readyState === 1;
}

module.exports = { connectMongo, isMongoConnected, mongoose };
