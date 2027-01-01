import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { destinationApi } from "../services/api";

const CATEGORIES = [
  { icon: "🌿", label: "Nature" },
  { icon: "🏛️", label: "Heritage" },
  { icon: "🎭", label: "Culture" },
  { icon: "🏔️", label: "Adventure" },
  { icon: "🍴", label: "Local Experiences" }
];

export default function Home() {
  const [gems, setGems] = useState([]);
  const [states, setStates] = useState([]);

  useEffect(() => {
    destinationApi.getHiddenGems({}).then((res) => setGems(res.hiddenGems.slice(0, 3))).catch(() => {});
    destinationApi.getStates().then((res) => setStates(res.states)).catch(() => {});
  }, []);

  return (
    <div className="home-page">
      <section className="hero">
        <h1>Discover India Beyond the Usual</h1>
        <p>Plan personalized trips based on your interests, time, and budget while discovering India's hidden destinations.</p>
        <Link to="/plan" className="btn btn-primary btn-lg">
          Plan My Trip
        </Link>
      </section>

      <section className="section">
        <h2>Popular Travel Categories</h2>
        <div className="category-grid">
          {CATEGORIES.map((c) => (
            <div className="category-card" key={c.label}>
              <span className="category-icon">{c.icon}</span>
              <span>{c.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Hidden Gems Preview</h2>
          <Link to="/hidden-gems">See all →</Link>
        </div>
        <div className="card-grid">
          {gems.map((g) => (
            <div className="destination-card" key={g.id}>
              <div className="card-tag">{g.category}</div>
              <h3>{g.name}</h3>
              <p>{g.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Explore India by State</h2>
          <Link to="/explore">See all →</Link>
        </div>
        <div className="chip-row">
          {states.map((s) => (
            <span className="chip" key={s.id}>
              {s.name}
            </span>
          ))}
        </div>
      </section>

      <section className="section how-it-works">
        <h2>How JanSetu Works</h2>
        <div className="steps-grid">
          <div className="step-card"><span>1</span><p>Tell us where you're starting, where you want to go, your days, travelers and budget.</p></div>
          <div className="step-card"><span>2</span><p>JanSetu compares travel modes, checks the weather, and maps the route.</p></div>
          <div className="step-card"><span>3</span><p>Get a day-wise itinerary with hidden gems and a budget that fits.</p></div>
        </div>
      </section>

      <section className="section why-choose">
        <h2>Why Choose JanSetu</h2>
        <ul className="why-list">
          <li>Real hidden gems, not just the same 10 tourist spots</li>
          <li>Budget-honest planning -- no hidden cost surprises</li>
          <li>Built for India, state by state</li>
        </ul>
      </section>
    </div>
  );
}
