/**
 * Real road routing via OSRM's free public demo server (no API key).
 *
 * IMPORTANT: router.project-osrm.org is a shared demo instance meant for
 * light testing, not production traffic -- see https://project-osrm.org.
 * For a real deployment, self-host OSRM or use a paid provider
 * (OpenRouteService, Mapbox Directions, Google Directions), swapping only
 * this file.
 *
 * Falls back to null (caller uses the straight-line estimate instead) if
 * OSRM is unreachable or returns no route -- e.g. across large water
 * bodies, or if the demo server is rate-limiting us.
 */
const fetch = require("node-fetch");

async function getRoadRoute(startLat, startLng, destLat, destLng) {
  const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${destLng},${destLat}?overview=full&geometries=geojson`;

  try {
    const response = await fetch(url, { timeout: 6000 });
    if (!response.ok) return null;

    const data = await response.json();
    if (data.code !== "Ok" || !data.routes?.length) return null;

    const route = data.routes[0];
    return {
      distanceKm: Math.round((route.distance / 1000) * 10) / 10,
      durationMinutes: Math.round(route.duration / 60),
      // GeoJSON gives [lng, lat] -- flip to [lat, lng] for Leaflet
      geometry: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      isLiveRoute: true
    };
  } catch (err) {
    console.warn("[routing] OSRM lookup failed, falling back to straight-line estimate:", err.message);
    return null;
  }
}

module.exports = { getRoadRoute };
