import React, { useState } from "react";
import { adjustFitnessPlan } from "../utils/geminiApi";

export default function ScheduleAdjuster({ apiKey, currentPlan, onPlanUpdate }) {
  const [request, setRequest] = useState("");
  const [loading, setLoading] = useState(false);
  const [adjustmentResult, setAdjustmentResult] = useState(null);

  const quickRequests = [
    "I missed yesterday's workout, how do I catch up?",
    "My lower back is sore, replace any heavy back squats.",
    "I only have 20 minutes today, compress today's workout.",
    "I am traveling today and have no equipment, adjust to bodyweight.",
  ];

  const handleAdjust = async (reqText) => {
    const textToSubmit = reqText || request;
    if (!textToSubmit.trim()) return alert("Please enter an adjustment request.");
    if (!apiKey) return alert("Please configure your Gemini API Key in Settings first.");

    setLoading(true);
    setAdjustmentResult(null);

    try {
      const result = await adjustFitnessPlan(apiKey, currentPlan, textToSubmit);
      setAdjustmentResult(result);
      setRequest("");
    } catch (err) {
      alert("Failed to adjust plan: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (adjustmentResult && adjustmentResult.updatedWorkoutPlan) {
      onPlanUpdate({
        ...currentPlan,
        workoutPlan: adjustmentResult.updatedWorkoutPlan,
      });
      setAdjustmentResult(null);
      alert("Schedule updated successfully! View the Workout Routine tab.");
    }
  };

  return (
    <div className="glass-panel animate-fade-in-up" style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
      <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem" }} className="text-gradient">
        Adjust Workout Schedule
      </h2>
      <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
        Missed a day? Injured? Time-constrained? Let your AI trainer adapt the schedule instantly.
      </p>

      {/* Main Request Form */}
      <div className="glass-card" style={{ marginBottom: "1.5rem" }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">How can I adjust your schedule?</label>
          <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
            <textarea
              value={request}
              onChange={(e) => setRequest(e.target.value)}
              placeholder="e.g. I missed Day 2 Legs yesterday, adjust my week so I don't miss squats..."
              className="form-control"
              rows="3"
              style={{ flex: 1, minWidth: "250px", resize: "none" }}
              disabled={loading}
            />
            <button
              onClick={() => handleAdjust()}
              disabled={loading || !request.trim()}
              className="btn btn-primary"
              style={{ padding: "1rem 2rem", alignSelf: "stretch", display: "flex", alignItems: "center" }}
            >
              {loading ? "Adjusting... ⏳" : "Adjust Plan ⚡"}
            </button>
          </div>
        </div>
      </div>

      {/* Quick click options */}
      <div style={{ marginBottom: "2rem" }}>
        <h4 style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "0.75rem", textTransform: "uppercase" }}>
          💡 Quick Options
        </h4>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          {quickRequests.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleAdjust(q)}
              disabled={loading}
              className="btn btn-secondary"
              style={{ fontSize: "0.85rem", padding: "0.5rem 1rem", borderRadius: "10px" }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Results View */}
      {adjustmentResult && (
        <div className="glass-card animate-fade-in-up" style={{ borderLeft: "4px solid var(--accent-secondary)", background: "rgba(6, 182, 212, 0.03)" }}>
          <h3 style={{ fontSize: "1.25rem", color: "var(--accent-secondary)", marginBottom: "0.5rem" }}>
            Proposed Adjustment Details
          </h3>
          
          <p style={{ color: "var(--text-primary)", fontSize: "0.95rem", lineHeight: 1.6, paddingBottom: "1rem", borderBottom: "1px solid var(--border-glass)" }}>
            {adjustmentResult.adjustmentExplanation}
          </p>

          <div style={{ marginTop: "1rem" }}>
            <h4 style={{ fontSize: "0.9rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              Adjusted Split Layout: {adjustmentResult.updatedWorkoutPlan.splitName}
            </h4>

            {/* List of adjusted days */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxHeight: "250px", overflowY: "auto", paddingRight: "0.5rem" }}>
              {adjustmentResult.updatedWorkoutPlan.days.map((day) => (
                <div key={day.dayNumber} style={{ padding: "0.75rem", background: "rgba(255,255,255,0.02)", borderRadius: "8px", border: "1px solid var(--border-glass)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                    <strong>{day.dayName}</strong>
                    <span style={{ color: "var(--accent-secondary)" }}>{day.focus}</span>
                  </div>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    {day.exercises.map((e) => e.name).join(", ")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
            <button onClick={handleApply} className="btn btn-success" style={{ flex: 1 }}>
              Apply Changes to Routine ✅
            </button>
            <button onClick={() => setAdjustmentResult(null)} className="btn btn-secondary" style={{ flex: 0.5 }}>
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
