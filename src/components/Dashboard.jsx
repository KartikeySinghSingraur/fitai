import React, { useState } from "react";
import PlanDisplay from "./PlanDisplay";
import PostureTracker from "./PostureTracker";
import ScheduleAdjuster from "./ScheduleAdjuster";
import Settings from "./Settings";

export default function Dashboard({
  apiKey,
  plan,
  profile,
  onSaveKey,
  onResetProfile,
  onLoadMockData,
  onPlanUpdate
}) {
  const [activeTab, setActiveTab] = useState("plan");

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Sticky Navigation Header */}
      <header
        className="glass-panel"
        style={{
          position: "sticky",
          top: "1rem",
          zIndex: 100,
          margin: "1rem auto 2rem",
          width: "calc(100% - 2rem)",
          maxWidth: "1200px",
          padding: "1rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderRadius: "16px",
          boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.5)",
          border: "1px solid var(--border-glass)",
        }}
      >
        {/* App Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.8rem" }}>💪</span>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em" }}>
            Fit<span className="text-gradient-purple">AI</span>
          </h1>
        </div>

        {/* Tab Buttons */}
        <nav style={{ display: "flex", gap: "0.5rem" }}>
          <button
            onClick={() => setActiveTab("plan")}
            className={`btn ${activeTab === "plan" ? "btn-primary" : "btn-secondary"}`}
            style={{ padding: "0.5rem 1rem", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            📋 My Plan
          </button>
          <button
            onClick={() => setActiveTab("pose")}
            className={`btn ${activeTab === "pose" ? "btn-primary" : "btn-secondary"}`}
            style={{ padding: "0.5rem 1rem", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            🎥 Pose Coach
          </button>
          <button
            onClick={() => setActiveTab("adjust")}
            className={`btn ${activeTab === "adjust" ? "btn-primary" : "btn-secondary"}`}
            style={{ padding: "0.5rem 1rem", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            ⚡ Adjust Schedule
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`btn ${activeTab === "settings" ? "btn-primary" : "btn-secondary"}`}
            style={{ padding: "0.5rem 1rem", fontSize: "0.9rem", borderRadius: "10px" }}
          >
            ⚙️ Settings
          </button>
        </nav>

        {/* User Badge */}
        <div className="glass-card" style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.4rem 1rem", borderRadius: "12px", margin: 0, border: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: "0.85rem", fontWeight: 700, margin: 0 }}>{profile?.name || "Athlete"}</p>
            <p style={{ fontSize: "0.7rem", color: "var(--accent-secondary)", margin: 0 }}>
              {profile?.goal === "Celebrity Physique" ? `${profile.celebrityTarget} Inspiration` : profile?.goal || "Training Active"}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: "0 1rem 4rem" }}>
        <div className="container" style={{ padding: 0 }}>
          {activeTab === "plan" && (
            <PlanDisplay
              plan={plan}
              onEditProfile={() => setActiveTab("settings")}
            />
          )}

          {activeTab === "pose" && (
            <PostureTracker />
          )}

          {activeTab === "adjust" && (
            <ScheduleAdjuster
              apiKey={apiKey}
              currentPlan={plan}
              onPlanUpdate={onPlanUpdate}
            />
          )}

          {activeTab === "settings" && (
            <Settings
              apiKey={apiKey}
              onSaveKey={onSaveKey}
              onResetProfile={onResetProfile}
              onLoadMockData={onLoadMockData}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer style={{ padding: "2rem 1rem", borderTop: "1px solid var(--border-glass)", textAlign: "center", fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "auto" }}>
        <p>© 2026 FitAI - Your Autonomous AI Personal Trainer & Camera Form Coach.</p>
        <p style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
          Built with Gemini API & MediaPipe technology. Always consult a physician before starting new exercises.
        </p>
      </footer>
    </div>
  );
}
