/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { EmotionCravingGrid } from './components/EmotionCravingGrid';
import { DeEscalationCard } from './components/DeEscalationCard';
import { GroundingGame } from './components/GroundingGame';
import { BreathingSync } from './components/BreathingSync';
import { PingSystem } from './components/PingSystem';
import { DistractionDeck } from './components/DistractionDeck';
import { CaregiverCoach } from './components/CaregiverCoach';
import { PanicWheelModal } from './components/PanicWheelModal';
import { DeEscalationResponse, EmotionType, PingStatus, PingStatusType } from './types';
import { ShieldCheck, Sparkles, Heart, Activity, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<'patient' | 'caregiver'>('patient');
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType | null>('craving');
  const [deEscalationResponse, setDeEscalationResponse] = useState<DeEscalationResponse | null>({
    emotionId: 'craving',
    title: 'Somatic Reset for Craving Surge',
    text: 'Take a slow, gentle breath in... hold softly... and exhale completely. Notice the physical sensation of your feet resting firmly on the floor. Cravings are like ocean waves that rise, peak, and naturally recede. You are safe in this present moment.',
    techniqueName: 'DBT TIPP & Somatic Reset',
    breathingPattern: '4-7-8',
    affirmation: 'I am grounded, safe, and capable of riding this wave.',
    actionableStep: 'Unclench your jaw, drop your shoulders, and feel the solid ground beneath you.',
    timestamp: new Date().toISOString(),
  });

  const [isPanicModalOpen, setIsPanicModalOpen] = useState(false);
  const [isGroundingGameOpen, setIsGroundingGameOpen] = useState(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);

  // Ping System State
  const [pingList, setPingList] = useState<PingStatus[]>([
    {
      id: 'ping-1',
      type: 'ok',
      label: "I'm OK",
      icon: 'CheckCircle2',
      color: 'text-emerald-400',
      bgClass: 'bg-emerald-950',
      timestamp: new Date().toISOString(),
      acknowledgedByCaregiver: true,
    },
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleAddPing = (type: PingStatusType) => {
    const labels: { [key in PingStatusType]: string } = {
      ok: "I'm OK",
      safe_resting: 'Safe & Resting',
      need_space: 'Need Space',
      need_checkin: 'Need a Check-In',
      experiencing_urge: 'Experiencing Urge',
      emergency: 'EMERGENCY SOS',
    };

    const newPing: PingStatus = {
      id: `ping-${Date.now()}`,
      type,
      label: labels[type] || 'Status Update',
      icon: 'Heart',
      color: type === 'emergency' ? 'text-rose-400' : 'text-cyan-400',
      bgClass: type === 'emergency' ? 'bg-rose-950' : 'bg-slate-900',
      timestamp: new Date().toISOString(),
      acknowledgedByCaregiver: false,
    };

    setPingList((prev) => [newPing, ...prev]);
    showToast(`Dispatched ping: "${labels[type]}" to Caregiver View`);
  };

  const handleAcknowledgePing = (pingId: string) => {
    setPingList((prev) =>
      prev.map((p) => (p.id === pingId ? { ...p, acknowledgedByCaregiver: true } : p))
    );
    showToast('Marked status ping as seen');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500 selection:text-black">
      {/* Header */}
      <Header
        activeView={activeView}
        onViewChange={setActiveView}
        onOpenPanicModal={() => setIsPanicModalOpen(true)}
        latestPingStatus={pingList[0]?.label}
      />

      {/* Floating Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 border border-cyan-500/60 text-cyan-200 text-xs font-semibold shadow-2xl animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Banner Tagline */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-cyan-950/60 via-indigo-950/40 to-slate-900 border border-cyan-900/40 shadow-inner">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-900/60 border border-cyan-700/60 text-cyan-300">
              <Sparkles className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                Aetheria Recovery Platform — Zero-Typing GenAI Intervention
              </h2>
              <p className="text-xs text-slate-400">
                Designed for high cognitive load moments when typing is too stressful.
              </p>
            </div>
          </div>

          <div className="mt-3 sm:mt-0 flex items-center gap-2">
            <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950 px-2.5 py-1 rounded-lg border border-cyan-800">
              Model: gemini-3.6-flash
            </span>
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Safe Server API
            </span>
          </div>
        </div>

        {/* PATIENT VIEW CONTENT */}
        {activeView === 'patient' && (
          <div className="space-y-6">
            {/* Feature 1: 1-Tap Visual Emotion & Craving Grid */}
            <EmotionCravingGrid
              selectedEmotion={selectedEmotion}
              setSelectedEmotion={setSelectedEmotion}
              onResponseGenerated={(resp) => {
                setDeEscalationResponse(resp);
                showToast('Generated live GenAI de-escalation response!');
              }}
            />

            {/* Live GenAI De-escalation Card */}
            <DeEscalationCard
              response={deEscalationResponse}
              onOpenBreathing={() => setIsBreathingOpen(!isBreathingOpen)}
              onOpenGroundingGame={() => setIsGroundingGameOpen(!isGroundingGameOpen)}
            />

            {/* Interactive Somatic Breathing Sync Tool (Accordion/Toggle) */}
            {isBreathingOpen && (
              <div className="animate-fadeIn">
                <BreathingSync />
              </div>
            )}

            {/* Interactive 5-4-3-2-1 Sensory Grounding Tool (Accordion/Toggle) */}
            {isGroundingGameOpen && (
              <div className="animate-fadeIn">
                <GroundingGame onClose={() => setIsGroundingGameOpen(false)} />
              </div>
            )}

            {/* Feature 3: Asynchronous 1-Tap Check-In Ping System */}
            <PingSystem
              viewMode="patient"
              pingList={pingList}
              onAddPing={handleAddPing}
              onAcknowledgePing={handleAcknowledgePing}
            />

            {/* Micro-Distraction Deck */}
            <DistractionDeck />
          </div>
        )}

        {/* CAREGIVER VIEW CONTENT */}
        {activeView === 'caregiver' && (
          <div className="space-y-6">
            {/* Feature 3 in Caregiver Mode */}
            <PingSystem
              viewMode="caregiver"
              pingList={pingList}
              onAddPing={handleAddPing}
              onAcknowledgePing={handleAcknowledgePing}
            />

            {/* Caregiver Communication Guidelines & Toolkit */}
            <CaregiverCoach />
          </div>
        )}
      </main>

      {/* Emergency Panic Wheel Modal Overlay */}
      <PanicWheelModal
        isOpen={isPanicModalOpen}
        onClose={() => setIsPanicModalOpen(false)}
        onOpenGroundingGame={() => {
          setIsPanicModalOpen(false);
          setIsGroundingGameOpen(true);
        }}
        onDispatchCaregiverPing={(type) => handleAddPing(type)}
      />

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-8 mt-12 border-t border-slate-900 text-center text-xs text-slate-500 space-y-2">
        <div className="flex items-center justify-center gap-2">
          <span className="font-bold text-slate-400">Aetheria</span> — Recovery & Prevention Platform
        </div>
        <p>
          Powered by Google GenAI (@google/genai SDK on server side). Zero typing required during high distress.
        </p>
      </footer>
    </div>
  );
}
