require("dotenv").config();
const path = require("node:path");
const production = process.env.NODE_ENV === "production";
if (production && (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith("replace_this"))) {
  throw new Error("Configure JWT_SECRET before starting in production.");
}
if (!process.env.CLIENT_URL && process.env.RENDER_EXTERNAL_URL) {
  process.env.CLIENT_URL = process.env.RENDER_EXTERNAL_URL;
}
const express = require("express");
const cors = require("cors");

const { connectMongo, isMongoConnected } = require("./config/mongoose");
const authRoutes = require("./routes/authRoutes");
const destinationRoutes = require("./routes/destinationRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const tripRoutes = require("./routes/tripRoutes");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.use("/api", (req, res, next) => {
  if (process.env.DATABASE_URL && !isMongoConnected()) {
    return res.status(503).json({ error: "Database unavailable" });
  }
  next();
});
app.get("/api/health", (req, res) => res.json({ status: "JanSetu API is running" }));

app.use("/api/auth", authRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/trips", tripRoutes);

app.use("/api", notFound);
if (production) {
  const dist = path.resolve(__dirname, "../frontend/dist");
  app.use(express.static(dist));
  app.get("*", (req, res, next) => {
    if (!req.accepts("html") || path.extname(req.path)) return next();
    res.sendFile(path.join(dist, "index.html"));
  });
}
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  if (await connectMongo()) {
    await require("./seed").seedCatalog();
  } else if (process.env.DATABASE_URL) {
    throw new Error("Check DATABASE_URL and MongoDB network access.");
  }
  app.listen(PORT, "0.0.0.0", () => console.log("JanSetu listening on port", PORT));
}

start().catch(() => {
  console.error("JanSetu startup failed. Check database connectivity and catalog data.");
  process.exit(1);
});
