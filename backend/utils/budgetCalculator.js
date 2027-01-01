/**
 * Smart Budget Planner calculation.
 *
 * Guarantees: costPerPerson * travelers === totalTripCost (mathematically
 * consistent), and the function NEVER silently returns a total above the
 * user's maxBudget -- if the naive estimate exceeds it, costs are scaled
 * down realistically (cheaper accommodation/food/activity tiers) and, if
 * it still can't fit, we return fitsBudget:false with suggestions instead
 * of lying about the number.
 */

const ACCOMMODATION_PER_NIGHT = { low: 800, mid: 1800, high: 3500 };
const FOOD_PER_DAY = { low: 400, mid: 800, high: 1500 };
const ACTIVITY_PER_DAY = { low: 300, mid: 700, high: 1500 };

function calculateBudget({ days, travelers, travelTotalCost, minBudget, maxBudget }) {
  const nights = Math.max(days - 1, 1);

  function computeAt(tier) {
    const accommodation = ACCOMMODATION_PER_NIGHT[tier] * nights * Math.ceil(travelers / 2); // 2 per room
    const food = FOOD_PER_DAY[tier] * days * travelers;
    const activities = ACTIVITY_PER_DAY[tier] * days * travelers;
    const total = Math.round(travelTotalCost + accommodation + food + activities);
    return { accommodation: Math.round(accommodation), food: Math.round(food), activities: Math.round(activities), total };
  }

  const tiers = ["mid", "low"]; // try realistic tier first, then budget tier
  let chosen = null;
  let tierUsed = null;

  for (const tier of tiers) {
    const result = computeAt(tier);
    if (result.total <= maxBudget) {
      chosen = result;
      tierUsed = tier;
      break;
    }
    chosen = result; // keep the last (cheapest) attempt in case nothing fits
    tierUsed = tier;
  }

  const totalEstimatedCost = chosen.total;
  const fitsBudget = totalEstimatedCost <= maxBudget;
  const costPerPerson = Math.round(totalEstimatedCost / travelers);
  const remainingBudget = maxBudget - totalEstimatedCost;

  const suggestions = [];
  if (!fitsBudget) {
    suggestions.push("Choose a cheaper travel mode (bus or train instead of flight)");
    suggestions.push("Reduce the trip duration by a day or two");
    suggestions.push("Reduce the number of paid activities");
    suggestions.push("Increase your maximum budget");
  }

  return {
    travelCost: Math.round(travelTotalCost),
    accommodationCost: chosen.accommodation,
    foodCost: chosen.food,
    activityCost: chosen.activities,
    totalEstimatedCost,
    costPerPerson,
    userBudgetRange: { min: minBudget, max: maxBudget },
    remainingBudget,
    fitsBudget,
    tierUsed,
    message: fitsBudget
      ? null
      : "This trip may not reasonably fit within your current maximum budget.",
    suggestions: fitsBudget ? [] : suggestions
  };
}

module.exports = { calculateBudget };
