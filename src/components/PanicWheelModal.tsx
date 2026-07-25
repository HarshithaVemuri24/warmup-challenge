/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Volume2,
  Compass,
  BellRing,
  PhoneCall,
  Sparkles,
  ShieldCheck,
  Heart,
  Loader2,
  Play,
  Square,
  AlertTriangle,
} from 'lucide-react';
import { getCalmVoiceScript } from '../services/gemini';
import { audioService } from '../services/audio';

interface PanicWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGroundingGame: () => void;
  onDispatchCaregiverPing: (statusType: 'emergency') => void;
}

export const PanicWheelModal: React.FC<PanicWheelModalProps> = ({
  isOpen,
  onClose,
  onOpenGroundingGame,
  onDispatchCaregiverPing,
}) => {
  const [activeTab, setActiveTab] = useState<'wheel' | 'voice' | 'pinged'>('wheel');
  const [loadingVoice, setLoadingVoice] = useState(false);
  const [calmScript, setCalmScript] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pingSent, setPingSent] = useState(false);

  if (!isOpen) return null;

  const handleHearCalmVoice = async () => {
    setLoadingVoice(true);
    setActiveTab('voice');
    setCalmScript(null);

    // Play grounding tone for tactile feedback
    audioService.playGroundingTone();

    const script = await getCalmVoiceScript('panic');
    setCalmScript(script);
    setLoadingVoice(false);

    // Automatically speak script
    setIsPlaying(true);
    audioService.speakText(
      script,
      () => setIsPlaying(false),
      () => setIsPlaying(false)
    );
  };

  const handleReplayVoice = () => {
    if (calmScript) {
      setIsPlaying(true);
      audioService.speakText(
        calmScript,
        () => setIsPlaying(false),
        () => setIsPlaying(false)
      );
    }
  };

  const handleStopVoice = () => {
    audioService.stopSpeech();
    setIsPlaying(false);
  };

  const handleNotifyCaregiver = () => {
    onDispatchCaregiverPing('emergency');
    setPingSent(true);
    setTimeout(() => {
      setPingSent(false);
    }, 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-100 overflow-hidden">
        {/* Glowing Top Ambient Accent */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-950 border border-rose-800 text-rose-400">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Emergency De-escalation Wheel</h2>
              <p className="text-xs text-slate-400">Zero-distraction crisis reset tools</p>
            </div>
          </div>
          <button
            id="btn-close-panic-modal"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="py-5 space-y-4">
          {activeTab === 'wheel' && (
            <div className="grid grid-cols-1 gap-3">
              {/* Option 1: Hear a Calm Voice */}
              <button
                id="btn-option-calm-voice"
                onClick={handleHearCalmVoice}
                className="group relative flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-indigo-950/80 to-slate-900 border border-indigo-800/60 hover:border-indigo-500/80 hover:bg-indigo-900/40 text-left transition-all shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-xl bg-indigo-900/60 border border-indigo-700/60 text-indigo-300 group-hover:scale-110 transition-transform">
                    <Volume2 className="w-6 h-6 text-indigo-200 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100 group-hover:text-indigo-200">
                        1. Hear a Calm Voice
                      </span>
                      <span className="text-[10px] bg-indigo-900/80 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-700/50 font-mono">
                        Real GenAI Voice
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Instant 30-second AI voice grounding & somatic breath guide
                    </p>
                  </div>
                </div>
              </button>

              {/* Option 2: Grounding Game (5-4-3-2-1) */}
              <button
                id="btn-option-grounding-game"
                onClick={() => {
                  onClose();
                  onOpenGroundingGame();
                }}
                className="group relative flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-cyan-950/80 to-slate-900 border border-cyan-800/60 hover:border-cyan-500/80 hover:bg-cyan-900/40 text-left transition-all shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-xl bg-cyan-900/60 border border-cyan-700/60 text-cyan-300 group-hover:scale-110 transition-transform">
                    <Compass className="w-6 h-6 text-cyan-200" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100 group-hover:text-cyan-200">
                        2. Grounding Game (5-4-3-2-1)
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Visual sensory focus tool to pull mind back to physical reality
                    </p>
                  </div>
                </div>
              </button>

              {/* Option 3: Notify Caregiver */}
              <button
                id="btn-option-notify-caregiver"
                onClick={handleNotifyCaregiver}
                className="group relative flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-rose-950/80 to-slate-900 border border-rose-800/60 hover:border-rose-500/80 hover:bg-rose-900/40 text-left transition-all shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-xl bg-rose-900/60 border border-rose-700/60 text-rose-300 group-hover:scale-110 transition-transform">
                    <BellRing className="w-6 h-6 text-rose-200" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100 group-hover:text-rose-200">
                        3. Notify Caregiver (Priority Ping)
                      </span>
                      {pingSent && (
                        <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-700 font-bold animate-bounce">
                          Sent!
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Dispatch priority alert to Caregiver View without typing
                    </p>
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* Voice De-escalation Screen */}
          {activeTab === 'voice' && (
            <div className="p-5 rounded-2xl bg-slate-950 border border-indigo-900/50 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
                    Live GenAI Voice De-escalation
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('wheel')}
                  className="text-xs text-slate-400 hover:text-white underline"
                >
                  Back to Wheel
                </button>
              </div>

              {loadingVoice ? (
                <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                  <p className="text-xs text-slate-400">Connecting to Gemini AI Calm Voice...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-indigo-950/50 border border-indigo-800/40 text-slate-200 text-sm leading-relaxed font-serif italic">
                    "{calmScript}"
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      onClick={isPlaying ? handleStopVoice : handleReplayVoice}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-md"
                    >
                      {isPlaying ? (
                        <>
                          <Square className="w-4 h-4 fill-current" />
                          <span>Stop Voice</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          <span>Replay Calm Voice</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => audioService.playGroundingTone()}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
                    >
                      Sound Bowl Tone
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Crisis Lifelines */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              Immediate Human Support Lines (24/7 Free)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="tel:988"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition"
              >
                <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-white font-bold">Call 988</div>
                  <div className="text-[10px] text-slate-400">Suicide & Crisis Lifeline</div>
                </div>
              </a>

              <a
                href="tel:18006624357"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition"
              >
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <div className="text-white font-bold">1-800-662-4357</div>
                  <div className="text-[10px] text-slate-400">SAMHSA Helpline</div>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 text-center text-[11px] text-slate-500">
          Aetheria provides zero-typing de-escalation tools. In extreme emergency, always contact 911 or local emergency services.
        </div>
      </div>
    </div>
  );
};
