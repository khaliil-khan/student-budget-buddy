import React from 'react';
import { X, QrCode, ShieldCheck } from 'lucide-react';

export default function DigitalPassModal({ currentStudent, students, onSelectStudent, onClose }) {
  if (!currentStudent) return null;

  const tierStyle = {
    platinum: { bg: 'bg-pine', text: 'text-cream', accent: 'text-ochre-soft', border: 'border-ochre-soft/40' },
    gold: { bg: 'bg-[#3D2E18]', text: 'text-cream', accent: 'text-ochre-soft', border: 'border-ochre/60' },
    classic: { bg: 'bg-ink', text: 'text-cream', accent: 'text-paper-deep', border: 'border-paper-deep/30' },
  };

  const t = tierStyle[currentStudent.membership_tier] || tierStyle.classic;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="bg-paper border-2 border-ink max-w-md w-full shadow-press animate-fade-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-ink bg-cream">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone">
            Student Identity Card · 2026
          </span>
          <button
            onClick={onClose}
            className="text-ink hover:text-terracotta transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {/* Printed cardstock ID */}
          <div className={`${t.bg} ${t.text} p-5 border border-ink relative`}>
            {/* Lanyard punch hole */}
            <div className="w-12 h-2.5 rounded-full bg-paper border border-ink/40 mx-auto mb-4" />

            <div className="flex items-start justify-between border-b border-cream/20 pb-3 mb-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-cream/70">
                  Pak-Austria Fachhochschule
                </p>
                <h3 className="font-serif italic font-bold text-xl leading-tight mt-0.5">
                  PAF-IAST Haripur
                </h3>
              </div>
              <span className={`font-mono text-[10px] uppercase tracking-[0.18em] px-2 py-0.5 border ${t.border} ${t.accent}`}>
                {currentStudent.membership_tier}
              </span>
            </div>

            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-20 bg-cream text-ink border border-ink flex flex-col items-center justify-center flex-shrink-0">
                <span className="font-serif italic font-bold text-3xl leading-none">
                  {currentStudent.name.charAt(0)}
                </span>
                <span className="font-mono text-[8px] tracking-widest uppercase text-stone mt-1">
                  Photo
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-serif font-bold text-2xl leading-none truncate">
                    {currentStudent.name}
                  </h4>
                  <ShieldCheck className="w-4 h-4 text-ochre-soft flex-shrink-0" />
                </div>
                <p className="text-xs text-cream/85 mt-1.5">
                  {currentStudent.department || 'Undergraduate Student'}
                </p>
                <p className="font-mono text-[10px] text-cream/65 mt-1 truncate">
                  {currentStudent.area}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-dashed border-cream/25">
              <div className="flex items-center gap-2.5">
                <div className="bg-cream p-1 text-ink">
                  <QrCode className="w-9 h-9" />
                </div>
                <div className="font-mono text-[10px] leading-snug">
                  <div className="text-cream/60 uppercase tracking-wider">Pass No.</div>
                  <div className="font-semibold tracking-wider">
                    PAST-{currentStudent.id?.toUpperCase()}
                  </div>
                </div>
              </div>
              <div className="text-right font-mono text-[10px] leading-snug">
                <div className="text-cream/60 uppercase tracking-wider">Valid</div>
                <div className={`${t.accent} font-semibold`}>Session '26</div>
              </div>
            </div>
          </div>

          {/* Quick switch */}
          <div className="mt-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone mb-2">
              Batchmates
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {students.map((s) => {
                const active = s.id === currentStudent.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => onSelectStudent(s)}
                    className={`px-2.5 py-2 text-left border text-xs transition-all ${
                      active
                        ? 'bg-ink text-cream border-ink font-bold'
                        : 'bg-cream text-ink border-rule hover:border-ink'
                    }`}
                  >
                    <div className="truncate">{s.name}</div>
                    <div className={`font-mono text-[9px] uppercase ${active ? 'text-ochre-soft' : 'text-stone'}`}>
                      {s.membership_tier}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
