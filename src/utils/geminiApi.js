// Utility to interact with NVIDIA API client-side (OpenAI-compatible)

export async function generateFitnessPlan(apiKey, profile) {
  const url = "https://integrate.api.nvidia.com/v1/chat/completions";

  const prompt = `
You are an expert AI Personal Trainer and Sports Nutritionist. 
Based on the user's detailed profile below, construct a highly customized workout routine and diet plan.
If a celebrity, wrestler, or diva target is specified, tailor the program's volume, intensity, exercise selection, and macro ratios to emulate their training style and physical look, while adjusting for the user's current health, experience, and safety constraints.

USER PROFILE:
- Age: ${profile.age} years
- Gender: ${profile.gender}
- Weight: ${profile.weight} kg
- Height: ${profile.height} cm
- Medical History/Injuries/Limitations: ${profile.medicalHistory || "None"}
- Dietary Preference: ${profile.dietaryPreference} (Veg or Non-Veg)
- Core Goal: ${profile.goal}
- Target Physique/Celebrity Inspiration: ${profile.celebrityTarget || "None"}
- Program Duration: ${profile.timeline} weeks
- Daily Time Commitment: ${profile.dailyTime} minutes

Format the output strictly as a JSON object matching this schema:
{
  "workoutPlan": {
    "splitName": "string",
    "days": [
      {
        "dayNumber": number,
        "dayName": "string",
        "focus": "string",
        "exercises": [
          {
            "name": "string",
            "sets": number,
            "reps": "string",
            "rest": "string",
            "notes": "string"
          }
        ]
      }
    ]
  },
  "dietPlan": {
    "dailyCalorieTarget": number,
    "macros": {
      "protein": "string",
      "carbs": "string",
      "fats": "string"
    },
    "meals": [
      {
        "mealName": "string",
        "time": "string",
        "options": ["string"],
        "calories": number,
        "protein": "string"
      }
    ]
  },
  "timelineAdvice": "string"
}

Guidelines:
1. Make the meals specific and relevant to their dietary preference (${profile.dietaryPreference}). Provide tasty, practical, and highly nutritious options.
2. Tailor the exercises to be doable in a home gym or standard gym, focusing on main compounds and key accessories.
3. Be mindful of their time commitment (${profile.dailyTime} minutes/day). Ensure the total exercise volume fits within this timeframe.
4. If medical history or injury is reported, avoid movements that stress those areas and provide safe alternatives in the notes.
5. Return ONLY the raw JSON string. Do not include markdown code block syntax like \`\`\`json.
`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-8b-instruct",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
        top_p: 0.7,
        max_tokens: 3000,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || "Failed to generate plan");
    }

    const data = await response.json();
    const textContent = data.choices?.[0]?.message?.content;
    return JSON.parse(textContent);
  } catch (error) {
    console.error("NVIDIA API Error:", error);
    throw error;
  }
}

export async function adjustFitnessPlan(apiKey, currentPlan, adjustmentRequest) {
  const url = "https://integrate.api.nvidia.com/v1/chat/completions";

  const prompt = `
You are an expert AI Personal Trainer. The user has an active training plan and needs to make an adjustment due to a schedule conflict, injury, missed day, or time constraint.

CURRENT WORKOUT PLAN:
${JSON.stringify(currentPlan.workoutPlan, null, 2)}

USER'S ADJUSTMENT REQUEST:
"${adjustmentRequest}"

Analyze the request and modify the workout plan accordingly.
- If they missed a workout, redistribute key lifts or move the session in a way that doesn't disrupt the schedule or cause overtraining.
- If they have a temporary injury (e.g. sore wrist), replace affected exercises with safe alternatives.
- If they have limited time today, compress the day's session into a high-intensity/short-duration workout (supersets, drop sets) fitting their limit.

Format the output strictly as a JSON object matching this schema:
{
  "adjustmentExplanation": "string", // Encouraging explanation of what changes were made and why.
  "updatedWorkoutPlan": {
    "splitName": "string",
    "days": [
      {
        "dayNumber": number,
        "dayName": "string",
        "focus": "string",
        "exercises": [
          {
            "name": "string",
            "sets": number,
            "reps": "string",
            "rest": "string",
            "notes": "string"
          }
        ]
      }
    ]
  }
}

Return ONLY the raw JSON string. Do not include markdown code block syntax.
`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-8b-instruct",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
        top_p: 0.7,
        max_tokens: 3000,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || "Failed to adjust plan");
    }

    const data = await response.json();
    const textContent = data.choices?.[0]?.message?.content;
    return JSON.parse(textContent);
  } catch (error) {
    console.error("NVIDIA API Error:", error);
    throw error;
  }
}
