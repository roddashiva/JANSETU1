/**
 * Loads the sample JSON data (backend/data/*.json) into real MongoDB.
 * Only needed if you're using DATABASE_URL -- the JSON-file fallback
 * store needs no seeding, it reads those files directly.
 *
 * Usage:
 *   1. Set DATABASE_URL in backend/.env
 *   2. npm run seed
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { connectMongo, mongoose } = require("./config/mongoose");
const Destination = require("./models/Destination");
const State = require("./models/State");
const HiddenGem = require("./models/HiddenGem");

async function seed() {
  const connected = await connectMongo();
  if (!connected) {
    console.error("Could not connect to MongoDB -- check DATABASE_URL in backend/.env");
    process.exit(1);
  }

  const dataDir = path.join(__dirname, "data");
  const destinations = JSON.parse(fs.readFileSync(path.join(dataDir, "destinations.json")));
  const states = JSON.parse(fs.readFileSync(path.join(dataDir, "states.json")));
  const hiddenGems = JSON.parse(fs.readFileSync(path.join(dataDir, "hiddenGems.json")));

  await Destination.deleteMany({});
  await Destination.insertMany(destinations);
  console.log(`Seeded ${destinations.length} destinations.`);

  await State.deleteMany({});
  await State.insertMany(states);
  console.log(`Seeded ${states.length} states.`);

  await HiddenGem.deleteMany({});
  await HiddenGem.insertMany(hiddenGems);
  console.log(`Seeded ${hiddenGems.length} hidden gems.`);

  console.log("Seeding complete. Users and trips are created naturally through the app, not seeded.");
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
