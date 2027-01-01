const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");

function readCollection(name) {
  if (process.env.DATABASE_URL) throw new Error("JSON storage disabled with MongoDB");
  const file = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf-8");
  return raw.trim() ? JSON.parse(raw) : [];
}

function writeCollection(name, data) {
  if (process.env.DATABASE_URL) throw new Error("JSON storage disabled with MongoDB");
  const file = path.join(DATA_DIR, `${name}.json`);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}

module.exports = { readCollection, writeCollection };
