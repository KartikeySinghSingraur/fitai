import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import OnboardingForm from "./components/OnboardingForm";
import Dashboard from "./components/Dashboard";
import { generateFitnessPlan } from "./utils/geminiApi";

// Pre-configured mock data generator for demo/offline mode
const getMockPlan = (dietaryPreference, goal, celebrityTarget) => {
  const celebName = celebrityTarget || "Wrestler/Diva";
  return {
    workoutPlan: {
      splitName: `5-Day "${celebName}" Elite Split`,
      days: [
        {
          dayNumber: 1,
          dayName: "Day 1: Chest & Core Power",
          focus: "Barbell Bench, Incline Dumbbell, Push-ups",
          exercises: [
            { name: "Flat Barbell Bench Press", sets: 4, reps: "8-10", rest: "90s", notes: "Focus on controlled descent and explosive press." },
            { name: "Incline Dumbbell Press", sets: 3, reps: "10-12", rest: "60s", notes: "Keep wrists aligned and elbows at 45 degrees." },
            { name: "Bodyweight Push-up (Pose Checked)", sets: 3, reps: "AMRAP", rest: "60s", notes: "Test your posture using the FitAI Pose Camera!" },
            { name: "Hanging Leg Raises", sets: 3, reps: "15", rest: "45s", notes: "Control the swing, focus on lower abs." }
          ]
        },
        {
          dayNumber: 2,
          dayName: "Day 2: Back & Biceps Sculpting",
          focus: "Deadlifts, Pull-ups, Bicep Curls",
          exercises: [
            { name: "Barbell Deadlifts", sets: 4, reps: "6-8", rest: "120s", notes: "Keep bar close to legs, hinge hips, brace core." },
            { name: "Wide-grip Pull-ups", sets: 3, reps: "8-10", rest: "90s", notes: "Pull chest to bar, squeeze shoulder blades." },
            { name: "Dumbbell Bicep Curls (Pose Checked)", sets: 3, reps: "12", rest: "60s", notes: "Lock elbows at your sides. Track reps with AI Camera!" },
            { name: "Seated Cable Rows", sets: 3, reps: "12", rest: "60s", notes: "Pull towards lower ribcage, keep posture straight." }
          ]
        },
        {
          dayNumber: 3,
          dayName: "Day 3: Shoulder & Traps Hypertrophy",
          focus: "Overhead Press, Lateral Raises, Shrugs",
          exercises: [
            { name: "Standing Overhead Press", sets: 4, reps: "8", rest: "90s", notes: "Squeeze glutes and core to protect your back." },
            { name: "Dumbbell Lateral Raises", sets: 4, reps: "15", rest: "60s", notes: "Raise to shoulder height, lead with elbows." },
            { name: "Barbell Shrugs", sets: 3, reps: "15", rest: "45s", notes: "Hold contraction at the top for 1 second." }
          ]
        },
        {
          dayNumber: 4,
          dayName: "Day 4: Legs & Squat Depth",
          focus: "Squats, Split Squats, Calf Raises",
          exercises: [
            { name: "Barbell Squats (Pose Checked)", sets: 4, reps: "8-10", rest: "90s", notes: "Go below parallel! Use AI Camera to verify depth." },
            { name: "Dumbbell Bulgarian Split Squats", sets: 3, reps: "10 per leg", rest: "60s", notes: "Keep front knee stable." },
            { name: "Seated Calf Raises", sets: 4, reps: "15", rest: "45s", notes: "Full stretch at bottom, squeeze at top." }
          ]
        }
      ]
    },
    dietPlan: {
      dailyCalorieTarget: goal === "Regular Fit Body" ? 2200 : 2800,
      macros: {
        protein: goal === "Regular Fit Body" ? "140g" : "185g",
        carbs: goal === "Regular Fit Body" ? "240g" : "330g",
        fats: goal === "Regular Fit Body" ? "65g" : "80g"
      },
      meals: [
        {
          mealName: "Breakfast (Pre-Workout)",
          time: "07:30 AM",
          options: dietaryPreference === "Veg"
            ? ["Oats (1.5 cups) cooked in almond milk, with 2 scoops plant protein powder and chia seeds", "Toasted rye bread with mashed avocado and grilled tomatoes"]
            : ["Oats (1.5 cups) cooked in water, served with 6 scrambled egg whites, 1 whole egg, and raw berries"],
          calories: 600,
          protein: "40g"
        },
        {
          mealName: "Lunch (Post-Workout)",
          time: "01:00 PM",
          options: dietaryPreference === "Veg"
            ? ["High-protein Tofu (200g) stir-fried with quinoa (1 cup), broccoli, and sesame oil", "Spiced lentil soup with spinach salad and hemp seed topping"]
            : ["Grilled Chicken Breast (200g) with brown rice (1 cup), steamed asparagus, and light olive oil"],
          calories: 750,
          protein: "48g"
        },
        {
          mealName: "Mid-Day Snack",
          time: "04:30 PM",
          options: dietaryPreference === "Veg"
            ? ["Soy chunks (80g) sautéed with onions and bell peppers, served with a handful of walnuts", "Vegan protein bar with a sliced green apple"]
            : ["Can of Tuna (150g) mixed with olive oil, celery, and a handful of raw walnuts"],
          calories: 450,
          protein: "32g"
        },
        {
          mealName: "Dinner",
          time: "08:00 PM",
          options: dietaryPreference === "Veg"
            ? ["Lentil pasta (1.5 cups) with nutritional yeast, tomato marinara, and side of brussels sprouts", "Paneer block (150g) grilled with mixed green salad"]
            : ["Baked Salmon Fillet (200g) with baked sweet potato (150g) and steamed green beans"],
          calories: 700,
          protein: "55g"
        }
      ]
    },
    timelineAdvice: "Make sure you log your workouts. If you have any soreness, use the Adjust tab. Keep your back straight in all lifts and use the AI camera to check your form!"
  };
};

function App() {
  const [apiKey, setApiKey] = useState("");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load state on startup
  useEffect(() => {
    const envKey = import.meta.env.VITE_NVIDIA_API_KEY || "";
    const savedKey = localStorage.getItem("fitai_api_key") || envKey;
    const savedUser = localStorage.getItem("fitai_user");
    const savedProfile = localStorage.getItem("fitai_profile");
    const savedPlan = localStorage.getItem("fitai_plan");

    if (savedKey) setApiKey(savedKey);
    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedProfile) setProfile(JSON.parse(savedProfile));
    if (savedPlan) setPlan(JSON.parse(savedPlan));
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    localStorage.setItem("fitai_user", JSON.stringify(loggedInUser));

    // Pre-fill user name into default profile if no profile exists
    if (!profile) {
      const defaultProfile = {
        name: loggedInUser.name || "",
        age: "",
        gender: "Male",
        weight: "",
        height: "",
        medicalHistory: "",
        dietaryPreference: "Non-Veg",
        goal: "Aesthetic Physique",
        celebrityTarget: "",
        timeline: "12",
        dailyTime: "60"
      };
      setProfile(defaultProfile);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out? This will clear your active session.")) {
      setUser(null);
      setPlan(null);
      setProfile(null);
      localStorage.removeItem("fitai_user");
      localStorage.removeItem("fitai_profile");
      localStorage.removeItem("fitai_plan");
    }
  };

  const handleSaveKey = (key) => {
    setApiKey(key);
    localStorage.setItem("fitai_api_key", key);
  };

  const handleResetProfile = () => {
    if (window.confirm("Are you sure you want to delete your active plan?")) {
      setPlan(null);
      setProfile(user ? { ...profile, name: user.name } : null);
      localStorage.removeItem("fitai_plan");
    }
  };

  const handleLoadMockData = () => {
    const activePreference = profile?.dietaryPreference || "Non-Veg";
    const activeGoal = profile?.goal || "Aesthetic Physique";
    const activeCeleb = profile?.celebrityTarget || "The Rock";
    
    const mock = getMockPlan(activePreference, activeGoal, activeCeleb);
    setPlan(mock);
    localStorage.setItem("fitai_plan", JSON.stringify(mock));
    if (!profile) {
      const mockProfile = {
        name: user?.name || "Demo Athlete",
        age: "28",
        gender: "Male",
        weight: "85",
        height: "185",
        medicalHistory: "None",
        dietaryPreference: activePreference,
        goal: activeGoal,
        celebrityTarget: activeCeleb,
        timeline: "12",
        dailyTime: "60"
      };
      setProfile(mockProfile);
      localStorage.setItem("fitai_profile", JSON.stringify(mockProfile));
    }
  };

  const handleOnboardingSubmit = async (formData) => {
    setProfile(formData);
    localStorage.setItem("fitai_profile", JSON.stringify(formData));

    if (!apiKey.trim()) {
      alert("No Gemini API Key detected! Loading a premium demo plan based on your settings so you can explore the app immediately. You can add your API Key in Settings later to get completely personalized AI routines.");
      
      const mock = getMockPlan(formData.dietaryPreference, formData.goal, formData.celebrityTarget);
      setPlan(mock);
      localStorage.setItem("fitai_plan", JSON.stringify(mock));
      return;
    }

    setLoading(true);
    try {
      const generatedPlan = await generateFitnessPlan(apiKey, formData);
      setPlan(generatedPlan);
      localStorage.setItem("fitai_plan", JSON.stringify(generatedPlan));
    } catch (err) {
      alert("Error generating plan: " + err.message + "\n\nWe will load a demo plan for you instead. You can check your API key in Settings.");
      const mock = getMockPlan(formData.dietaryPreference, formData.goal, formData.celebrityTarget);
      setPlan(mock);
      localStorage.setItem("fitai_plan", JSON.stringify(mock));
    } finally {
      setLoading(false);
    }
  };

  const handlePlanUpdate = (updatedPlan) => {
    setPlan(updatedPlan);
    localStorage.setItem("fitai_plan", JSON.stringify(updatedPlan));
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: "100vh", flexDirection: "column", gap: "1.5rem", padding: "2rem", textAlign: "center" }}>
        <div className="glass-panel pulse-glow" style={{ padding: "3rem", borderRadius: "24px", maxWidth: "500px" }}>
          <span style={{ fontSize: "4rem", display: "inline-block", animation: "spin 2s linear infinite" }}>⏳</span>
          <h2 className="text-gradient" style={{ fontSize: "1.8rem", marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            Assembling Your Program
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            Our AI Trainer is computing calorie macros and compiling a specialized exercise routine matching your target...
          </p>
        </div>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Auth Routing
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <>
      {plan ? (
        <Dashboard
          apiKey={apiKey}
          plan={plan}
          profile={profile}
          onSaveKey={handleSaveKey}
          onResetProfile={handleResetProfile}
          onLoadMockData={handleLoadMockData}
          onPlanUpdate={handlePlanUpdate}
          onLogout={handleLogout}
        />
      ) : (
        <div style={{ padding: "2rem 1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: "600px", margin: "2rem auto 0.5rem", flexWrap: "wrap", gap: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ fontSize: "2rem" }}>💪</span>
              <h1 style={{ fontSize: "1.8rem", fontWeight: 900 }} className="text-gradient">
                Fit<span className="text-gradient-purple">AI</span>
              </h1>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }}>
              🚪 Log Out
            </button>
          </div>
          <OnboardingForm onSubmit={handleOnboardingSubmit} initialData={profile} />
        </div>
      )}
    </>
  );
}

export default App;
