import { useEffect, useState } from "react";
import { destinationApi } from "../services/api";

export default function ExploreStates() {
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [gems, setGems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    destinationApi.getStates().then((res) => {
      setStates(res.states);
      setLoading(false);
    });
  }, []);

  function selectState(state) {
    setSelectedState(state);
    destinationApi.getAll(state.id).then((res) => setDestinations(res.destinations));
    destinationApi.getHiddenGems({ state: state.id }).then((res) => setGems(res.hiddenGems));
  }

  if (loading) return <div className="page-loading">Loading states...</div>;

  return (
    <div className="explore-page">
      <h1>Explore India by State</h1>
      <div className="state-chip-row">
        {states.map((s) => (
          <button
            key={s.id}
            className={`chip-toggle ${selectedState?.id === s.id ? "active" : ""}`}
            onClick={() => selectState(s)}
          >
            {s.name}
          </button>
        ))}
      </div>

      {selectedState && (
        <div className="state-detail">
          <h2>{selectedState.name}</h2>

          <h3>Destinations</h3>
          {destinations.length === 0 && <p className="muted">No sample destinations added for this state yet.</p>}
          <div className="card-grid">
            {destinations.map((d) => (
              <div className="destination-card" key={d.id}>
                <h3>{d.name}</h3>
                <p>{d.description}</p>
                <p className="muted">Best time: {d.bestTimeToVisit}</p>
              </div>
            ))}
          </div>

          <h3>Hidden Gems</h3>
          {gems.length === 0 && <p className="muted">No hidden gems catalogued for this state yet.</p>}
          <div className="card-grid">
            {gems.map((g) => (
              <div className="destination-card gem-card" key={g.id}>
                <div className="card-tag">{g.category}</div>
                <h3>{g.name}</h3>
                <p>{g.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
