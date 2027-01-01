function inr(n) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export default function BudgetSummary({ budget }) {
  if (!budget) return null;

  return (
    <div className="budget-summary">
      <h2>Final Budget Summary</h2>

      {!budget.fitsBudget && (
        <div className="budget-warning">
          <p><strong>{budget.message}</strong></p>
          <ul>
            {budget.suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="budget-grid">
        <div className="budget-row"><span>Travel Cost</span><strong>{inr(budget.travelCost)}</strong></div>
        <div className="budget-row"><span>Accommodation Cost</span><strong>{inr(budget.accommodationCost)}</strong></div>
        <div className="budget-row"><span>Food Cost</span><strong>{inr(budget.foodCost)}</strong></div>
        <div className="budget-row"><span>Activity Cost</span><strong>{inr(budget.activityCost)}</strong></div>
        <div className="budget-row total"><span>Total Estimated Cost</span><strong>{inr(budget.totalEstimatedCost)}</strong></div>
        <div className="budget-row"><span>Cost Per Person</span><strong>{inr(budget.costPerPerson)}</strong></div>
        <div className="budget-row"><span>Your Budget Range</span><strong>{inr(budget.userBudgetRange.min)} – {inr(budget.userBudgetRange.max)}</strong></div>
        <div className={`budget-row ${budget.remainingBudget < 0 ? "negative" : "positive"}`}>
          <span>Remaining Budget</span>
          <strong>{inr(budget.remainingBudget)}</strong>
        </div>
      </div>
    </div>
  );
}
