/**
 * Generates a simple day-wise itinerary from a destination's attractions,
 * hidden gems and food list, spread across the requested number of days.
 * Keeps each day's items grouped together (rather than randomly scattered)
 * to avoid suggesting geographically distant hops on the same day.
 */

function chunk(arr, parts) {
  if (arr.length === 0 || parts <= 0) return Array.from({ length: parts }, () => []);
  const result = Array.from({ length: parts }, () => []);
  arr.forEach((item, i) => result[i % parts].push(item));
  return result;
}

function generateItinerary({ destination, days, interests = [], relatedHiddenGems = [] }) {
  const attractions = destination.attractions || [];
  const hiddenGems = relatedHiddenGems.length ? relatedHiddenGems : destination.hiddenGems || [];
  const food = destination.localFood || [];
  const cultural = destination.culturalExperiences || [];

  const attractionChunks = chunk(attractions, days);
  const gemChunks = chunk(hiddenGems, days);
  const foodChunks = chunk(food, days);
  const culturalChunks = chunk(cultural, days);

  const itinerary = [];
  for (let d = 0; d < days; d++) {
    itinerary.push({
      day: d + 1,
      title: d === 0 ? `Arrival & ${destination.name} highlights` : `Day ${d + 1} in ${destination.name}`,
      attractions: attractionChunks[d] || [],
      hiddenGems: gemChunks[d] || [],
      activities: culturalChunks[d] || [],
      foodRecommendations: foodChunks[d] || [],
      matchedInterests: interests
    });
  }
  return itinerary;
}

module.exports = { generateItinerary };
