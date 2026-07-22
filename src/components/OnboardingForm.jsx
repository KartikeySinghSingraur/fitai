import React, { useState } from "react";

export default function OnboardingForm({ onSubmit, initialData }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(
    initialData || {
      name: "",
      age: "",
      gender: "Male",
      weight: "",
      height: "",
      medicalHistory: "",
      dietaryPreference: "Non-Veg",
      goal: "Aesthetic Physique",
      celebrityTarget: "",
      timeline: "12",
      dailyTime: "60",
    }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validateStep()) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateStep()) {
      onSubmit(formData);
    }
  };

  const validateStep = () => {
    if (step === 1) {
      if (!formData.name.trim()) return alert("Please enter your name");
      if (!formData.age || formData.age <= 0) return alert("Please enter a valid age");
      if (!formData.weight || formData.weight <= 0) return alert("Please enter a valid weight");
      if (!formData.height || formData.height <= 0) return alert("Please enter a valid height");
    }
    if (step === 3) {
      if (formData.goal === "Celebrity Physique" && !formData.celebrityTarget.trim()) {
        return alert("Please enter a celebrity name (e.g., John Cena, Charlotte Flair)");
      }
      if (!formData.timeline || formData.timeline <= 0) return alert("Please enter a valid timeline");
      if (!formData.dailyTime || formData.dailyTime <= 0) return alert("Please enter a valid daily time commitment");
    }
    return true;
  };

  return (
    <div className="glass-panel animate-fade-in-up" style={{ maxWidth: "600px", margin: "2rem auto", padding: "2.5rem" }}>
      {/* Progress Indicator */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.8rem", margin: 0 }} className="text-gradient">Get Started</h2>
        <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: 600 }}>
          Step {step} of 3
        </span>
      </div>

      <div style={{ height: "4px", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: "2px", marginBottom: "2.5rem", position: "relative" }}>
        <div style={{
          position: "absolute",
          height: "100%",
          width: `${(step / 3) * 100}%`,
          backgroundColor: "var(--accent-primary)",
          borderRadius: "2px",
          boxShadow: "var(--glow-primary)",
          transition: "var(--transition-smooth)"
        }} />
      </div>

      <form onSubmit={step === 3 ? handleSubmit : handleNext}>
        {/* STEP 1: Basic Biometrics */}
        {step === 1 && (
          <div className="animate-fade-in-up">
            <h3 style={{ marginBottom: "1.5rem", color: "var(--text-primary)", fontSize: "1.2rem" }}>Basic Details</h3>
            
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                className="form-control"
                required
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="yrs"
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="form-control form-select"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="kg"
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Height (cm)</label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  placeholder="cm"
                  className="form-control"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Medical & Diet */}
        {step === 2 && (
          <div className="animate-fade-in-up">
            <h3 style={{ marginBottom: "1.5rem", color: "var(--text-primary)", fontSize: "1.2rem" }}>Medical & Diet</h3>

            <div className="form-group">
              <label className="form-label">Past Medical History / Injuries</label>
              <textarea
                name="medicalHistory"
                value={formData.medicalHistory}
                onChange={handleChange}
                placeholder="e.g. Knee joint soreness, lower back pain, asthma, or none"
                className="form-control"
                rows="4"
                style={{ resize: "none" }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Dietary Preference</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "0.25rem" }}>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, dietaryPreference: "Veg" }))}
                  className={`btn ${formData.dietaryPreference === "Veg" ? "btn-primary" : "btn-secondary"}`}
                  style={{ width: "100%", padding: "1rem" }}
                >
                  🥬 Vegetarian
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, dietaryPreference: "Non-Veg" }))}
                  className={`btn ${formData.dietaryPreference === "Non-Veg" ? "btn-primary" : "btn-secondary"}`}
                  style={{ width: "100%", padding: "1rem" }}
                >
                  🍗 Non-Vegetarian
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Goals & Schedule */}
        {step === 3 && (
          <div className="animate-fade-in-up">
            <h3 style={{ marginBottom: "1.5rem", color: "var(--text-primary)", fontSize: "1.2rem" }}>Goal & Commitment</h3>

            <div className="form-group">
              <label className="form-label">Physique / Fitness Goal</label>
              <select
                name="goal"
                value={formData.goal}
                onChange={handleChange}
                className="form-control form-select"
              >
                <option value="Regular Fit Body">Regular Fit Body</option>
                <option value="Aesthetic Physique">Aesthetic Physique</option>
                <option value="Competitive Physique">Competitive Physique</option>
                <option value="Celebrity Physique">Celebrity Physique (Wrestler, Diva, Actor)</option>
              </select>
            </div>

            {formData.goal === "Celebrity Physique" && (
              <div className="form-group animate-fade-in-up">
                <label className="form-label">Celebrity Inspiration Name</label>
                <input
                  type="text"
                  name="celebrityTarget"
                  value={formData.celebrityTarget}
                  onChange={handleChange}
                  placeholder="e.g. John Cena, Ronda Rousey, Arnold Schwarzenegger"
                  className="form-control"
                  required
                />
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                  The AI will tailor your plan to mimic the signature look and workout routine of this person.
                </span>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Time Goal (Weeks)</label>
                <input
                  type="number"
                  name="timeline"
                  value={formData.timeline}
                  onChange={handleChange}
                  placeholder="e.g. 12"
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Daily Workout Budget (Mins)</label>
                <input
                  type="number"
                  name="dailyTime"
                  value={formData.dailyTime}
                  onChange={handleChange}
                  placeholder="e.g. 60"
                  className="form-control"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Form Navigation Controls */}
        <div style={{ display: "flex", gap: "1rem", marginTop: "2.5rem", justifyContent: "flex-end" }}>
          {step > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Back
            </button>
          )}
          
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flex: 2 }}
          >
            {step === 3 ? "Generate My AI Plan 💪" : "Continue"}
          </button>
        </div>
      </form>
    </div>
  );
}
