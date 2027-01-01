/**
 * Estimates travel duration and cost for each travel mode, based on the
 * straight-line distance between two coordinates. This is a rough,
 * clearly-labelled ESTIMATE -- no live transport API is connected.
 * Swap `estimateDistanceKm` for a real routing API (e.g. OpenRouteService,
 * Google Directions) later without changing the shape of this module.
 */

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

// Haversine formula -- straight-line ("as the crow flies") distance
function estimateDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Real road distance is longer than straight-line; apply a rough road factor
  return R * c * 1.3;
}

const MODE_CONFIG = {
  bus: { avgSpeedKmh: 45, costPerKm: 1.3, baseFee: 100, minCost: 300 },
  train: { avgSpeedKmh: 55, costPerKm: 1.1, baseFee: 150, minCost: 350 },
  flight: { avgSpeedKmh: 550, costPerKm: 6.5, baseFee: 1800, minCost: 2500 },
  road: { avgSpeedKmh: 50, costPerKm: 8, baseFee: 0, minCost: 500 } // self-drive/cab, cost shared across group
};

function estimateTravelModes({ startLat, startLng, destLat, destLng, travelers, roadRoute = null }) {
  const straightLineDistanceKm = estimateDistanceKm(startLat, startLng, destLat, destLng);

  const modes = Object.entries(MODE_CONFIG).map(([mode, cfg]) => {
    // Bus and road travel actually follow roads -- use the real OSRM
    // distance/duration when we have one, since it's meaningfully more
    // accurate than the straight-line estimate for those two modes.
    const useRealRoute = roadRoute && (mode === "bus" || mode === "road");
    const distanceKm = useRealRoute ? roadRoute.distanceKm : straightLineDistanceKm;
    const durationHours = useRealRoute
      ? roadRoute.durationMinutes / 60
      : distanceKm / cfg.avgSpeedKmh;

    let costPerPerson = Math.round(cfg.baseFee + distanceKm * cfg.costPerKm);
    costPerPerson = Math.max(costPerPerson, cfg.minCost);

    // Road travel (cab/self-drive) cost is typically for the whole vehicle,
    // shared across travelers rather than multiplied per person.
    const isShared = mode === "road";
    const totalCost = isShared
      ? Math.round(costPerPerson * Math.max(1, Math.ceil(travelers / 4))) // 1 vehicle per 4 people
      : Math.round(costPerPerson * travelers);
    const effectiveCostPerPerson = isShared
      ? Math.round(totalCost / travelers)
      : costPerPerson;

    return {
      mode,
      label: { bus: "Bus", train: "Train", flight: "Flight", road: "Road Travel" }[mode],
      distanceKm: Math.round(distanceKm),
      estimatedDurationHours: Math.round(durationHours * 10) / 10,
      estimatedCostPerPerson: effectiveCostPerPerson,
      estimatedTotalCost: totalCost,
      isEstimated: !useRealRoute,
      isLiveRoute: useRealRoute
    };
  });

  return modes;
}

module.exports = { estimateTravelModes, estimateDistanceKm };
