import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { tripApi } from "../services/api";

const INTERESTS = ["Nature", "History", "Adventure", "Beaches", "Culture", "Food"];

export default function TripPlanner() {
  const [form, setForm] = useState({
    startLocation: "",
    destination: "",
    days: 3,
    travelers: 2,
    minBudget: "",
    maxBudget: "",
    interests: []
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function toggleInterest(interest) {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(interest)
        ? f.interests.filter((i) => i !== interest)
        : [...f.interests, interest]
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.startLocation.trim() || !form.destination.trim()) {
      setError("Please enter both a starting location and a destination.");
      return;
    }
    if (!form.minBudget || !form.maxBudget || Number(form.minBudget) > Number(form.maxBudget)) {
      setError("Please enter a valid budget range (minimum ≤ maximum).");
      return;
    }

    setLoading(true);
    try {
      const res = await tripApi.plan({
        ...form,
        days: Number(form.days),
        travelers: Number(form.travelers),
        minBudget: Number(form.minBudget),
        maxBudget: Number(form.maxBudget)
      });
      navigate("/trip-results", {
        state: {
          trip: res.trip,
          planParams: {
            ...form,
            days: Number(form.days),
            travelers: Number(form.travelers),
            minBudget: Number(form.minBudget),
            maxBudget: Number(form.maxBudget)
          }
        }
      });
    } catch (err) {
      setError(err.response?.data?.error || "Could not plan this trip. Please check your locations and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="planner-page">
      <h1>Smart Trip Planner</h1>
      <p className="planner-subtitle">Tell us your trip basics and JanSetu will build the rest.</p>

      <form className="planner-form" onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="form-row">
          <div className="form-field">
            <label>📍 Starting Location</label>
            <input
              value={form.startLocation}
              onChange={(e) => update("startLocation", e.target.value)}
              placeholder="e.g. Bhimavaram"
            />
          </div>
          <div className="form-field">
            <label>🎯 Destination</label>
            <input
              value={form.destination}
              onChange={(e) => update("destination", e.target.value)}
              placeholder="e.g. Hampi"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>📅 Number of Days</label>
            <input type="number" min="1" max="30" value={form.days} onChange={(e) => update("days", e.target.value)} />
          </div>
          <div className="form-field">
            <label>👥 Number of Travelers</label>
            <input type="number" min="1" max="20" value={form.travelers} onChange={(e) => update("travelers", e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>💰 Minimum Budget (₹)</label>
            <input type="number" min="0" value={form.minBudget} onChange={(e) => update("minBudget", e.target.value)} placeholder="25000" />
          </div>
          <div className="form-field">
            <label>💰 Maximum Budget (₹)</label>
            <input type="number" min="0" value={form.maxBudget} onChange={(e) => update("maxBudget", e.target.value)} placeholder="40000" />
          </div>
        </div>

        <div className="form-field">
          <label>Interests</label>
          <div className="interest-chips">
            {INTERESTS.map((i) => (
              <button
                type="button"
                key={i}
                className={`chip-toggle ${form.interests.includes(i) ? "active" : ""}`}
                onClick={() => toggleInterest(i)}
              >
                {i}
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
          {loading ? "Building your trip..." : "Generate My Trip"}
        </button>
      </form>
    </div>
  );
}
