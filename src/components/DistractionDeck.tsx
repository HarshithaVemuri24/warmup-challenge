/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  Snowflake,
  Activity,
  Droplets,
  Palette,
  Footprints,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { getDistractionGuide } from '../services/gemini';
import { audioService } from '../services/audio';

interface DistractionTool {
  id: string;
  title: string;
  subtitle: string;
  icon: any;
  color: string;
}

const DISTRACTION_TOOLS: DistractionTool[] = [
  {
    id: 'ice_cube',
    title: 'Ice Cube Reset',
    subtitle: 'Hold ice in hand for intense sensory shift',
    icon: Snowflake,
    color: 'from-cyan-600 to-blue-700 text-cyan-300 border-cyan-800',
  },
  {
    id: 'somatic_shake',
    title: 'Somatic Shake',
    subtitle: 'Shake arms and feet for 30s to discharge adrenaline',
    icon: Activity,
    color: 'from-violet-600 to-purple-700 text-violet-300 border-violet-800',
  },
  {
    id: 'cold_water',
    title: 'Cold Water Splash',
    subtitle: 'Activate mammalian dive reflex',
    icon: Droplets,
    color: 'from-teal-600 to-emerald-700 text-teal-300 border-teal-800',
  },
  {
    id: 'color_hunt',
    title: 'Color Hunt',
    subtitle: 'Find 5 blue objects in room immediately',
    icon: Palette,
    color: 'from-amber-600 to-orange-700 text-amber-300 border-amber-800',
  },
  {
    id: 'step_shift',
    title: 'Physical Step Shift',
    subtitle: 'Walk 100 paces in new room or outside',
    icon: Footprints,
    color: 'from-indigo-600 to-blue-700 text-indigo-300 border-indigo-800',
  },
];

export const DistractionDeck: React.FC = () => {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [guideText, setGuideText] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleToolClick = async (tool: DistractionTool) => {
    setActiveTool(tool.id);
    setLoading(true);
    audioService.playGroundingTone();

    const guide = await getDistractionGuide(tool.title);
    setGuideText(guide);
    setLoading(false);

    audioService.speakText(guide);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-violet-950 text-violet-400 border border-violet-800">
              <Zap className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-white">
              Zero-Typing Micro-Distraction Deck (DBT TIPP)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tap a card for immediate somatic nervous system resets.
          </p>
        </div>
      </div>

      {/* Grid of Micro Distraction Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {DISTRACTION_TOOLS.map((tool) => {
          const Icon = tool.icon;
          const isSelected = activeTool === tool.id;

          return (
            <button
              key={tool.id}
              onClick={() => handleToolClick(tool)}
              className={`p-4 rounded-2xl border text-left transition-all duration-200 transform hover:scale-[1.03] flex flex-col justify-between ${
                tool.color
              } bg-slate-950/60 ${
                isSelected ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-900' : ''
              }`}
            >
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 w-fit mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">{tool.title}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{tool.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dynamic Guidance Display */}
      {loading && (
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
          <Loader2 className="w-5 h-5 text-cyan-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Gemini generating somatic micro-guidance...</p>
        </div>
      )}

      {guideText && !loading && (
        <div className="p-5 rounded-2xl bg-slate-950 border border-cyan-900/60 space-y-3 animate-fadeIn">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold">
            <Sparkles className="w-4 h-4" />
            <span>Somatic Micro-Guidance (Spoken Aloud)</span>
          </div>
          <p className="text-sm text-slate-200 font-serif leading-relaxed italic whitespace-pre-line">
            "{guideText}"
          </p>
        </div>
      )}
    </section>
  );
};
