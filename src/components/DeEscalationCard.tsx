/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Square,
  Sparkles,
  Wind,
  Compass,
  CheckCircle2,
  Music,
  Quote,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { DeEscalationResponse } from '../types';
import { audioService } from '../services/audio';

interface DeEscalationCardProps {
  response: DeEscalationResponse | null;
  onOpenBreathing: () => void;
  onOpenGroundingGame: () => void;
}

export const DeEscalationCard: React.FC<DeEscalationCardProps> = ({
  response,
  onOpenBreathing,
  onOpenGroundingGame,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.9);

  useEffect(() => {
    if (response?.text) {
      setIsPlaying(true);
      audioService.speakText(
        response.text,
        () => setIsPlaying(false),
        () => setIsPlaying(false)
      );
    }
  }, [response]);

  if (!response) {
    return (
      <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800/80 text-center text-slate-400 space-y-3">
        <Sparkles className="w-8 h-8 mx-auto text-slate-600 animate-pulse" />
        <p className="text-sm font-medium">
          Select an emotion or craving tile above for instant, zero-typing GenAI de-escalation support.
        </p>
      </div>
    );
  }

  const handleTogglePlay = () => {
    if (isPlaying) {
      audioService.stopSpeech();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      audioService.speakText(
        response.text,
        () => setIsPlaying(false),
        () => setIsPlaying(false)
      );
    }
  };

  const handleReplay = () => {
    setIsPlaying(true);
    audioService.speakText(
      response.text,
      () => setIsPlaying(false),
      () => setIsPlaying(false)
    );
  };

  const handleSpeedChange = (rate: number) => {
    setSpeechRate(rate);
    audioService.setRate(rate);
    if (isPlaying) {
      handleReplay();
    }
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-900/60 rounded-3xl p-6 shadow-2xl space-y-5 animate-fadeIn">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header: Title & Technique */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-900/40 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
              {response.techniqueName}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {new Date(response.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            {response.title}
          </h2>
        </div>

        {/* Audio Playback Controls Bar */}
        <div className="flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-2xl border border-indigo-900/50 shadow-inner">
          <button
            id="btn-toggle-play-voice"
            onClick={handleTogglePlay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-md"
          >
            {isPlaying ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Pause Voice</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Speak Voice</span>
              </>
            )}
          </button>

          <button
            id="btn-replay-voice"
            onClick={handleReplay}
            title="Replay Spoken Text"
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            id="btn-play-tone-card"
            onClick={() => audioService.playGroundingTone()}
            title="Play 432Hz Sound Bowl Tone"
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 transition"
          >
            <Music className="w-4 h-4" />
          </button>

          {/* Speed Selector */}
          <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 px-2">
            {[0.8, 0.9, 1.0].map((rate) => (
              <button
                key={rate}
                onClick={() => handleSpeedChange(rate)}
                className={`px-1.5 py-0.5 rounded font-medium ${
                  speechRate === rate ? 'bg-indigo-600 text-white' : 'hover:text-white'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Spoken Text Script */}
      <div className="relative p-5 rounded-2xl bg-slate-950/70 border border-indigo-900/40 space-y-3">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold">
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>Live GenAI Soothing De-escalation Script (Spoken Aloud)</span>
        </div>
        <p className="text-sm md:text-base text-slate-100 font-serif leading-relaxed italic">
          "{response.text}"
        </p>
      </div>

      {/* Affirmation & Actionable Step Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Affirmation Box */}
        <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/40 flex items-start gap-3">
          <Quote className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
              Calming Affirmation
            </h4>
            <p className="text-xs text-slate-200 mt-1 font-medium">
              {response.affirmation}
            </p>
          </div>
        </div>

        {/* 10-Second Actionable Physical Step */}
        <div className="p-4 rounded-2xl bg-teal-950/40 border border-teal-800/40 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-teal-300 uppercase tracking-wider">
              10-Second Zero-Friction Step
            </h4>
            <p className="text-xs text-slate-200 mt-1 font-medium">
              {response.actionableStep}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons to deep-dive exercises */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            id="btn-start-breathing"
            onClick={onOpenBreathing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-semibold text-xs shadow-md transition"
          >
            <Wind className="w-4 h-4" />
            <span>Somatic Breathing Sync</span>
          </button>

          <button
            id="btn-start-grounding"
            onClick={onOpenGroundingGame}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition"
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>5-4-3-2-1 Sensory Game</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-400 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Grounding session logged safely</span>
        </div>
      </div>
    </div>
  );
};
