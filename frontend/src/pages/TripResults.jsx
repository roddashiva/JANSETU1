import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { tripApi } from "../services/api";
import MapView from "../components/MapView";
import WeatherWidget from "../components/WeatherWidget";
import TravelModeCompare from "../components/TravelModeCompare";
import BudgetSummary from "../components/BudgetSummary";
import DestinationCard from "../components/DestinationCard";
import Itinerary from "../components/Itinerary";

export default function TripResults() {
  const location = useLocation();
  const [trip, setTrip] = useState(location.state?.trip || null);
  const [planParams] = useState(location.state?.planParams || null);
  const [switching, setSwitching] = useState(false);

  if (!trip) {
    return (
      <div className="empty-state">
        <h2>No trip to show yet</h2>
        <p>Plan a trip first and your results will appear here.</p>
        <Link to="/plan" className="btn btn-primary">
          Plan a Trip
        </Link>
      </div>
    );
  }

  async function handleModeSelect(mode) {
    if (mode === trip.selectedTravelMode || !planParams) {
      // still update selection locally even without re-planning
      setTrip((t) => ({ ...t, selectedTravelMode: mode }));
      return;
    }
    setSwitching(true);
    try {
      const res = await tripApi.plan({ ...planParams, selectedTravelMode: mode });
      setTrip(res.trip);
    } catch (err) {
      // keep old trip if re-planning fails
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className="trip-results-page">
      {/* TRIP IDENTITY */}
      <section className="trip-identity">
        <div className="trip-identity-route">
          <span>{trip.startLocation.name}</span>
          <span className="route-arrow">→</span>
          <span>{trip.destination.name}</span>
        </div>
        <div className="trip-identity-meta">
          <span>📅 {trip.days} days</span>
          <span>👥 {trip.travelers} travelers</span>
          {trip.interests?.length > 0 && <span>🎯 {trip.interests.join(", ")}</span>}
        </div>
      </section>

      {/* KEY TRIP OVERVIEW */}
      <section className="key-overview">
        <h2>Key Trip Overview</h2>
        <div className="overview-grid">
          <div><span>Best Time to Visit</span><strong>{trip.keyOverview.bestTimeToVisit}</strong></div>
          <div><span>Recommended Duration</span><strong>{trip.keyOverview.recommendedDuration} days</strong></div>
          <div><span>Your Budget Range</span><strong>₹{trip.keyOverview.userBudgetRange.min.toLocaleString("en-IN")} – ₹{trip.keyOverview.userBudgetRange.max.toLocaleString("en-IN")}</strong></div>
          <div><span>Estimated Trip Cost</span><strong>₹{trip.budget.totalEstimatedCost.toLocaleString("en-IN")}</strong></div>
        </div>
      </section>

      {/* WEATHER */}
      <section className="section">
        <WeatherWidget location={trip.destination.name} />
      </section>

      {/* HOW TO REACH */}
      <section className="section">
        {switching && <p className="section-note">Updating budget for the new travel mode...</p>}
        <TravelModeCompare
          modes={trip.travelModes}
          selectedMode={trip.selectedTravelMode}
          onSelect={handleModeSelect}
          startName={trip.startLocation.name}
          destName={trip.destination.name}
        />
      </section>

      {/* INTERACTIVE MAP */}
      <section className="section">
        <h2>Interactive Map</h2>
        <MapView
          start={trip.startLocation}
          destination={trip.destination}
          pointsOfInterest={trip.destination.record?.pointsOfInterest || []}
          routeGeometry={trip.routeGeometry}
        />
      </section>

      {/* DESTINATION DISCOVERY */}
      <section className="section">
        <DestinationCard destination={trip.destination} />
      </section>

      {/* DAY-WISE ITINERARY */}
      <section className="section">
        <Itinerary days={trip.itinerary} />
      </section>

      {/* FINAL BUDGET SUMMARY */}
      <section className="section">
        <BudgetSummary budget={trip.budget} />
      </section>
    </div>
  );
}
