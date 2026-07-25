# Aetheria — Recovery & Prevention Platform

**Aetheria** is a web-based mental health and recovery support app built for moments of crisis — when someone is overwhelmed, experiencing a craving, or in emotional distress and *can't type*.

Every interaction is **tap-based**. The user simply taps how they're feeling, and Google's Gemini AI instantly generates a personalized, calming de-escalation script with guided breathing, grounding exercises, and affirmations — all in real time.

It has two views:
- **Patient View** — for the person in distress, with one-tap emotion check-ins, breathing tools, a sensory grounding game, distraction cards, and an emergency panic button.
- **Caregiver View** — for a trusted loved one, showing incoming status pings and AI-coached guidance on how to respond with empathy instead of interrogation.

> **Zero typing. Zero friction. Zero judgment** — just immediate, AI-powered support when someone needs it most.

---

Built with a privacy-first architecture. Powered by **Google Gemini AI** (`gemini-3.6-flash`) via the `@google/genai` SDK with server-side API calls.

---

## GenAI Services Utilized

**Model:** Google **Gemini 3.6 Flash** (`gemini-3.6-flash`)
**SDK:** `@google/genai` (server-side, Node.js)
**Architecture:** All Gemini API calls are made from the Express backend (`server.ts`) — the API key never reaches the client.

| # | Feature | Where It's Used | What Gemini Does |
|---|---------|-----------------|------------------|
| 1 | **1-Tap De-Escalation** | `POST /api/gemini/deescalate` → `server.ts` | Takes the user's selected emotion + intensity and generates a personalized ~30-second calming script, evidence-based technique name, breathing pattern, affirmation, and an actionable grounding step. Uses **structured JSON output** with a defined response schema. |
| 2 | **Caregiver Coach** | `POST /api/gemini/caregiver-suggestions` → `server.ts` | Receives a patient's status ping and generates empathetic response guidance for caregivers — including a copy-pasteable message, key mindset tip, recommended action, and phrases to avoid. Uses **structured JSON output**. |
| 3 | **Emergency Calm Voice** | `POST /api/gemini/calm-voice` → `server.ts` | Generates an immediate, hypnotic-level calm somatic grounding speech script (~40 words) for someone in an emergency panic state. Used inside the **Panic Wheel Modal**. |
| 4 | **Micro-Distraction Guide** | `POST /api/gemini/distraction-guide` → `server.ts` | Generates 3 simple, zero-cognitive-load steps for somatic recovery tools in the **Distraction Deck** (e.g., ice cube squeeze, cold water splash). |

> All endpoints include **graceful fallback responses** — if the Gemini API is unavailable, the app serves pre-written clinical scripts so the user is never left without support.

---

## Features

### Patient View

- **1-Tap Emotion & Craving Grid**
  Select from 8 emotion tiles (overwhelmed, craving, scared, numb, restless, anxious, triggers, shame) to instantly trigger a GenAI-generated de-escalation response — no typing required.

- **Live GenAI De-Escalation Card**
  Displays a real-time, trauma-informed soothing script (~30 seconds), evidence-based technique name, breathing pattern recommendation, affirmation, and an actionable grounding step.

- **Somatic Breathing Sync Tool**
  Interactive guided breathing exercises (Box, 4-7-8, Coherence patterns) with visual animations to regulate the nervous system.

- **5-4-3-2-1 Sensory Grounding Game**
  A step-by-step interactive grounding exercise that walks through all five senses to anchor the user in the present moment.

- **1-Tap Check-In Ping System**
  Send status updates to caregivers with a single tap — options include "I'm OK", "Safe & Resting", "Need Space", "Need a Check-In", "Experiencing Urge", and "EMERGENCY SOS".

- **Micro-Distraction Deck**
  AI-powered quick distraction cards with zero-cognitive-load somatic recovery tool guidance.

- **Emergency Panic Wheel Modal**
  An emergency overlay with rapid-access grounding tools, calm voice script generation, and instant caregiver SOS dispatch.

### Caregiver View

- **Ping Dashboard**
  View all incoming patient status pings with timestamps and acknowledge them.

- **AI Caregiver Coach**
  GenAI-generated empathetic response guidance including suggested messages, key mindset tips, recommended actions, and phrases to avoid — helping caregivers respond with radical acceptance instead of interrogation.

---

## Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | React 19, TypeScript, Tailwind CSS 4            |
| Backend    | Express.js, Node.js                             |
| AI         | Google Gemini 3.6 Flash (`@google/genai` SDK)   |
| Animations | Motion (Framer Motion), Lucide React icons      |
| Bundler    | Vite                                            |

---

## Local Setup

### Prerequisites

- **Node.js** (v18 or later recommended)
- **npm** (comes with Node.js)
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey)

### Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/HarshithaVemuri24/warmup-challenge.git
   cd warmup-challenge
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure your API key**

   Create a `.env.local` file in the project root (or edit the existing one) and add your Gemini API key:

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

   > **Note:** `.env*` files are git-ignored so your key stays private.

4. **Run the development server**

   ```bash
   npm run dev
   ```

   The app will be available at **http://localhost:3000**.

### Production Build

```bash
npm run build
npm start
```

---

## API Endpoints

| Method | Endpoint                          | Description                                      |
| ------ | --------------------------------- | ------------------------------------------------ |
| POST   | `/api/gemini/deescalate`          | Generate a de-escalation script for an emotion    |
| POST   | `/api/gemini/caregiver-suggestions` | Generate empathetic caregiver response guidance |
| POST   | `/api/gemini/calm-voice`          | Generate an emergency calm voice script           |
| POST   | `/api/gemini/distraction-guide`   | Generate micro-distraction tool guidance          |
| GET    | `/api/health`                     | Health check                                      |

---

## Project Structure

```
warmup-challenge/
├── index.html              # HTML entry point
├── server.ts               # Express + Vite server with Gemini API routes
├── vite.config.ts          # Vite configuration
├── package.json
├── tsconfig.json
├── src/
│   ├── main.tsx            # React entry point
│   ├── App.tsx             # Main app with Patient/Caregiver views
│   ├── types.ts            # TypeScript type definitions
│   ├── index.css           # Global styles
│   ├── components/
│   │   ├── Header.tsx              # App header with view toggle
│   │   ├── EmotionCravingGrid.tsx  # 1-tap emotion selection grid
│   │   ├── DeEscalationCard.tsx    # AI de-escalation response display
│   │   ├── BreathingSync.tsx       # Guided breathing exercises
│   │   ├── GroundingGame.tsx       # 5-4-3-2-1 sensory grounding
│   │   ├── PingSystem.tsx          # Check-in ping system
│   │   ├── DistractionDeck.tsx     # Micro-distraction cards
│   │   ├── PanicWheelModal.tsx     # Emergency panic overlay
│   │   └── CaregiverCoach.tsx      # AI caregiver coaching
│   └── services/
└── assets/
```
