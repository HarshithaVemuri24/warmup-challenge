import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely on server side
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

/**
 * 1-Tap De-escalation API endpoint
 * Generates dynamic, real-time soothing de-escalation script based on emotion & intensity
 */
app.post("/api/gemini/deescalate", async (req, res) => {
  try {
    const { emotion, intensity = 7, context = "" } = req.body;

    if (!emotion) {
      return res.status(400).json({ error: "Emotion parameter is required." });
    }

    const ai = getGeminiClient();

    const systemPrompt = `You are Aetheria AI, a compassionate clinical trauma-informed de-escalation assistant specialized in immediate, zero-typing support for individuals navigating substance use recovery, intense cravings, and emotional distress.
Your tone is deeply calm, warm, grounding, non-judgmental, and reassuring. Keep language simple, concise, and easy to digest under high cognitive load.
Provide a soothing de-escalation script that can be read or spoken aloud in ~30 seconds.
Always output valid JSON according to the schema.`;

    const userPrompt = `The individual tapped the emotion: "${emotion}" with intensity ${intensity}/10. ${
      context ? `Additional context: ${context}` : ""
    }
Provide a soothing 30-second grounding exercise, technique name, affirmation, and immediate low-effort physical or mental action step.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "Short soothing title (e.g. Calm Reset for Overwhelm)",
            },
            text: {
              type: Type.STRING,
              description: "The 30-second spoken de-escalation text script, spoken softly and gently.",
            },
            techniqueName: {
              type: Type.STRING,
              description: "Evidence-based technique used (e.g., DBT TIPP, 4-7-8 Somatic Breathing, Coherence Reset)",
            },
            breathingPattern: {
              type: Type.STRING,
              description: "Recommended breathing rhythm: 'box', '4-7-8', or 'coherence'",
            },
            affirmation: {
              type: Type.STRING,
              description: "A short, powerful calming affirmation (e.g., 'This wave will pass. I am safe right now.')",
            },
            actionableStep: {
              type: Type.STRING,
              description: "One single 10-second zero-friction physical action (e.g., 'Unclench your jaw and drop your shoulders.')",
            },
          },
          required: ["title", "text", "techniqueName", "affirmation", "actionableStep"],
        },
      },
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);

    return res.json({
      success: true,
      emotionId: emotion,
      title: data.title || `Grounding for ${emotion}`,
      text: data.text || `Take a slow, deep breath. Place one hand on your chest. Notice the surface supporting you right now. You do not have to fix everything in this moment. Just breathe in slowly for 4 seconds, and exhale completely. This sensation is temporary and you are safe right now.`,
      techniqueName: data.techniqueName || "DBT Somatic Grounding",
      breathingPattern: data.breathingPattern || "4-7-8",
      affirmation: data.affirmation || "This wave will pass. I am safe in this moment.",
      actionableStep: data.actionableStep || "Relax your jaw, drop your shoulders, and feel your feet on the floor.",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/deescalate:", error?.message || error);
    // Graceful error fallback response ensuring UI never crashes
    return res.json({
      success: false,
      emotionId: req.body?.emotion || "overwhelmed",
      title: "Somatic De-escalation & Grounding",
      text: "Take a slow, gentle breath. Let your shoulders drop away from your ears. Notice three points of contact between your body and the chair or ground. You are safe in this exact moment, and this surge will pass.",
      techniqueName: "Somatic Grounding Reset",
      breathingPattern: "4-7-8",
      affirmation: "I am grounded, supported, and safe right now.",
      actionableStep: "Unclench your jaw, soften your eyelids, and drop your shoulders.",
      timestamp: new Date().toISOString(),
      errorNote: "Real-time AI fallback activated.",
    });
  }
});

/**
 * Caregiver Empathetic Suggestion Generator
 * Generates non-confrontational, empathetic response guidance for caregivers based on patient pings
 */
app.post("/api/gemini/caregiver-suggestions", async (req, res) => {
  try {
    const { patientStatus, timestamp, history = [] } = req.body;

    const ai = getGeminiClient();

    const systemPrompt = `You are Aetheria Caregiver Coach AI, an expert in supportive, non-confrontational communication for loved ones and caregivers supporting individuals in recovery.
Your goal is to guide caregivers to respond with radical acceptance, empathy, and safety, avoiding accusatory, paranoid, or overly intrusive questions that cause defensive reactions.
Always return structured JSON according to the schema.`;

    const userPrompt = `The patient sent a status ping: "${patientStatus}". 
Provide actionable response guidance for the caregiver:
1. Empathetic response message (copy-pasteable text message or phrase to say).
2. Key mindset for the caregiver.
3. Recommended low-pressure action.
4. What NOT to say (accusatory or trigger-inducing traps to avoid).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.6,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            empatheticResponse: {
              type: Type.STRING,
              description: "Suggested gentle text message to send back to the patient.",
            },
            keyMindset: {
              type: Type.STRING,
              description: "The mental stance for the caregiver (e.g. 'Support without interrogation').",
            },
            recommendedAction: {
              type: Type.STRING,
              description: "Actionable caregiver step (e.g., 'Acknowledge receipt, offer water or silence').",
            },
            whatNotToSay: {
              type: Type.STRING,
              description: "Specific phrases or interrogation questions to strictly avoid.",
            },
          },
          required: ["empatheticResponse", "keyMindset", "recommendedAction", "whatNotToSay"],
        },
      },
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);

    return res.json({
      success: true,
      patientStatus,
      empatheticResponse: data.empatheticResponse || "Thank you for letting me know. I'm here if you want company, and I completely respect your space if you need quiet. No pressure at all.",
      keyMindset: data.keyMindset || "Presence over pressure: Validate their communication without probing for details.",
      recommendedAction: data.recommendedAction || "Send a heart emoji or short text acknowledging receipt, then respect their current boundary.",
      whatNotToSay: data.whatNotToSay || "Avoid asking 'What's wrong now?' or 'Did you relapse?' or questioning their progress.",
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/caregiver-suggestions:", error?.message || error);
    return res.json({
      success: false,
      patientStatus: req.body?.patientStatus || "need_space",
      empatheticResponse: "Thank you for sharing your update with me. I hear you, and I am standing by whenever you feel like connecting. Sending you warmth.",
      keyMindset: "Calm containment and respect for autonomy.",
      recommendedAction: "Acknowledge the ping gently and let them lead the pace.",
      whatNotToSay: "Do not interrogate or demand immediate phone calls.",
    });
  }
});

/**
 * Emergency Calm Voice Script Generator
 */
app.post("/api/gemini/calm-voice", async (req, res) => {
  try {
    const { triggerType = "panic" } = req.body;
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Generate an immediate, hypnotic-level calm, slow-paced somatic grounding speech script (approx 40 words) for someone in an emergency state of ${triggerType}. Focus on breath, safety, warmth, and physical reality.`,
      config: {
        systemInstruction: "You are a warm, gentle voice of safety. Write ultra-reassuring spoken words with natural breath pauses.",
        temperature: 0.5,
      },
    });

    return res.json({
      success: true,
      script: response.text || "Breathe in slowly. You are safe right now. Feel your feet resting firmly on the ground. This feeling is intense, but it is just a storm passing through. I am right here with you.",
    });
  } catch (error: any) {
    return res.json({
      success: false,
      script: "Breathe in slowly through your nose for 4 counts. Hold softly. Now exhale gently through your mouth. You are safe in this moment. Feel the ground beneath you. You are going to be okay.",
    });
  }
});

/**
 * Micro-Distraction & Physical Tool Guidance
 */
app.post("/api/gemini/distraction-guide", async (req, res) => {
  try {
    const { toolKey } = req.body;
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Provide 3 simple, rapid, zero-cognitive-load steps for the somatic recovery tool: "${toolKey}". Keep it encouraging and under 50 words.`,
      config: {
        temperature: 0.7,
      },
    });

    return res.json({
      success: true,
      guideText: response.text || "1. Focus on the physical sensation immediately.\n2. Inhale deeply as you engage your senses.\n3. Notice the craving wave lowering in intensity.",
    });
  } catch (error: any) {
    return res.json({
      success: false,
      guideText: "1. Take a physical hold of the item or environment around you.\n2. Pay 100% attention to tactile temperature and texture.\n3. Breathe out slowly and feel your nervous system settle.",
    });
  }
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "Aetheria Recovery Platform", timestamp: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Aetheria Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
