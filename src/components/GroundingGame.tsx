/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Eye,
  Hand,
  Ear,
  Smile,
  Utensils,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Volume2,
  Heart,
  X,
} from 'lucide-react';
import { audioService } from '../services/audio';

interface GroundingGameProps {
  onClose?: () => void;
}

interface SensoryStep {
  count: number;
  sense: string;
  icon: any;
  color: string;
  prompt: string;
  examples: string[];
}

const SENSORY_STEPS: SensoryStep[] = [
  {
    count: 5,
    sense: 'SEE',
    icon: Eye,
    color: 'from-cyan-600 to-blue-600 text-cyan-300 border-cyan-800',
    prompt: 'Look around you right now. Acknowledge 5 things you can see.',
    examples: ['A shadow on the wall', 'Texture of wood', 'Light through glass', 'A green leaf', 'Pattern on carpet'],
  },
  {
    count: 4,
    sense: 'FEEL',
    icon: Hand,
    color: 'from-indigo-600 to-violet-600 text-indigo-300 border-indigo-800',
    prompt: 'Pay attention to your body. Notice 4 physical sensations you can feel.',
    examples: ['Feet pressed against floor', 'Fabric against skin', 'Cool air on forehead', 'Weight of hands on lap'],
  },
  {
    count: 3,
    sense: 'HEAR',
    icon: Ear,
    color: 'from-purple-600 to-pink-600 text-purple-300 border-purple-800',
    prompt: 'Listen carefully to ambient surroundings. Listen for 3 distinct sounds.',
    examples: ['Hum of refrigerator or fan', 'Car passing outside', 'Your own quiet breathing'],
  },
  {
    count: 2,
    sense: 'SMELL',
    icon: Smile,
    color: 'from-emerald-600 to-teal-600 text-emerald-300 border-emerald-800',
    prompt: 'Inhale through your nose. Identify 2 subtle scents.',
    examples: ['Fresh air or soap', 'Coffee or tea aroma', 'Clean cotton or fabric'],
  },
  {
    count: 1,
    sense: 'TASTE',
    icon: Utensils,
    color: 'from-amber-600 to-orange-600 text-amber-300 border-amber-800',
    prompt: 'Focus on your mouth. Notice 1 taste or swallow gently.',
    examples: ['Toothpaste or mint', 'A sip of cold water', 'Natural moisture'],
  },
];

export const GroundingGame: React.FC<GroundingGameProps> = ({ onClose }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedItems, setCompletedItems] = useState<{ [step: number]: number }>({
    0: 0,
    1: 0,
    2: 0,
    3: 0,
    4: 0,
  });
  const [isFinished, setIsFinished] = useState(false);

  const currentStep = SENSORY_STEPS[currentStepIndex];

  const handleItemTap = (itemIndex: number) => {
    audioService.playGroundingTone();

    const currentCount = completedItems[currentStepIndex] || 0;
    const newCount = Math.min(currentStep.count, currentCount + 1);

    setCompletedItems((prev) => ({ ...prev, [currentStepIndex]: newCount }));

    if (newCount === currentStep.count) {
      if (currentStepIndex < SENSORY_STEPS.length - 1) {
        setTimeout(() => {
          setCurrentStepIndex((prev) => prev + 1);
        }, 500);
      } else {
        setIsFinished(true);
        audioService.speakText(
          'Wonderful job. Your nervous system is now grounded back in the present moment. You are safe.'
        );
      }
    }
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
    setCompletedItems({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 });
    setIsFinished(false);
  };

  const IconComp = currentStep.icon;
  const currentDone = completedItems[currentStepIndex] || 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">5-4-3-2-1 Sensory Grounding Tool</h2>
            <p className="text-xs text-slate-400">Pulling cognition back to physical reality</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            title="Restart Grounding"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {!isFinished ? (
        <div className="space-y-6">
          {/* Step Progress Pills */}
          <div className="flex items-center justify-between gap-2">
            {SENSORY_STEPS.map((step, idx) => {
              const isDone = (completedItems[idx] || 0) === step.count;
              const isCurrent = currentStepIndex === idx;

              return (
                <button
                  key={step.sense}
                  onClick={() => setCurrentStepIndex(idx)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-1 ${
                    isCurrent
                      ? 'bg-slate-800 border-cyan-500 text-cyan-300 ring-2 ring-cyan-500/30'
                      : isDone
                      ? 'bg-emerald-950/40 border-emerald-800 text-emerald-400'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  <span className="text-sm">{step.count}</span>
                  <span className="text-[10px] uppercase font-mono">{step.sense}</span>
                </button>
              );
            })}
          </div>

          {/* Active Sensory Step Card */}
          <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-cyan-400">
              <IconComp className="w-4 h-4" />
              <span>
                Step {currentStepIndex + 1} of 5: Acknowledge {currentStep.count} things you can{' '}
                {currentStep.sense}
              </span>
            </div>

            <p className="text-base font-medium text-slate-100 max-w-md mx-auto">
              "{currentStep.prompt}"
            </p>

            {/* Interactive Tap-to-Acknowledge Circles */}
            <div className="flex items-center justify-center gap-3 py-2">
              {Array.from({ length: currentStep.count }).map((_, idx) => {
                const isChecked = idx < currentDone;
                return (
                  <button
                    key={idx}
                    onClick={() => handleItemTap(idx)}
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center font-bold text-sm transition-all transform active:scale-95 ${
                      isChecked
                        ? 'bg-gradient-to-tr from-emerald-600 to-teal-600 text-white border-emerald-400 shadow-lg shadow-emerald-900/30 scale-105'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-cyan-500 hover:text-cyan-300'
                    }`}
                  >
                    {isChecked ? <CheckCircle2 className="w-6 h-6" /> : idx + 1}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-400 font-mono">
              Tap each button as you identify items around you ({currentDone}/{currentStep.count})
            </p>

            {/* Example Sensory Prompts */}
            <div className="pt-3 border-t border-slate-800/80">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block mb-2">
                Need ideas? Look for:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {currentStep.examples.map((ex, i) => (
                  <span
                    key={i}
                    onClick={() => handleItemTap(currentDone)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 cursor-pointer transition"
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Completion State */
        <div className="py-8 text-center space-y-4 bg-slate-950 p-6 rounded-2xl border border-emerald-800/50 animate-fadeIn">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-950 border border-emerald-700 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-950/50">
            <Heart className="w-8 h-8 animate-bounce" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-white">Grounded & Present</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto mt-1">
              You have successfully completed the 5-4-3-2-1 sensory scan. Your mind is re-centered in physical reality.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
            >
              Play Again
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-md"
              >
                Return to Dashboard
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
