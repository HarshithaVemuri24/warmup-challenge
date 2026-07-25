/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Flame,
  Zap,
  Shield,
  EyeOff,
  Wind,
  AlertTriangle,
  Heart,
  HelpCircle,
  Sparkles,
  Loader2,
  Activity,
  Sliders,
} from 'lucide-react';
import { EmotionTile, EmotionType, DeEscalationResponse } from '../types';
import { getDeEscalationResponse } from '../services/gemini';
import { audioService } from '../services/audio';

interface EmotionCravingGridProps {
  onResponseGenerated: (response: DeEscalationResponse) => void;
  selectedEmotion: EmotionType | null;
  setSelectedEmotion: (emotion: EmotionType | null) => void;
}

const EMOTION_TILES: EmotionTile[] = [
  {
    id: 'craving',
    label: 'Craving Surge',
    sublabel: 'Physical impulse to use',
    iconName: 'Flame',
    colorTheme: 'from-amber-600/90 to-orange-700/90 hover:from-amber-500 hover:to-orange-600',
    bgGradient: 'bg-amber-950/30',
    borderColor: 'border-amber-600/50 hover:border-amber-400',
    intensityDefault: 8,
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    sublabel: 'Cognitive load too high',
    iconName: 'Zap',
    colorTheme: 'from-rose-600/90 to-pink-700/90 hover:from-rose-500 hover:to-pink-600',
    bgGradient: 'bg-rose-950/30',
    borderColor: 'border-rose-600/50 hover:border-rose-400',
    intensityDefault: 7,
  },
  {
    id: 'scared',
    label: 'Scared / Panicked',
    sublabel: 'Fear of loss of control',
    iconName: 'Shield',
    colorTheme: 'from-indigo-600/90 to-blue-700/90 hover:from-indigo-500 hover:to-blue-600',
    bgGradient: 'bg-indigo-950/30',
    borderColor: 'border-indigo-600/50 hover:border-indigo-400',
    intensityDefault: 8,
  },
  {
    id: 'numb',
    label: 'Numb / Dissociated',
    sublabel: 'Feeling detached from body',
    iconName: 'EyeOff',
    colorTheme: 'from-slate-600/90 to-zinc-700/90 hover:from-slate-500 hover:to-zinc-600',
    bgGradient: 'bg-slate-900/40',
    borderColor: 'border-slate-600/50 hover:border-slate-400',
    intensityDefault: 6,
  },
  {
    id: 'restless',
    label: 'Restless Agitation',
    sublabel: 'Physical skin crawling',
    iconName: 'Wind',
    colorTheme: 'from-violet-600/90 to-purple-700/90 hover:from-violet-500 hover:to-purple-600',
    bgGradient: 'bg-violet-950/30',
    borderColor: 'border-violet-600/50 hover:border-violet-400',
    intensityDefault: 7,
  },
  {
    id: 'anxious',
    label: 'High Anxiety',
    sublabel: 'Racing pulse, shallow breath',
    iconName: 'Activity',
    colorTheme: 'from-teal-600/90 to-cyan-700/90 hover:from-teal-500 hover:to-cyan-600',
    bgGradient: 'bg-teal-950/30',
    borderColor: 'border-teal-600/50 hover:border-teal-400',
    intensityDefault: 7,
  },
  {
    id: 'triggers',
    label: 'Triggers Active',
    sublabel: 'Environmental or social cues',
    iconName: 'AlertTriangle',
    colorTheme: 'from-yellow-600/90 to-amber-700/90 hover:from-yellow-500 hover:to-amber-600',
    bgGradient: 'bg-yellow-950/30',
    borderColor: 'border-yellow-600/50 hover:border-yellow-400',
    intensityDefault: 7,
  },
  {
    id: 'shame',
    label: 'Shame / Guilt',
    sublabel: 'Harsh internal critic',
    iconName: 'Heart',
    colorTheme: 'from-emerald-600/90 to-teal-700/90 hover:from-emerald-500 hover:to-teal-600',
    bgGradient: 'bg-emerald-950/30',
    borderColor: 'border-emerald-600/50 hover:border-emerald-400',
    intensityDefault: 6,
  },
];

export const EmotionCravingGrid: React.FC<EmotionCravingGridProps> = ({
  onResponseGenerated,
  selectedEmotion,
  setSelectedEmotion,
}) => {
  const [intensity, setIntensity] = useState<number>(7);
  const [loadingEmotion, setLoadingEmotion] = useState<EmotionType | null>(null);

  const getIcon = (name: string) => {
    switch (name) {
      case 'Flame':
        return <Flame className="w-6 h-6" />;
      case 'Zap':
        return <Zap className="w-6 h-6" />;
      case 'Shield':
        return <Shield className="w-6 h-6" />;
      case 'EyeOff':
        return <EyeOff className="w-6 h-6" />;
      case 'Wind':
        return <Wind className="w-6 h-6" />;
      case 'Activity':
        return <Activity className="w-6 h-6" />;
      case 'AlertTriangle':
        return <AlertTriangle className="w-6 h-6" />;
      case 'Heart':
        return <Heart className="w-6 h-6" />;
      default:
        return <HelpCircle className="w-6 h-6" />;
    }
  };

  const handleTileClick = async (tile: EmotionTile) => {
    setSelectedEmotion(tile.id);
    setLoadingEmotion(tile.id);

    // Play subtle grounding sound
    audioService.playGroundingTone();

    // Call dynamic Gemini server endpoint
    const response = await getDeEscalationResponse(tile.id, intensity);

    setLoadingEmotion(null);
    onResponseGenerated(response);

    // Automatically speak response directly with Web Speech API
    audioService.speakText(response.text);
  };

  return (
    <section className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-5">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-white tracking-tight">
              1-Tap Visual Emotion & Craving Grid
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Zero typing required. Tap any tile for real-time GenAI de-escalation & auto voice playback.
          </p>
        </div>

        {/* Intensity Level Slider */}
        <div className="flex items-center gap-3 bg-slate-950/80 px-3.5 py-2 rounded-2xl border border-slate-800">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-slate-300">
              Intensity: <span className="text-cyan-400 font-bold">{intensity}/10</span>
            </span>
            <input
              id="slider-intensity"
              type="range"
              min="1"
              max="10"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-28 accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Grid of 1-Tap Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {EMOTION_TILES.map((tile) => {
          const isSelected = selectedEmotion === tile.id;
          const isLoading = loadingEmotion === tile.id;

          return (
            <button
              key={tile.id}
              id={`tile-emotion-${tile.id}`}
              onClick={() => handleTileClick(tile)}
              disabled={isLoading}
              className={`relative group flex flex-col justify-between p-4 rounded-2xl border text-left transition-all duration-200 overflow-hidden shadow-lg ${
                tile.bgGradient
              } ${tile.borderColor} ${
                isSelected ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-900 scale-[1.02]' : 'hover:scale-[1.02]'
              }`}
            >
              {/* Top Row: Icon & Status */}
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`p-2.5 rounded-xl bg-gradient-to-br ${tile.colorTheme} text-white shadow-md transform group-hover:scale-110 transition-transform`}
                >
                  {getIcon(tile.iconName)}
                </div>

                {isLoading ? (
                  <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                ) : (
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-950/60 px-2 py-0.5 rounded-full border border-slate-800">
                    1-Tap
                  </span>
                )}
              </div>

              {/* Title & Sublabel */}
              <div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-200 transition-colors">
                  {tile.label}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                  {tile.sublabel}
                </p>
              </div>

              {/* Subtle background glow on hover */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </button>
          );
        })}
      </div>
    </section>
  );
};
