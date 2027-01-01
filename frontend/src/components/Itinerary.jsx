export default function Itinerary({ days }) {
  if (!days?.length) return null;

  return (
    <div className="itinerary">
      <h2>Day-wise Itinerary</h2>
      <div className="itinerary-list">
        {days.map((d) => (
          <div className="itinerary-day" key={d.day}>
            <div className="itinerary-day-header">
              <span className="day-badge">DAY {d.day}</span>
              <span>{d.title}</span>
            </div>
            {d.attractions?.length > 0 && (
              <div className="itinerary-block">
                <strong>Attractions:</strong> {d.attractions.join(", ")}
              </div>
            )}
            {d.hiddenGems?.length > 0 && (
              <div className="itinerary-block">
                <strong>Hidden Gems:</strong> {d.hiddenGems.join(", ")}
              </div>
            )}
            {d.activities?.length > 0 && (
              <div className="itinerary-block">
                <strong>Activities:</strong> {d.activities.join(", ")}
              </div>
            )}
            {d.foodRecommendations?.length > 0 && (
              <div className="itinerary-block">
                <strong>Food Recommendations:</strong> {d.foodRecommendations.join(", ")}
              </div>
            )}
            {!d.attractions?.length && !d.hiddenGems?.length && !d.activities?.length && (
              <div className="itinerary-block muted">
                No sample data yet for this destination -- free day to explore locally.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
