/**
 * Geocoding via OpenStreetMap's free Nominatim API (no key required).
 * Nominatim's usage policy requires a descriptive User-Agent and asks
 * that you don't hammer it with requests -- fine for a student prototype,
 * but add caching or a paid provider before any real production traffic.
 */
const fetch = require("node-fetch");

async function geocodeLocation(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
    query
  )}`;

  const response = await fetch(url, {
    headers: { "User-Agent": "JanSetu-SmartTourism/1.0 (student project)" }
  });

  if (!response.ok) {
    const err = new Error("Geocoding service failed");
    err.status = 502;
    err.publicMessage = "Location lookup service is currently unavailable.";
    throw err;
  }

  const results = await response.json();
  if (!results.length) {
    const err = new Error("Location not found");
    err.status = 404;
    err.publicMessage = "Location could not be found. Please enter a more specific location.";
    throw err;
  }

  return {
    lat: parseFloat(results[0].lat),
    lng: parseFloat(results[0].lon),
    displayName: results[0].display_name
  };
}

module.exports = { geocodeLocation };
