const destinationRepo = require("../repositories/destinationRepo");
const tripRepo = require("../repositories/tripRepo");
const { geocodeLocation } = require("../utils/geocode");
const { getRoadRoute } = require("../utils/routing");
const { estimateTravelModes } = require("../utils/travelModeCalculator");
const { calculateBudget } = require("../utils/budgetCalculator");
const { generateItinerary } = require("../utils/itineraryGenerator");

async function planTrip(req, res) {
  const {
    startLocation,
    destination,
    days,
    travelers,
    minBudget,
    maxBudget,
    interests = [],
    selectedTravelMode // optional: "bus" | "train" | "flight" | "road"
  } = req.body;

  // ---- Validation ----
  if (!startLocation || !destination) {
    return res.status(400).json({ error: "Starting location and destination are required." });
  }
  const numDays = parseInt(days, 10);
  const numTravelers = parseInt(travelers, 10);
  const min = parseFloat(minBudget);
  const max = parseFloat(maxBudget);

  if (!numDays || numDays < 1) {
    return res.status(400).json({ error: "Number of days must be at least 1." });
  }
  if (!numTravelers || numTravelers < 1) {
    return res.status(400).json({ error: "Number of travelers must be at least 1." });
  }
  if (isNaN(min) || isNaN(max) || min <= 0 || max <= 0) {
    return res.status(400).json({ error: "Please provide a valid minimum and maximum budget." });
  }
  if (min > max) {
    return res.status(400).json({ error: "Minimum budget cannot be greater than maximum budget." });
  }

  // ---- Geocode start + destination (works for ANY place name, not just seeded ones) ----
  let startGeo, destGeo;
  try {
    [startGeo, destGeo] = await Promise.all([
      geocodeLocation(startLocation),
      geocodeLocation(destination)
    ]);
  } catch (err) {
    return res.status(err.status || 502).json({ error: err.publicMessage || "Location lookup failed." });
  }

  // ---- Real road route (OSRM) -- used for the map polyline and for
  // bus/road travel-mode accuracy. Falls back to null (straight-line
  // estimate) automatically if the routing service is unreachable. ----
  const roadRoute = await getRoadRoute(startGeo.lat, startGeo.lng, destGeo.lat, destGeo.lng);

  // ---- Match against seeded destination data if we have it, else build a minimal record ----
  let destinationRecord = await destinationRepo.getDestinationByIdOrName(destination);
  if (!destinationRecord) {
    destinationRecord = {
      id: destination.toLowerCase().replace(/\s+/g, "-"),
      name: destination,
      state: null,
      lat: destGeo.lat,
      lng: destGeo.lng,
      description: `${destination} -- detailed local guide data isn't in JanSetu's sample dataset yet. Attractions below are placeholders; add real entries in backend/data/destinations.json or the destinations collection.`,
      attractions: [],
      hiddenGems: [],
      localFood: [],
      culturalExperiences: [],
      bestTimeToVisit: "Varies by season -- check closer to your travel date.",
      recommendedDurationDays: numDays,
      budgetRange: { min, max, per: "person" },
      travelTips: "Research recent traveler reviews before finalizing your plan.",
      pointsOfInterest: []
    };
  }

  // ---- Travel mode comparison ----
  const travelModes = estimateTravelModes({
    startLat: startGeo.lat,
    startLng: startGeo.lng,
    destLat: destGeo.lat,
    destLng: destGeo.lng,
    travelers: numTravelers,
    roadRoute
  });

  const chosenMode =
    travelModes.find((m) => m.mode === selectedTravelMode) ||
    travelModes.reduce((cheapest, m) => (m.estimatedTotalCost < cheapest.estimatedTotalCost ? m : cheapest));

  // ---- Budget ----
  const budget = calculateBudget({
    days: numDays,
    travelers: numTravelers,
    travelTotalCost: chosenMode.estimatedTotalCost,
    minBudget: min,
    maxBudget: max
  });

  // ---- Related hidden gems ----
  const allGems = await destinationRepo.getHiddenGems({});
  const relatedGemObjects = allGems.filter((g) => g.nearDestination === destinationRecord.id);
  const relatedGemNames = relatedGemObjects.length
    ? relatedGemObjects.map((g) => g.name)
    : destinationRecord.hiddenGems;

  // ---- Itinerary ----
  const itinerary = generateItinerary({
    destination: destinationRecord,
    days: numDays,
    interests,
    relatedHiddenGems: relatedGemNames
  });

  const tripResult = {
    id: `trip_${Date.now()}`,
    createdAt: new Date().toISOString(),
    startLocation: { name: startLocation, ...startGeo },
    destination: { name: destination, ...destGeo, record: destinationRecord },
    days: numDays,
    travelers: numTravelers,
    interests,
    keyOverview: {
      bestTimeToVisit: destinationRecord.bestTimeToVisit,
      recommendedDuration: destinationRecord.recommendedDurationDays,
      userBudgetRange: { min, max }
    },
    travelModes,
    selectedTravelMode: chosenMode.mode,
    routeGeometry: roadRoute
      ? { coordinates: roadRoute.geometry, isLiveRoute: true, source: "OSRM" }
      : { coordinates: null, isLiveRoute: false, source: "straight-line estimate" },
    budget,
    hiddenGems: relatedGemObjects,
    itinerary
  };

  // Persist trip if the user is logged in (optional -- planTrip works for guests too)
  try {
    if (req.user) {
      await tripRepo.create({ ...tripResult, userId: req.user.id });
    }
  } catch (e) {
    console.warn("Could not save trip:", e.message);
  }

  res.json({ trip: tripResult });
}

async function getMyTrips(req, res) {
  const trips = await tripRepo.findByUser(req.user.id);
  res.json({ trips });
}

module.exports = { planTrip, getMyTrips };
