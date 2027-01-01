export default function DestinationCard({ destination }) {
  if (!destination) return null;
  const record = destination.record || destination;

  return (
    <div className="destination-discovery">
      <h2>Destination Discovery: {record.name}</h2>
      <p>{record.description}</p>

      <div className="discovery-grid">
        {record.attractions?.length > 0 && (
          <div>
            <h4>Famous Attractions</h4>
            <ul>{record.attractions.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
        )}
        {record.hiddenGems?.length > 0 && (
          <div>
            <h4>Hidden Gems</h4>
            <ul>{record.hiddenGems.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
        )}
        {record.localFood?.length > 0 && (
          <div>
            <h4>Local Food</h4>
            <ul>{record.localFood.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
        )}
        {record.culturalExperiences?.length > 0 && (
          <div>
            <h4>Cultural Experiences</h4>
            <ul>{record.culturalExperiences.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
        )}
      </div>

      {record.travelTips && (
        <p className="travel-tip">💡 <strong>Travel Tip:</strong> {record.travelTips}</p>
      )}
    </div>
  );
}
