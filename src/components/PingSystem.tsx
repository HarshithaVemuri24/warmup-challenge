/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  Shield,
  MessageSquare,
  AlertTriangle,
  Heart,
  Copy,
  Check,
  Sparkles,
  Loader2,
  Clock,
  Send,
  UserCheck,
  User,
  Info,
  HeartHandshake,
} from 'lucide-react';
import { PingStatus, PingStatusType, CaregiverSuggestion } from '../types';
import { getCaregiverSuggestion } from '../services/gemini';
import { audioService } from '../services/audio';

interface PingSystemProps {
  viewMode: 'patient' | 'caregiver';
  pingList: PingStatus[];
  onAddPing: (type: PingStatusType, note?: string) => void;
  onAcknowledgePing: (pingId: string) => void;
}

const PING_OPTIONS: { type: PingStatusType; label: string; icon: any; color: string; bgClass: string }[] = [
  {
    type: 'ok',
    label: "I'm OK",
    icon: CheckCircle2,
    color: 'text-emerald-400 border-emerald-700',
    bgClass: 'bg-emerald-950/40 hover:bg-emerald-900/50',
  },
  {
    type: 'safe_resting',
    label: 'Safe & Resting',
    icon: Heart,
    color: 'text-teal-400 border-teal-700',
    bgClass: 'bg-teal-950/40 hover:bg-teal-900/50',
  },
  {
    type: 'need_space',
    label: 'Need Space',
    icon: Shield,
    color: 'text-blue-400 border-blue-700',
    bgClass: 'bg-blue-950/40 hover:bg-blue-900/50',
  },
  {
    type: 'need_checkin',
    label: 'Need a Check-In',
    icon: MessageSquare,
    color: 'text-amber-400 border-amber-700',
    bgClass: 'bg-amber-950/40 hover:bg-amber-900/50',
  },
  {
    type: 'experiencing_urge',
    label: 'Experiencing Urge',
    icon: AlertTriangle,
    color: 'text-orange-400 border-orange-700',
    bgClass: 'bg-orange-950/40 hover:bg-orange-900/50',
  },
];

export const PingSystem: React.FC<PingSystemProps> = ({
  viewMode,
  pingList,
  onAddPing,
  onAcknowledgePing,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loadingSuggestion, setLoadingSuggestion] = useState<boolean>(false);
  const [activeSuggestion, setActiveSuggestion] = useState<CaregiverSuggestion | null>(null);
  const [selectedPingForGenAI, setSelectedPingForGenAI] = useState<PingStatus | null>(null);

  const latestPing = pingList[0] || {
    id: 'init',
    type: 'ok',
    label: "I'm OK",
    icon: 'CheckCircle2',
    color: 'text-emerald-400',
    bgClass: 'bg-emerald-950',
    timestamp: new Date().toISOString(),
  };

  const handle1TapPing = (type: PingStatusType) => {
    audioService.playGroundingTone();
    onAddPing(type);
  };

  const handleGenerateCaregiverGuide = async (ping: PingStatus) => {
    setSelectedPingForGenAI(ping);
    setLoadingSuggestion(true);

    const suggestion = await getCaregiverSuggestion(ping.type);
    setActiveSuggestion(suggestion);
    setLoadingSuggestion(false);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-indigo-950 text-indigo-400 border border-indigo-800">
              <HeartHandshake className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-white">
              Asynchronous Privacy-First Check-In Ping System
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {viewMode === 'patient'
              ? 'Dispatch zero-typing status pings to your caregiver in 1 tap.'
              : 'View live patient pings & generate non-confrontational GenAI caregiver responses.'}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-2xl border border-slate-800 text-xs text-slate-300">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>
            Latest: <strong className="text-white">{latestPing.label}</strong> (
            {new Date(latestPing.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
          </span>
        </div>
      </div>

      {/* PATIENT VIEW: 1-TAP PING BUTTONS */}
      {viewMode === 'patient' && (
        <div className="space-y-4">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Select 1-Tap Status Ping to Dispatch:
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {PING_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.type}
                  id={`btn-ping-${opt.type}`}
                  onClick={() => handle1TapPing(opt.type)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-200 transform hover:scale-[1.03] active:scale-[0.97] ${opt.bgClass} ${opt.color}`}
                >
                  <Icon className="w-6 h-6 mb-2" />
                  <span className="text-xs font-bold text-white text-center">{opt.label}</span>
                  <span className="text-[10px] text-slate-400 mt-1 font-mono">1-Tap Send</span>
                </button>
              );
            })}
          </div>

          {/* Status Timeline for Patient */}
          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Recent Dispatched Pings
            </span>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {pingList.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span className="font-bold text-slate-200">{p.label}</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                    {p.acknowledgedByCaregiver && (
                      <span className="flex items-center gap-1 text-emerald-400 font-semibold bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800">
                        <UserCheck className="w-3 h-3" /> Seen by Caregiver
                      </span>
                    )}
                    <span>{new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CAREGIVER VIEW: LIVE STATUS & GENAI RESPONSE SUGGESTIONS */}
      {viewMode === 'caregiver' && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-800/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Live Patient Status State
                </span>
              </div>
              <span className="text-[10px] bg-indigo-900 text-indigo-200 px-2.5 py-0.5 rounded-full font-mono">
                Real-Time Stream
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-900/60 text-indigo-300">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-base font-bold text-white">{latestPing.label}</div>
                  <div className="text-xs text-slate-400">
                    Dispatched at{' '}
                    {new Date(latestPing.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-genai-caregiver-coach"
                  onClick={() => handleGenerateCaregiverGuide(latestPing)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs shadow-md transition"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                  <span>Generate Empathetic Response</span>
                </button>

                {!latestPing.acknowledgedByCaregiver && (
                  <button
                    onClick={() => onAcknowledgePing(latestPing.id)}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold border border-slate-700"
                  >
                    Mark Acknowledged
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* GenAI Caregiver Suggestion Panel */}
          {loadingSuggestion && (
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
              <Loader2 className="w-6 h-6 text-indigo-400 animate-spin mx-auto" />
              <p className="text-xs text-slate-400">
                Gemini AI generating non-confrontational, empathetic caregiver message guide...
              </p>
            </div>
          )}

          {activeSuggestion && !loadingSuggestion && (
            <div className="p-5 rounded-2xl bg-slate-950 border border-purple-900/60 space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-purple-900/40 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                    GenAI Non-Confrontational Response Coach
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  Tailored for "{activeSuggestion.patientStatus}"
                </span>
              </div>

              {/* Empathetic Suggested Message to send */}
              <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-800/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-300 uppercase">
                    Suggested Message (1-Tap Copy & Text)
                  </span>
                  <button
                    id="btn-copy-caregiver-msg"
                    onClick={() => handleCopyText(activeSuggestion.empatheticResponse, 'emp-msg')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-900 hover:bg-purple-800 text-white text-xs font-semibold transition"
                  >
                    {copiedId === 'emp-msg' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm text-slate-100 font-serif italic">
                  "{activeSuggestion.empatheticResponse}"
                </p>
              </div>

              {/* Mindset & Recommended Action */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                    Recommended Caregiver Mindset
                  </span>
                  <p className="text-xs text-slate-300">{activeSuggestion.keyMindset}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                    What NOT To Say (Avoid Traps)
                  </span>
                  <p className="text-xs text-slate-300">{activeSuggestion.whatNotToSay}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
