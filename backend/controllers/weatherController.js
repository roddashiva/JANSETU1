const fetch = require("node-fetch");
const { geocodeLocation } = require("../utils/geocode");

function adviceFor(tempC, condition, windKph) {
  const advice = [];
  const cond = (condition || "").toLowerCase();

  if (cond.includes("rain") || cond.includes("drizzle") || cond.includes("thunder")) {
    advice.push("Carry rain protection.");
  } else if (tempC >= 30) {
    advice.push("Consider outdoor activities during cooler hours.");
  } else if (tempC <= 15) {
    advice.push("Pack warm layers for cooler temperatures.");
  } else {
    advice.push("Good weather for sightseeing.");
  }

  if (windKph >= 30) {
    advice.push("Windy conditions -- secure loose belongings on outdoor trips.");
  }

  return advice;
}

async function getWeather(req, res) {
  const { location } = req.query;
  if (!location) {
    return res.status(400).json({ error: "A location query parameter is required." });
  }

  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey || apiKey === "your_openweathermap_api_key_here") {
    return res.status(503).json({
      error: "Weather information is currently unavailable.",
      detail: "WEATHER_API_KEY is not configured on the server. Add a free key from openweathermap.org to backend/.env"
    });
  }

  try {
    const geo = await geocodeLocation(location);
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${geo.lat}&lon=${geo.lng}&units=metric&appid=${apiKey}`;
    const response = await fetch(url);

    if (!response.ok) {
      return res.status(503).json({ error: "Weather information is currently unavailable." });
    }

    const data = await response.json();
    const tempC = data.main.temp;
    const condition = data.weather?.[0]?.main || "Unknown";
    const windKph = Math.round((data.wind?.speed || 0) * 3.6);

    res.json({
      location: geo.displayName,
      temperatureC: Math.round(tempC),
      condition,
      humidity: data.main.humidity,
      windSpeedKph: windKph,
      advice: adviceFor(tempC, condition, windKph),
      isLive: true
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.publicMessage });
    console.error(err);
    res.status(503).json({ error: "Weather information is currently unavailable." });
  }
}

module.exports = { getWeather };
