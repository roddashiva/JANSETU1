require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { connectMongo } = require("./config/mongoose");
const authRoutes = require("./routes/authRoutes");
const destinationRoutes = require("./routes/destinationRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const tripRoutes = require("./routes/tripRoutes");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "JanSetu API is running" }));

app.use("/api/auth", authRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/trips", tripRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Try to connect to MongoDB first (if DATABASE_URL is set); either way,
// the server starts -- repositories fall back to JSON-file storage
// automatically when Mongo isn't connected.
connectMongo().finally(() => {
  app.listen(PORT, () => {
    console.log(`JanSetu backend running on http://localhost:${PORT}`);
  });
});
