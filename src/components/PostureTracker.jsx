import React, { useEffect, useRef, useState } from "react";

export default function PostureTracker() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const poseInstanceRef = useRef(null);
  const cameraInstanceRef = useRef(null);
  
  const [exercise, setExercise] = useState("Squat");
  const [cameraActive, setCameraActive] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [feedback, setFeedback] = useState("Press Start Camera to begin");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  // State for counting and form tracking
  const repStateRef = useRef({
    stage: "up", // 'up' or 'down' for squats/pushups, 'extended' or 'curled' for bicep curls
    repCount: 0,
    lastSpeakTime: 0,
    minAngleReached: 180,
    hasWarnedDepth: false,
  });

  // Reset counters when changing exercises
  useEffect(() => {
    repStateRef.current = {
      stage: exercise === "Bicep Curl" ? "extended" : "up",
      repCount: 0,
      lastSpeakTime: 0,
      minAngleReached: 180,
      hasWarnedDepth: false,
    };
    setRepCount(0);
    setFeedback(`Ready for ${exercise}s. Align your body in the frame.`);
  }, [exercise]);

  // Load MediaPipe scripts check
  useEffect(() => {
    const checkInterval = setInterval(() => {
      if (window.Pose && window.Camera) {
        setModelsLoaded(true);
        clearInterval(checkInterval);
      }
    }, 500);

    return () => clearInterval(checkInterval);
  }, []);

  // Text-To-Speech helper with rate-limiting (cooldown)
  const speak = (text) => {
    if (!voiceEnabled) return;
    const now = Date.now();
    // 3 seconds cooldown to prevent overlapping audio
    if (now - repStateRef.current.lastSpeakTime > 3000) {
      window.speechSynthesis.cancel(); // cancel any active speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
      repStateRef.current.lastSpeakTime = now;
    }
  };

  // Safe angle calculation
  const calculateAngle = (A, B, C) => {
    if (!A || !B || !C) return 180;
    const radians = Math.atan2(C.y - B.y, C.x - B.x) - Math.atan2(A.y - B.y, A.x - B.x);
    let angle = Math.abs((radians * 180.0) / Math.PI);
    if (angle > 180.0) {
      angle = 360.0 - angle;
    }
    return angle;
  };

  const startCamera = async () => {
    if (!modelsLoaded) return alert("AI Pose models are still loading, please wait a moment.");
    
    setCameraActive(true);
    setFeedback("Initializing camera...");

    try {
      // Create Pose model instance
      const pose = new window.Pose({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
      });

      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      pose.onResults(onResults);
      poseInstanceRef.current = pose;

      // Start camera feed
      if (videoRef.current) {
        const camera = new window.Camera(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current && cameraActive) {
              await pose.send({ image: videoRef.current });
            }
          },
          width: 640,
          height: 480,
        });
        cameraInstanceRef.current = camera;
        await camera.start();
        setFeedback("Camera Active! Stand side-on or facing full length.");
      }
    } catch (err) {
      console.error(err);
      setFeedback("Failed to start camera. Please check permissions.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (cameraInstanceRef.current) {
      cameraInstanceRef.current.stop();
      cameraInstanceRef.current = null;
    }
    if (poseInstanceRef.current) {
      poseInstanceRef.current.close();
      poseInstanceRef.current = null;
    }
    setCameraActive(false);
    setFeedback("Camera stopped");
    
    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.width);
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const onResults = (results) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    
    // Clear canvas and draw feed
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (results.image) {
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
    }

    if (!results.poseLandmarks) {
      setFeedback("No person detected. Position yourself in front of the camera.");
      return;
    }

    const landmarks = results.poseLandmarks;

    // Draw Skeleton Landmarks with neon design
    drawSkeleton(ctx, landmarks);

    // Run custom posture checks
    processPosture(landmarks, ctx);
  };

  const processPosture = (landmarks, ctx) => {
    // MediaPipe key landmarks:
    // Left Shoulder: 11, Right Shoulder: 12
    // Left Elbow: 13, Right Elbow: 14
    // Left Wrist: 15, Right Wrist: 16
    // Left Hip: 23, Right Hip: 24
    // Left Knee: 25, Right Knee: 26
    // Left Ankle: 27, Right Ankle: 28

    // We look at the side with higher detection visibility/confidence
    const useLeftSide = landmarks[23].visibility > landmarks[24].visibility;

    const shoulder = useLeftSide ? landmarks[11] : landmarks[12];
    const elbow = useLeftSide ? landmarks[13] : landmarks[14];
    const wrist = useLeftSide ? landmarks[15] : landmarks[16];
    
    const hip = useLeftSide ? landmarks[23] : landmarks[24];
    const knee = useLeftSide ? landmarks[25] : landmarks[26];
    const ankle = useLeftSide ? landmarks[27] : landmarks[28];

    // Canvas dimensions for drawing labels
    const canvas = canvasRef.current;
    const w = canvas.width;
    const h = canvas.height;

    if (exercise === "Squat") {
      // 1. Calculate Knee Angle (Hip -> Knee -> Ankle)
      const kneeAngle = calculateAngle(hip, knee, ankle);
      
      // 2. Calculate Back Angle (Shoulder -> Hip -> Knee)
      const backAngle = calculateAngle(shoulder, hip, knee);

      // Render angles on canvas
      drawAngleLabel(ctx, knee.x * w, knee.y * h, `${Math.round(kneeAngle)}° Knee`);
      drawAngleLabel(ctx, hip.x * w, hip.y * h, `${Math.round(backAngle)}° Hip`);

      // Squat form check logic
      const state = repStateRef.current;

      // Check back alignment (bent over too much)
      if (state.stage === "down" && backAngle < 130) {
        setFeedback("Form Alert: Keep your chest up & back straighter!");
        speak("Keep your chest up");
      }

      if (kneeAngle > 160) {
        // standing up
        if (state.stage === "down") {
          // just came up from a squat
          if (state.minAngleReached <= 110) {
            state.repCount += 1;
            setRepCount(state.repCount);
            setFeedback(`Rep ${state.repCount} complete! Perfect depth.`);
            speak(`Rep ${state.repCount}`);
          } else {
            setFeedback("Rep invalid: Did not go deep enough.");
            speak("Go lower next time");
          }
          // Reset rep metrics
          state.stage = "up";
          state.minAngleReached = 180;
          state.hasWarnedDepth = false;
        }
      } else if (kneeAngle < 110) {
        // down position
        state.stage = "down";
        if (kneeAngle < state.minAngleReached) {
          state.minAngleReached = kneeAngle;
        }
        
        if (kneeAngle <= 100) {
          setFeedback("Excellent depth! Drive up through your heels.");
        } else {
          setFeedback("Going down... push hips back & down.");
        }
      }
    } 
    
    else if (exercise === "Bicep Curl") {
      // Elbow angle (Shoulder -> Elbow -> Wrist)
      const elbowAngle = calculateAngle(shoulder, elbow, wrist);
      
      // Shoulder stability check (Shoulder -> Hip should stay vertical)
      // We look at the elbow forward shift
      const elbowSway = Math.abs(elbow.x - shoulder.x);

      drawAngleLabel(ctx, elbow.x * w, elbow.y * h, `${Math.round(elbowAngle)}° Elbow`);

      const state = repStateRef.current;

      // Check elbow sway (arm swinging)
      if (elbowSway > 0.15) {
        setFeedback("Form Alert: Keep your elbows locked at your side!");
        speak("Lock your elbow");
      }

      if (elbowAngle > 155) {
        // fully extended
        if (state.stage === "curled") {
          state.repCount += 1;
          setRepCount(state.repCount);
          setFeedback(`Rep ${state.repCount} complete! Full extension.`);
          speak(`Rep ${state.repCount}`);
          state.stage = "extended";
        }
      } else if (elbowAngle < 45) {
        // fully curled
        state.stage = "curled";
        setFeedback("Good contraction! Squeeze the bicep.");
      } else {
        if (state.stage === "extended" && elbowAngle < 120) {
          setFeedback("Curling up...");
        }
      }
    } 
    
    else if (exercise === "Push-up") {
      // Elbow angle (Shoulder -> Elbow -> Wrist)
      const elbowAngle = calculateAngle(shoulder, elbow, wrist);
      
      // Body alignment (Shoulder -> Hip -> Ankle)
      const bodyAngle = calculateAngle(shoulder, hip, ankle);

      drawAngleLabel(ctx, elbow.x * w, elbow.y * h, `${Math.round(elbowAngle)}°`);
      drawAngleLabel(ctx, hip.x * w, hip.y * h, `${Math.round(bodyAngle)}° Body`);

      const state = repStateRef.current;

      // Check body sagging or hiking (should form straight line)
      if (bodyAngle < 155) {
        setFeedback("Form Alert: Keep your hips aligned. Don't sag or hike!");
        speak("Keep your core tight");
      }

      if (elbowAngle > 150) {
        // top of push-up (arms straight)
        if (state.stage === "down") {
          if (state.minAngleReached <= 100) {
            state.repCount += 1;
            setRepCount(state.repCount);
            setFeedback(`Rep ${state.repCount} complete! Solid form.`);
            speak(`Rep ${state.repCount}`);
          } else {
            setFeedback("Rep invalid: Chest must go lower.");
            speak("Lower your chest");
          }
          state.stage = "up";
          state.minAngleReached = 180;
        }
      } else if (elbowAngle < 100) {
        // down position
        state.stage = "down";
        if (elbowAngle < state.minAngleReached) {
          state.minAngleReached = elbowAngle;
        }
        
        if (elbowAngle <= 95) {
          setFeedback("Great depth! Now push the floor away.");
        }
      }
    }
  };

  // Helper to draw clean glowing skeletal overlay
  const drawSkeleton = (ctx, landmarks) => {
    const canvas = canvasRef.current;
    const w = canvas.width;
    const h = canvas.height;

    // Draw connection lines
    const connections = [
      [11, 12], // shoulders
      [11, 13], [13, 15], // left arm
      [12, 14], [14, 16], // right arm
      [11, 23], [12, 24], // torso
      [23, 24], // hips
      [23, 25], [25, 27], // left leg
      [24, 26], [26, 28]  // right leg
    ];

    ctx.strokeStyle = "rgba(6, 182, 212, 0.8)"; // Neon Cyan
    ctx.lineWidth = 4;
    ctx.shadowBlur = 10;
    ctx.shadowColor = "rgba(6, 182, 212, 0.8)";

    connections.forEach(([p1, p2]) => {
      const pt1 = landmarks[p1];
      const pt2 = landmarks[p2];
      
      if (pt1.visibility > 0.5 && pt2.visibility > 0.5) {
        ctx.beginPath();
        ctx.moveTo(pt1.x * w, pt1.y * h);
        ctx.lineTo(pt2.x * w, pt2.y * h);
        ctx.stroke();
      }
    });

    // Draw joints (dots)
    ctx.fillStyle = "rgba(139, 92, 246, 0.9)"; // Violet
    ctx.shadowColor = "rgba(139, 92, 246, 0.9)";
    ctx.shadowBlur = 12;

    const criticalJoints = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
    criticalJoints.forEach((idx) => {
      const pt = landmarks[idx];
      if (pt.visibility > 0.5) {
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, 6, 0, 2 * Math.PI);
        ctx.fill();
      }
    });

    // Reset shadow
    ctx.shadowBlur = 0;
  };

  // Helper to draw clean text labels on joints
  const drawAngleLabel = (ctx, x, y, text) => {
    ctx.fillStyle = "rgba(8, 9, 13, 0.85)";
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    
    const textWidth = ctx.measureText(text).width;
    const padding = 6;
    
    // Draw bg bubble
    ctx.beginPath();
    ctx.roundRect(x - textWidth / 2 - padding, y - 25, textWidth + padding * 2, 20, 6);
    ctx.fill();
    ctx.stroke();
    
    // Draw text
    ctx.fillStyle = "#fff";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y - 11);
  };

  return (
    <div className="glass-panel animate-fade-in-up" style={{ maxWidth: "1000px", margin: "0 auto", padding: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h2 style={{ fontSize: "2rem" }} className="text-gradient">AI Pose & Posture Coach</h2>
          <p style={{ color: "var(--text-secondary)" }}>Webcam analysis & real-time audio guidance</p>
        </div>

        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          {/* Voice toggle */}
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", cursor: "pointer", color: "var(--text-secondary)" }}>
            <input
              type="checkbox"
              checked={voiceEnabled}
              onChange={(e) => setVoiceEnabled(e.target.checked)}
              style={{ width: "1.1rem", height: "1.1rem", accentColor: "var(--accent-primary)" }}
            />
            🔊 Voice Feedback
          </label>

          {/* Exercise Selector */}
          <select
            value={exercise}
            onChange={(e) => setExercise(e.target.value)}
            disabled={cameraActive}
            className="form-control"
            style={{ width: "150px", padding: "0.5rem 1rem", margin: 0 }}
          >
            <option value="Squat">Squat</option>
            <option value="Bicep Curl">Bicep Curl</option>
            <option value="Push-up">Push-up</option>
          </select>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1.5rem", alignItems: "start" }}>
        {/* Camera Feed Card */}
        <div className="glass-card" style={{ padding: "0.5rem", position: "relative", minHeight: "350px", display: "flex", justifyContent: "center", alignItems: "center", background: "rgba(0,0,0,0.4)" }}>
          <video
            ref={videoRef}
            style={{ display: "none" }}
            playsInline
            muted
            width="640"
            height="480"
          />
          <canvas
            ref={canvasRef}
            width="640"
            height="480"
            style={{
              width: "100%",
              height: "auto",
              borderRadius: "12px",
              display: cameraActive ? "block" : "none",
              transform: "scaleX(-1)", // Mirror image for intuitive feedback
            }}
          />

          {!cameraActive && (
            <div style={{ textAlign: "center", padding: "3rem" }}>
              <span style={{ fontSize: "4rem", display: "block", marginBottom: "1rem" }}>📷</span>
              {modelsLoaded ? (
                <>
                  <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
                    Camera models loaded. Stand side-on or facing full length.
                  </p>
                  <button onClick={startCamera} className="btn btn-primary">
                    Start AI Camera
                  </button>
                </>
              ) : (
                <p style={{ color: "var(--text-muted)" }}>
                  ⏳ Loading AI Pose models from CDN... Please wait.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Reps & Posture Dashboard */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Rep Counter */}
          <div className="glass-card" style={{ textAlign: "center", padding: "2rem 1rem", borderLeft: "4px solid var(--accent-success)" }}>
            <h4 style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
              Completed Reps
            </h4>
            <p style={{ fontSize: "5rem", fontWeight: 900, lineHeight: 1, color: "var(--accent-success)", textShadow: "0 0 20px rgba(16, 185, 129, 0.3)" }}>
              {repCount}
            </p>
            <button
              onClick={() => {
                setRepCount(0);
                repStateRef.current.repCount = 0;
              }}
              className="btn btn-secondary"
              style={{ marginTop: "1rem", padding: "0.4rem 1rem", fontSize: "0.85rem" }}
            >
              Reset Reps
            </button>
          </div>

          {/* Form Feedback Bubble */}
          <div className="glass-card" style={{
            borderLeft: "4px solid var(--accent-primary)",
            background: feedback.includes("Alert") ? "rgba(239, 68, 68, 0.05)" : "rgba(255, 255, 255, 0.02)",
            borderColor: feedback.includes("Alert") ? "var(--accent-danger)" : "var(--accent-primary)"
          }}>
            <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
              Live Coach Feedback
            </h4>
            <p style={{ fontSize: "1.1rem", fontWeight: 600, color: feedback.includes("Alert") ? "var(--accent-danger)" : "var(--text-primary)" }}>
              {feedback}
            </p>
          </div>

          {/* Guidelines and instructions */}
          <div className="glass-card" style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            <h4 style={{ color: "var(--text-primary)", fontWeight: 600, marginBottom: "0.5rem" }}>
              {exercise} Guidelines:
            </h4>
            {exercise === "Squat" && (
              <ul style={{ paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                <li>Position camera to capture your entire profile from the side.</li>
                <li>Hips must sink below your knee level (knee angle &lt; 100°).</li>
                <li>Keep your core tight and your chest upright.</li>
              </ul>
            )}
            {exercise === "Bicep Curl" && (
              <ul style={{ paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                <li>Stand facing side-on to clearly show your elbow flexion.</li>
                <li>Keep elbows tucked tight against your body.</li>
                <li>Fully extend your arm at the bottom to complete the rep.</li>
              </ul>
            )}
            {exercise === "Push-up" && (
              <ul style={{ paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                <li>Align your body completely side-on to the camera.</li>
                <li>Lower your chest until your elbow is bent past 90°.</li>
                <li>Keep your head, spine, and ankles in a straight line.</li>
              </ul>
            )}
          </div>

          {cameraActive && (
            <button onClick={stopCamera} className="btn btn-secondary" style={{ width: "100%" }}>
              🔴 Stop Camera
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
