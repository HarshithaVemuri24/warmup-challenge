/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Volume2,
  VolumeX,
  User,
  HeartHandshake,
  PhoneCall,
  Sparkles,
  Activity,
  Music,
} from 'lucide-react';
import { audioService } from '../services/audio';

interface HeaderProps {
  activeView: 'patient' | 'caregiver';
  onViewChange: (view: 'patient' | 'caregiver') => void;
  onOpenPanicModal: () => void;
  latestPingStatus?: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onViewChange,
  onOpenPanicModal,
  latestPingStatus,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.9);

  useEffect(() => {
    setIsMuted(audioService.getIsMuted());
    setSpeechRate(audioService.getRate());
  }, []);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioService.setMuted(next);
  };

  const handleRateChange = (newRate: number) => {
    setSpeechRate(newRate);
    audioService.setRate(newRate);
  };

  const playTone = () => {
    audioService.playGroundingTone();
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100 px-4 py-3 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 shadow-md shadow-cyan-500/20 text-white font-bold text-xl">
            <Sparkles className="w-5 h-5 animate-pulse text-cyan-200" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-200 via-indigo-100 to-teal-200 bg-clip-text text-transparent">
                Aetheria
              </h1>
              <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-800/50">
                GenAI Grounding
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">
              Invisible friction. Instant response.
            </p>
          </div>
        </div>

        {/* View Switcher Tabs: Patient vs Caregiver */}
        <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 shadow-inner">
          <button
            id="btn-patient-view"
            onClick={() => onViewChange('patient')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'patient'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Patient View</span>
          </button>
          <button
            id="btn-caregiver-view"
            onClick={() => onViewChange('caregiver')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'caregiver'
                ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Caregiver View</span>
            {latestPingStatus && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            )}
          </button>
        </div>

        {/* Audio controls & Emergency Button */}
        <div className="flex items-center gap-2.5">
          {/* Sound Bowl Grounding Tone Button */}
          <button
            id="btn-grounding-tone"
            onClick={playTone}
            title="Play 432Hz Sound Bowl Tone"
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900/90 text-indigo-300 border border-indigo-800/60 text-xs font-medium transition"
          >
            <Music className="w-3.5 h-3.5 text-indigo-400" />
            <span>432Hz Tone</span>
          </button>

          {/* Speech Rate dropdown */}
          <div className="hidden lg:flex items-center gap-1 text-xs text-slate-400 bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700">
            <span>Speech:</span>
            {[0.8, 0.9, 1.0].map((rate) => (
              <button
                key={rate}
                onClick={() => handleRateChange(rate)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${
                  speechRate === rate
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>

          {/* Mute Toggle */}
          <button
            id="btn-mute-toggle"
            onClick={toggleMute}
            title={isMuted ? 'Unmute GenAI Voice Output' : 'Mute GenAI Voice Output'}
            className={`p-2 rounded-xl border transition-all ${
              isMuted
                ? 'bg-rose-950/80 border-rose-800 text-rose-400'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-600'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* 988 Crisis Lifeline Shortcut */}
          <a
            href="tel:988"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-300 font-medium transition"
          >
            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
            <span>988 Line</span>
          </a>

          {/* PERMANENT HIGH-VISIBILITY PANIC DE-ESCALATION WHEEL BUTTON */}
          <button
            id="btn-panic-emergency"
            onClick={onOpenPanicModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-900/40 border border-rose-400/30 transform hover:scale-[1.03] active:scale-[0.98] transition-all"
          >
            <ShieldAlert className="w-4 h-4 animate-bounce" />
            <span>Panic / SOS</span>
          </button>
        </div>
      </div>
    </header>
  );
};
