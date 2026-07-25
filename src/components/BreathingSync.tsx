/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wind, Play, Square, Sparkles, Music, RotateCcw } from 'lucide-react';
import { audioService } from '../services/audio';

type PatternType = 'box' | '478' | 'coherence';

interface PhaseConfig {
  phase: 'Inhale' | 'Hold' | 'Exhale' | 'Rest';
  duration: number; // in seconds
}

export const BreathingSync: React.FC = () => {
  const [pattern, setPattern] = useState<PatternType>('478');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(4);
  const [cycleCount, setCycleCount] = useState<number>(0);

  const patterns: { [key in PatternType]: { name: string; desc: string; phases: PhaseConfig[] } } = {
    '478': {
      name: '4-7-8 Relaxing Breath',
      desc: 'Rapidly lowers heart rate and nervous system arousal',
      phases: [
        { phase: 'Inhale', duration: 4 },
        { phase: 'Hold', duration: 7 },
        { phase: 'Exhale', duration: 8 },
      ],
    },
    box: {
      name: 'Box Breathing',
      desc: 'Tactical focus and anxiety reset',
      phases: [
        { phase: 'Inhale', duration: 4 },
        { phase: 'Hold', duration: 4 },
        { phase: 'Exhale', duration: 4 },
        { phase: 'Rest', duration: 4 },
      ],
    },
    coherence: {
      name: 'Coherence Breathing',
      desc: 'Balancing heart rate variability',
      phases: [
        { phase: 'Inhale', duration: 5 },
        { phase: 'Exhale', duration: 5 },
      ],
    },
  };

  const currentPatternObj = patterns[pattern];
  const currentPhaseObj = currentPatternObj.phases[currentPhaseIndex];

  useEffect(() => {
    let timer: any = null;
    if (isActive) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // Move to next phase
            const nextIdx = (currentPhaseIndex + 1) % currentPatternObj.phases.length;
            if (nextIdx === 0) {
              setCycleCount((c) => c + 1);
            }
            setCurrentPhaseIndex(nextIdx);
            audioService.playGroundingTone();
            return currentPatternObj.phases[nextIdx].duration;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isActive, currentPhaseIndex, pattern]);

  const handlePatternChange = (p: PatternType) => {
    setPattern(p);
    setCurrentPhaseIndex(0);
    setSecondsLeft(patterns[p].phases[0].duration);
    setCycleCount(0);
  };

  const toggleActive = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setCurrentPhaseIndex(0);
    setSecondsLeft(currentPatternObj.phases[0].duration);
    setCycleCount(0);
  };

  // Determine scale factor for animated visual circle
  let scaleClass = 'scale-100';
  if (currentPhaseObj.phase === 'Inhale') {
    scaleClass = 'scale-125 transition-all duration-[4000ms] ease-out';
  } else if (currentPhaseObj.phase === 'Hold') {
    scaleClass = 'scale-125';
  } else if (currentPhaseObj.phase === 'Exhale') {
    scaleClass = 'scale-75 transition-all duration-[6000ms] ease-in';
  } else {
    scaleClass = 'scale-75';
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-teal-950 border border-teal-800 text-teal-400">
            <Wind className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Somatic Breathing Sync</h2>
            <p className="text-xs text-slate-400">Visual somatic rhythm for craving de-escalation</p>
          </div>
        </div>

        {/* Pattern Selectors */}
        <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800">
          {(Object.keys(patterns) as PatternType[]).map((pKey) => (
            <button
              key={pKey}
              onClick={() => handlePatternChange(pKey)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                pattern === pKey
                  ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {pKey === '478' ? '4-7-8' : pKey === 'box' ? 'Box' : 'Coherence'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Visual Expanding/Contracting Circle Container */}
      <div className="relative py-12 flex flex-col items-center justify-center min-h-[280px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
        {/* Outer Pulsing Ambient Ring */}
        <div className="absolute w-64 h-64 rounded-full border border-teal-500/20 animate-ping pointer-events-none" />

        {/* Dynamic Scaling Circle */}
        <div
          className={`w-44 h-44 rounded-full bg-gradient-to-tr from-teal-600/30 via-cyan-500/20 to-indigo-600/30 border-2 border-teal-400/60 flex flex-col items-center justify-center shadow-2xl shadow-teal-950/80 transform transition-transform ${scaleClass}`}
        >
          <span className="text-xs font-bold uppercase tracking-widest text-teal-300">
            {currentPhaseObj.phase}
          </span>
          <span className="text-4xl font-extrabold text-white my-1 font-mono">
            {secondsLeft}s
          </span>
          <span className="text-[10px] text-slate-400">
            Cycle #{cycleCount + 1}
          </span>
        </div>

        {/* Phase Instruction Text */}
        <p className="mt-6 text-sm text-slate-300 font-medium text-center max-w-xs">
          {currentPhaseObj.phase === 'Inhale' && 'Inhale gently through your nose... fill your lower belly.'}
          {currentPhaseObj.phase === 'Hold' && 'Hold softly. Notice the stillness in your body.'}
          {currentPhaseObj.phase === 'Exhale' && 'Exhale slowly through your mouth... let everything relax.'}
          {currentPhaseObj.phase === 'Rest' && 'Pause softly before the next breath.'}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-4">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleActive}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs transition shadow-md"
          >
            {isActive ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Pause Breath</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Resume Breath</span>
              </>
            )}
          </button>

          <button
            onClick={resetTimer}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title="Reset Breathing Cycles"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs text-slate-400 font-medium">
          {currentPatternObj.desc}
        </div>
      </div>
    </div>
  );
};
