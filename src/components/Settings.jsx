import React, { useState } from "react";

export default function Settings({ apiKey, onSaveKey, onResetProfile, onLoadMockData, hasEnvKey }) {
  const [keyInput, setKeyInput] = useState(apiKey || "");

  const handleSave = (e) => {
    e.preventDefault();
    onSaveKey(keyInput.trim());
    alert("API Key saved successfully!");
  };

  return (
    <div className="glass-panel animate-fade-in-up" style={{ maxWidth: "600px", margin: "0 auto", padding: "2.5rem" }}>
      <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem" }} className="text-gradient">
        Settings & Configuration
      </h2>
      <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>
        Configure your AI services and manage your personal trainer data.
      </p>

      {/* API Key Form or Active Status */}
      {hasEnvKey ? (
        <div className="glass-card" style={{ marginBottom: "2rem", borderLeft: "4px solid var(--accent-success)", background: "rgba(16, 185, 129, 0.02)" }}>
          <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>AI Personal Trainer Status</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "0.75rem" }}>
            The AI Trainer is fully active and managed securely by the platform owner.
          </p>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "var(--accent-success)", fontWeight: 700, fontSize: "0.95rem" }}>
            🟢 Connected & Online
          </span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="glass-card" style={{ marginBottom: "2rem" }}>
          <h3 style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>NVIDIA API Key</h3>
          
          <div className="form-group">
            <label className="form-label">Enter NVIDIA API Key</label>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="nvapi-..."
              className="form-control"
              style={{ fontFamily: "monospace" }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", maxWidth: "300px" }}>
              Don't have a key? Get one at the{" "}
              <a
                href="https://build.nvidia.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--accent-secondary)", textDecoration: "underline" }}
              >
                NVIDIA API Catalog
              </a>
            </span>
            <button type="submit" className="btn btn-primary" style={{ padding: "0.6rem 1.5rem" }}>
              Save Key
            </button>
          </div>
        </form>
      )}

      {/* Mock Data Card */}
      <div className="glass-card" style={{ marginBottom: "2rem", borderLeft: "4px solid var(--accent-secondary)" }}>
        <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Demo Mode (No API Key Required)</h3>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "1.25rem" }}>
          Want to test the app features right away? Click below to instantly load a premium "The Rock" wrestler body building plan, complete with matching vegetarian/non-vegetarian diet slots.
        </p>
        <button onClick={onLoadMockData} className="btn btn-accent" style={{ width: "100%" }}>
          ⚡ Load Demo Fit Plan
        </button>
      </div>

      {/* Data Reset Card */}
      <div className="glass-card" style={{ borderLeft: "4px solid var(--accent-danger)" }}>
        <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem", color: "var(--accent-danger)" }}>
          Danger Zone
        </h3>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "1.25rem" }}>
          This will permanently delete your generated diet, workout logs, and active schedule.
        </p>
        <button onClick={onResetProfile} className="btn btn-secondary" style={{ width: "100%", borderColor: "rgba(239, 68, 68, 0.4)", color: "var(--accent-danger)" }}>
          🗑️ Reset Profile & Clear Data
        </button>
      </div>
    </div>
  );
}
