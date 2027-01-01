import { useEffect, useState } from "react";
import { destinationApi } from "../services/api";

const CATEGORIES = ["Nature", "Heritage", "Culture", "Adventure", "Local Experiences"];

export default function HiddenGems() {
  const [gems, setGems] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    destinationApi.getHiddenGems(category ? { category } : {}).then((res) => {
      setGems(res.hiddenGems);
      setLoading(false);
    });
  }, [category]);

  return (
    <div className="hidden-gems-page">
      <h1>Hidden Gems</h1>
      <p className="planner-subtitle">
        JanSetu's core mission: surfacing the destinations that don't make it onto the usual itinerary.
      </p>

      <div className="state-chip-row">
        <button className={`chip-toggle ${!category ? "active" : ""}`} onClick={() => setCategory(null)}>
          All
        </button>
        {CATEGORIES.map((c) => (
          <button key={c} className={`chip-toggle ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="page-loading">Loading hidden gems...</div>
      ) : (
        <div className="card-grid">
          {gems.map((g) => (
            <div className="destination-card gem-card" key={g.id}>
              <div className="card-tag">{g.category}</div>
              <h3>{g.name}</h3>
              <p>{g.description}</p>
              <p className="why-special">✨ {g.whySpecial}</p>
              <div className="gem-meta">
                <span>Best time: {g.bestTimeToVisit}</span>
                <span>Budget: {g.budgetLevel}</span>
              </div>
              <p className="travel-tip">💡 {g.travelTips}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
