const MODE_ICONS = { bus: "🚌", train: "🚆", flight: "✈️", road: "🚗" };

export default function TravelModeCompare({ modes, selectedMode, onSelect, startName, destName }) {
  return (
    <div className="travel-mode-compare">
      <h2>How to Reach</h2>
      <p className="section-note">
        {startName} → {destName} (estimated -- no live transport API connected)
      </p>
      <div className="mode-grid">
        {modes.map((m) => (
          <button
            key={m.mode}
            className={`mode-card ${selectedMode === m.mode ? "selected" : ""}`}
            onClick={() => onSelect(m.mode)}
            type="button"
          >
            {selectedMode === m.mode && <span className="mode-selected-badge">Selected</span>}
            <div className="mode-icon">{MODE_ICONS[m.mode]}</div>
            <div className="mode-label">{m.label}</div>
            <div className="mode-detail">~{m.estimatedDurationHours} hrs</div>
            <div className="mode-detail">₹{m.estimatedCostPerPerson.toLocaleString("en-IN")} / person</div>
            <div className="mode-detail muted">
              ₹{m.estimatedTotalCost.toLocaleString("en-IN")} total ({m.isLiveRoute ? "Live road distance" : "Estimated"})
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
