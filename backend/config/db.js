/**
 * JanSetu data layer.
 *
 * For a student prototype we use simple JSON files on disk as the
 * "database" (backend/data/*.json). This means the whole project runs
 * with zero external services -- no MongoDB install, no Atlas account.
 *
 * WHEN YOU'RE READY FOR REAL MONGODB:
 * 1. npm install mongoose
 * 2. Set DATABASE_URL in .env to your MongoDB connection string
 * 3. Replace the read/write helpers below with Mongoose models
 *    (Users, Trips, Destinations, HiddenGems, States collections --
 *    the shapes already match the JSON files in /data, so migration
 *    is mostly copy-pasting the JSON as seed documents).
 */

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");

function readCollection(name) {
  const file = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf-8");
  return raw.trim() ? JSON.parse(raw) : [];
}

function writeCollection(name, data) {
  const file = path.join(DATA_DIR, `${name}.json`);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}

module.exports = { readCollection, writeCollection };
