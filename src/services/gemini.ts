/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DeEscalationResponse, EmotionType, CaregiverSuggestion, PingStatusType } from '../types';

/**
 * Request real-time GenAI soothing de-escalation script from server
 */
export async function getDeEscalationResponse(
  emotion: EmotionType,
  intensity: number = 7,
  context?: string
): Promise<DeEscalationResponse> {
  try {
    const res = await fetch('/api/gemini/deescalate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emotion, intensity, context }),
    });

    if (!res.ok) {
      throw new Error(`Server returned HTTP status ${res.status}`);
    }

    const data = await res.json();
    return {
      emotionId: data.emotionId || emotion,
      title: data.title || 'Somatic De-escalation',
      text: data.text || 'Take a deep breath and let your shoulders relax. Notice three physical items around you.',
      techniqueName: data.techniqueName || 'DBT TIPP Reset',
      breathingPattern: data.breathingPattern || '4-7-8',
      affirmation: data.affirmation || 'This feeling is temporary. I am safe right now.',
      actionableStep: data.actionableStep || 'Unclench your jaw and drop your shoulders.',
      timestamp: data.timestamp || new Date().toISOString(),
    };
  } catch (err) {
    console.warn('Fallback activated for de-escalation response:', err);
    return {
      emotionId: emotion,
      title: 'Somatic Grounding & Calming Reset',
      text: 'Take a slow, deep breath in for 4 seconds... hold for 4... and release smoothly for 6. Feel your feet firmly planted on the floor. You do not have to battle this craving alone. This wave will peak and pass.',
      techniqueName: 'DBT Somatic Reset',
      breathingPattern: '4-7-8',
      affirmation: 'I am safe in this present moment. Cravings are waves that rise and fall.',
      actionableStep: 'Place both hands flat on your legs and feel the stability beneath you.',
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * Request GenAI caregiver non-confrontational response suggestion
 */
export async function getCaregiverSuggestion(
  patientStatus: PingStatusType,
  history: string[] = []
): Promise<CaregiverSuggestion> {
  try {
    const res = await fetch('/api/gemini/caregiver-suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientStatus, history }),
    });

    if (!res.ok) {
      throw new Error(`Server returned HTTP status ${res.status}`);
    }

    const data = await res.json();
    return {
      patientStatus,
      empatheticResponse:
        data.empatheticResponse ||
        "I hear you and I appreciate you sharing your status. I am here whenever you're ready.",
      keyMindset: data.keyMindset || 'Support without pressure or interrogation.',
      recommendedAction:
        data.recommendedAction || 'Send a short text acknowledging receipt and respect space.',
      whatNotToSay:
        data.whatNotToSay || "Avoid asking 'Why do you feel this way?' or demanding immediate phone calls.",
    };
  } catch (err) {
    console.warn('Fallback activated for caregiver suggestion:', err);
    return {
      patientStatus,
      empatheticResponse:
        "Thank you for letting me know. I appreciate your honesty and I am keeping you in my thoughts. Reach out whenever you need anything.",
      keyMindset: 'Validation without judgment.',
      recommendedAction: 'Acknowledge gracefully and keep communications warm and low-pressure.',
      whatNotToSay: 'Avoid accusatory questions or expressing panic.',
    };
  }
}

/**
 * Request dynamic calm voice emergency script
 */
export async function getCalmVoiceScript(triggerType: string = 'panic'): Promise<string> {
  try {
    const res = await fetch('/api/gemini/calm-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ triggerType }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    return (
      data.script ||
      'Breathe in slowly through your nose. You are safe right now. Feel the ground beneath you. You are going to be okay.'
    );
  } catch (err) {
    return 'Breathe in slowly for 4 seconds... Hold gently... Exhale through your mouth. You are safe in this moment. The storm is passing.';
  }
}

/**
 * Request micro-distraction guidance
 */
export async function getDistractionGuide(toolKey: string): Promise<string> {
  try {
    const res = await fetch('/api/gemini/distraction-guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolKey }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    return data.guideText || 'Focus entirely on the physical tactile sensation. Take a long, slow breath.';
  } catch (err) {
    return '1. Engage your hands with a cold or textured object.\n2. Inhale deeply as you observe the sensation.\n3. Feel your heart rate return to balance.';
  }
}
