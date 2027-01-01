require("dotenv").config();
const { connectMongo, mongoose } = require("./config/mongoose");

async function seedCatalog() {
  for (const [model, rows] of [
    [require("./models/State"), require("./data/states.json")],
    [require("./models/Destination"), require("./data/destinations.json")],
    [require("./models/HiddenGem"), require("./data/hiddenGems.json")]
  ]) {
    if (!rows.length) continue;
    await model.bulkWrite(rows.map(row => ({
      updateOne: { filter: { id: row.id }, update: { $setOnInsert: row }, upsert: true }
    })));
  }
}

module.exports = { seedCatalog };

if (require.main === module) {
  connectMongo().then(async connected => {
    if (!connected) throw new Error("MongoDB unavailable");
    await seedCatalog();
  }).catch(() => {
    console.error("Could not seed MongoDB. Check DATABASE_URL and database permissions.");
    process.exitCode = 1;
  }).finally(() => mongoose.disconnect());
}
