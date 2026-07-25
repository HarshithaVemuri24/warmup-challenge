/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EmotionType =
  | 'overwhelmed'
  | 'craving'
  | 'scared'
  | 'numb'
  | 'restless'
  | 'anxious'
  | 'triggers'
  | 'shame';

export interface EmotionTile {
  id: EmotionType;
  label: string;
  sublabel: string;
  iconName: string;
  colorTheme: string; // Tailwind class set
  bgGradient: string;
  borderColor: string;
  intensityDefault: number; // 1-10
}

export interface DeEscalationResponse {
  emotionId: EmotionType;
  title: string;
  text: string;
  techniqueName: string; // e.g. "5-4-3-2-1 Sensory Grounding", "DBT TIPP Cold Water Reset"
  breathingPattern?: 'box' | '4-7-8' | 'coherence';
  affirmation: string;
  actionableStep: string;
  timestamp: string;
}

export type PingStatusType =
  | 'ok'
  | 'need_space'
  | 'need_checkin'
  | 'experiencing_urge'
  | 'safe_resting'
  | 'emergency';

export interface PingStatus {
  id: string;
  type: PingStatusType;
  label: string;
  icon: string;
  color: string;
  bgClass: string;
  timestamp: string;
  note?: string;
  acknowledgedByCaregiver?: boolean;
}

export interface CaregiverSuggestion {
  patientStatus: PingStatusType;
  empatheticResponse: string;
  keyMindset: string;
  recommendedAction: string;
  whatNotToSay: string;
}

export interface GroundingStep {
  sense: 'see' | 'feel' | 'hear' | 'smell' | 'taste';
  count: number;
  label: string;
  prompt: string;
  examples: string[];
  completedItems: string[];
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  emotion: EmotionType;
  cravingLevel: number;
  pingStatus: PingStatusType;
  aiReflection?: string;
}
