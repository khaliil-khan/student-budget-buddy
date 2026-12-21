import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, CreditCard, ShieldCheck } from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  students,
  currentStudent,
  setCurrentStudent,
  totalSavedPKR,
  onOpenDigitalPass,
}) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { id: 'deals', label: 'Coupons', num: '01' },
    { id: 'buddy', label: 'Concierge', num: '02' },
    { id: 'budget', label: 'Ledger', num: '03' },
    { id: 'merchants', label: 'Directory', num: '04' },
  ];

  const tierLabel = {
    platinum: 'PLAT',
    gold: 'GOLD',
    classic: 'CLSC',
  };

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b border-ink/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main bar */}
        <div className="flex items-center justify-between h-16">
          {/* Wordmark */}
          <button
            onClick={() => setActiveTab('deals')}
            className="flex items-baseline gap-2.5 text-left group"
          >
            <span className="font-serif italic font-bold text-2xl sm:text-[26px] tracking-tight text-ink leading-none">
              budget buddy<span className="text-terracotta not-italic">.</span>
            </span>
            <span className="hidden xl:inline-block font-mono text-[10px] tracking-[0.18em] uppercase text-stone border-l border-rule pl-2.5">
              Haripur · PAF-IAST
            </span>
          </button>

          {/* Primary Navigation (Desktop) */}
          <nav className="hidden md:flex items-center h-full gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative h-full px-4 flex items-center gap-1.5 text-sm font-medium transition-colors ${
                    active ? 'text-ink' : 'text-stone hover:text-ink'
                  }`}
                >
                  <span className="font-mono text-[10px] text-terracotta/80">
                    {item.num}
                  </span>
                  <span className={active ? 'font-bold' : ''}>{item.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2.5px] bg-terracotta" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right side: Saved counter + Student switch */}
          <div className="flex items-center gap-3">
            {totalSavedPKR > 0 && (
              <button
                onClick={() => setActiveTab('budget')}
                className="hidden sm:flex items-center gap-1.5 font-mono text-xs text-pine border border-pine/25 bg-cream px-2.5 py-1.5 hover:border-pine transition-colors"
              >
                <span className="text-[10px] uppercase tracking-wider text-stone">Saved</span>
                <span className="font-semibold tabular-nums">
                  ₨{totalSavedPKR.toLocaleString()}
                </span>
              </button>
            )}

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMenu((v) => !v)}
                className="flex items-center gap-2 bg-cream border border-ink px-2.5 sm:px-3 py-1.5 text-left shadow-press-sm hover:bg-paper-deep transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
              >
                <span className="w-6 h-6 bg-pine text-cream font-serif italic font-bold text-sm flex items-center justify-center">
                  {currentStudent?.name?.charAt(0) || 'K'}
                </span>
                <span className="hidden sm:flex flex-col leading-tight">
                  <span className="text-xs font-bold text-ink flex items-center gap-1">
                    {currentStudent?.name || 'Khalil'}
                    <ShieldCheck className="w-3 h-3 text-pine" />
                  </span>
                  <span className="font-mono text-[10px] text-stone uppercase tracking-wide">
                    {tierLabel[currentStudent?.membership_tier] || 'CLSC'} · {currentStudent?.department?.split(' ')[0] || 'Cyber'}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-stone" />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2.5 w-72 bg-cream border border-ink shadow-press z-50 animate-fade-up">
                  {/* Open ID Pass */}
                  <div className="p-3 bg-pine text-cream flex items-center justify-between border-b border-ink">
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ochre-soft">
                        PAF-IAST Member
                      </p>
                      <p className="font-serif italic text-base leading-tight truncate">
                        {currentStudent?.name}
                      </p>
                    </div>
                    {onOpenDigitalPass && (
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          onOpenDigitalPass();
                        }}
                        className="flex items-center gap-1 bg-cream text-ink font-mono text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1.5 border border-ink hover:bg-ochre-soft transition-colors"
                      >
                        <CreditCard className="w-3 h-3" />
                        ID Card
                      </button>
                    )}
                  </div>

                  <div className="p-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone px-2 py-1.5">
                      Switch Batchmate
                    </p>
                    <div className="max-h-60 overflow-y-auto divide-y divide-rule/60">
                      {students.map((s) => {
                        const selected = s.id === currentStudent?.id;
                        return (
                          <button
                            key={s.id}
                            onClick={() => {
                              setCurrentStudent(s);
                              setShowMenu(false);
                            }}
                            className={`w-full flex items-center justify-between px-2 py-2 text-left transition-colors ${
                              selected ? 'bg-paper-deep/80' : 'hover:bg-paper'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="text-xs font-bold text-ink flex items-center gap-1.5">
                                <span>{s.name}</span>
                                <span className="font-mono text-[10px] font-normal text-stone">
                                  {s.department?.split(' ')[0]}
                                </span>
                              </div>
                              <div className="text-[11px] text-stone truncate">
                                {s.area}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <span className="font-mono text-[9px] uppercase tracking-wider border border-rule px-1.5 py-0.5 text-ink-soft">
                                {tierLabel[s.membership_tier] || s.membership_tier}
                              </span>
                              {selected && <Check className="w-3.5 h-3.5 text-terracotta" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile navigation strip */}
        <nav className="flex md:hidden items-center justify-between border-t border-rule/80 -mx-4 px-2">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex-1 py-2.5 text-center font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  active ? 'text-ink font-bold' : 'text-stone'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-terracotta" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
