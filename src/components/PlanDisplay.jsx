import React, { useState } from "react";

export default function PlanDisplay({ plan, onEditProfile }) {
  const [activeTab, setActiveTab] = useState("workout");
  const [expandedDay, setExpandedDay] = useState(1);
  const [completedExercises, setCompletedExercises] = useState({});

  if (!plan) return null;

  const toggleExercise = (dayNum, exName) => {
    const key = `${dayNum}-${exName}`;
    setCompletedExercises((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const { workoutPlan, dietPlan, timelineAdvice } = plan;

  return (
    <div className="animate-fade-in-up" style={{ maxWidth: "900px", margin: "0 auto" }}>
      {/* Plan Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h2 style={{ fontSize: "2.2rem" }} className="text-gradient">Your Customized AI Plan</h2>
          <p style={{ color: "var(--text-secondary)" }}>Tailored for your fitness goals & requirements</p>
        </div>
        <button onClick={onEditProfile} className="btn btn-secondary">
          ⚙️ Edit Profile
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", borderBottom: "1px solid var(--border-glass)", paddingBottom: "1rem" }}>
        <button
          onClick={() => setActiveTab("workout")}
          className={`btn ${activeTab === "workout" ? "btn-primary" : "btn-secondary"}`}
          style={{ padding: "0.8rem 1.5rem" }}
        >
          🏋️ Workout Routine
        </button>
        <button
          onClick={() => setActiveTab("diet")}
          className={`btn ${activeTab === "diet" ? "btn-primary" : "btn-secondary"}`}
          style={{ padding: "0.8rem 1.5rem" }}
        >
          🥗 Diet & Nutrition
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "workout" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }}>
          {/* Split Name Card */}
          <div className="glass-card" style={{ borderLeft: "4px solid var(--accent-primary)" }}>
            <h4 style={{ color: "var(--text-secondary)", textTransform: "uppercase", fontSize: "0.8rem", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>
              Active Program Split
            </h4>
            <h3 style={{ fontSize: "1.5rem" }}>{workoutPlan.splitName}</h3>
            {timelineAdvice && (
              <p style={{ marginTop: "0.75rem", fontSize: "0.95rem", color: "var(--text-secondary)", fontStyle: "italic" }}>
                💡 <strong>Trainer Tip:</strong> {timelineAdvice}
              </p>
            )}
          </div>

          {/* Days Accordion */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {workoutPlan.days.map((day) => {
              const isExpanded = expandedDay === day.dayNumber;
              return (
                <div key={day.dayNumber} className="glass-panel" style={{ overflow: "hidden" }}>
                  <div
                    onClick={() => setExpandedDay(isExpanded ? null : day.dayNumber)}
                    style={{
                      padding: "1.25rem 1.5rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      cursor: "pointer",
                      background: isExpanded ? "rgba(255,255,255,0.02)" : "transparent",
                      transition: "var(--transition-smooth)"
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: "1.1rem" }}>{day.dayName}</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--accent-secondary)" }}>{day.focus}</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                        {day.exercises.length} Exercises
                      </span>
                      <span style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
                        ▼
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div style={{ padding: "1.5rem", borderTop: "1px solid var(--border-glass)", background: "rgba(0,0,0,0.15)" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        {day.exercises.map((ex, idx) => {
                          const isDone = completedExercises[`${day.dayNumber}-${ex.name}`];
                          return (
                            <div
                              key={idx}
                              style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "1rem",
                                padding: "1rem",
                                borderRadius: "12px",
                                background: isDone ? "rgba(16, 185, 129, 0.05)" : "rgba(255, 255, 255, 0.01)",
                                border: `1px solid ${isDone ? "rgba(16, 185, 129, 0.2)" : "var(--border-glass)"}`,
                                transition: "var(--transition-smooth)"
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={!!isDone}
                                onChange={() => toggleExercise(day.dayNumber, ex.name)}
                                style={{
                                  marginTop: "0.25rem",
                                  width: "1.2rem",
                                  height: "1.2rem",
                                  accentColor: "var(--accent-success)",
                                  cursor: "pointer"
                                }}
                              />
                              <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                                  <h5 style={{
                                    fontSize: "1.05rem",
                                    textDecoration: isDone ? "line-through" : "none",
                                    color: isDone ? "var(--text-muted)" : "var(--text-primary)",
                                    transition: "var(--transition-smooth)"
                                  }}>
                                    {ex.name}
                                  </h5>
                                  <div style={{ display: "flex", gap: "0.75rem", fontSize: "0.85rem" }}>
                                    <span className="glass-card" style={{ padding: "0.15rem 0.5rem", borderRadius: "6px", margin: 0 }}>
                                      <strong>Sets:</strong> {ex.sets}
                                    </span>
                                    <span className="glass-card" style={{ padding: "0.15rem 0.5rem", borderRadius: "6px", margin: 0 }}>
                                      <strong>Reps:</strong> {ex.reps}
                                    </span>
                                    <span className="glass-card" style={{ padding: "0.15rem 0.5rem", borderRadius: "6px", margin: 0 }}>
                                      <strong>Rest:</strong> {ex.rest}
                                    </span>
                                  </div>
                                </div>
                                {ex.notes && (
                                  <p style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                                    📝 {ex.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "diet" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }}>
          {/* Calorie Goal Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            <div className="glass-card" style={{ borderLeft: "4px solid var(--accent-secondary)", textAlign: "center" }}>
              <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Target Calories
              </h4>
              <p style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-primary)" }}>
                {dietPlan.dailyCalorieTarget} <span style={{ fontSize: "1rem", fontWeight: 500 }}>kcal/day</span>
              </p>
            </div>

            <div className="glass-card" style={{ borderLeft: "4px solid #a855f7" }}>
              <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Protein Intake
              </h4>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "#a855f7" }}>{dietPlan.macros.protein}</p>
              <div style={{ height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", marginTop: "0.5rem" }}>
                <div style={{ height: "100%", width: "80%", background: "#a855f7", borderRadius: "2px" }} />
              </div>
            </div>

            <div className="glass-card" style={{ borderLeft: "4px solid var(--accent-secondary)" }}>
              <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Carbohydrates
              </h4>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--accent-secondary)" }}>{dietPlan.macros.carbs}</p>
              <div style={{ height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", marginTop: "0.5rem" }}>
                <div style={{ height: "100%", width: "60%", background: "var(--accent-secondary)", borderRadius: "2px" }} />
              </div>
            </div>

            <div className="glass-card" style={{ borderLeft: "4px solid var(--accent-warning)" }}>
              <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                Healthy Fats
              </h4>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--accent-warning)" }}>{dietPlan.macros.fats}</p>
              <div style={{ height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", marginTop: "0.5rem" }}>
                <div style={{ height: "100%", width: "40%", background: "var(--accent-warning)", borderRadius: "2px" }} />
              </div>
            </div>
          </div>

          {/* Meals List */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <h3 style={{ fontSize: "1.3rem", marginTop: "1rem" }}>Daily Meal Schedule</h3>
            {dietPlan.meals.map((meal, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <span style={{ fontSize: "1.5rem" }}>
                      {meal.mealName.toLowerCase().includes("breakfast") ? "🍳" :
                       meal.mealName.toLowerCase().includes("lunch") ? "🍲" :
                       meal.mealName.toLowerCase().includes("snack") ? "🥜" : "🥗"}
                    </span>
                    <div>
                      <h4 style={{ fontSize: "1.1rem" }}>{meal.mealName}</h4>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>🕒 {meal.time}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <span className="glass-card" style={{ padding: "0.25rem 0.6rem", borderRadius: "8px", margin: 0, fontSize: "0.85rem", borderColor: "rgba(255,255,255,0.05)" }}>
                      🔥 {meal.calories} kcal
                    </span>
                    <span className="glass-card" style={{ padding: "0.25rem 0.6rem", borderRadius: "8px", margin: 0, fontSize: "0.85rem", borderColor: "rgba(255,255,255,0.05)" }}>
                      💪 {meal.protein} Protein
                    </span>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-glass)", paddingTop: "0.75rem", paddingLeft: "1.5rem" }}>
                  <ul style={{ color: "var(--text-secondary)", fontSize: "0.95rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {meal.options.map((option, optIdx) => (
                      <li key={optIdx}>{option}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
