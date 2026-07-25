/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  HeartHandshake,
  ShieldCheck,
  MessageCircle,
  HelpCircle,
  Sparkles,
  BookOpen,
  Check,
  Copy,
  Info,
} from 'lucide-react';

export const CaregiverCoach: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const tips = [
    {
      id: 'tip-1',
      title: 'Radical Acceptance & Non-Judgment',
      body: 'Cravings and distress are physiological brain events, not moral failures. Avoid expressing panic, shame, or disappointment.',
      phraseToSay: 'I can see this moment is really tough. I am glad you let me know.',
    },
    {
      id: 'tip-2',
      title: 'Low-Pressure Presence',
      body: 'Offer physical presence or space without forcing conversation. Let the individual dictate the pace of communication.',
      phraseToSay: 'I am in the next room if you want company. No need to talk right now.',
    },
    {
      id: 'tip-3',
      title: 'Safety over Interrogation',
      body: 'Never ask interrogative questions like "What did you take?" or "Why are you craving?" during active de-escalation.',
      phraseToSay: 'Would cold water, an ice cube, or a quiet walk help right now?',
    },
  ];

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-teal-950 border border-teal-800 text-teal-400">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Caregiver Communication Toolkit</h2>
            <p className="text-xs text-slate-400">Evidence-based guidelines for supporting recovery</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tips.map((tip) => (
          <div
            key={tip.id}
            className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-teal-400 text-xs font-bold uppercase tracking-wider">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{tip.title}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{tip.body}</p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                <span>Phrase to say:</span>
                <button
                  onClick={() => handleCopy(tip.phraseToSay, tip.id)}
                  className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300"
                >
                  {copiedKey === tip.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === tip.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-xs text-slate-200 font-serif italic bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                "{tip.phraseToSay}"
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
