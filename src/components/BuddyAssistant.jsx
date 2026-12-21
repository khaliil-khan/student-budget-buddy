import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, CornerDownLeft } from 'lucide-react';
import OfferCard from './OfferCard';

export default function BuddyAssistant({ currentStudent, onRedeemOffer }) {
  const [inputQuery, setInputQuery] = useState('');
  const [budgetLimit, setBudgetLimit] = useState(2500);
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'desk',
      text: `Salam ${currentStudent?.name || 'Khalil'}. Tell me what you're in the mood for around Haripur, Mang Gate, or Khanpur Dam—and your spending cap—and I'll pull matching coupon stubs.`,
      deals: [],
    },
  ]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isLoading]);

  const prompts = [
    { label: 'Khanpur Dam sunset BBQ', q: 'Lakeside BBQ and dinner at Khanpur Dam under 2500 PKR', budget: 2500 },
    { label: 'Mang Gate evening chai', q: 'Evening doodh patti chai and snacks near PAF-IAST Mang Gate under 500 PKR', budget: 500 },
    { label: 'Cheezious pizza night', q: 'BOGO pizza and student deals at Cheezious Haripur under 2200 PKR', budget: 2200 },
    { label: 'Haircut near Circular Rd', q: 'Haircut and styling salon discounts in Haripur under 1000 PKR', budget: 1000 },
    { label: 'Gym pass in Haripur', q: 'Student workout gym deals in Haripur under 2500 PKR', budget: 2500 },
  ];

  const sendMessage = async (text = inputQuery, cap = budgetLimit) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text: trimmed }]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/buddy/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          student_id: currentStudent?.id,
          budget_limit: Number(cap),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'desk',
          text: (data.advice || data.recommendation_summary || 'Here are matching stubs in Haripur.').replace(/\*\*/g, ''),
          deals: data.recommendations || data.matched_offers || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'desk',
          text: "Couldn't reach the local API right now. Make sure the server is running and try again.",
          deals: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left rail: Editorial Desk Note & Quick Requests */}
      <aside className="lg:col-span-4 space-y-6">
        <div className="space-y-2 border-b border-ink/20 pb-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
            02 · Local Concierge
          </p>
          <h2 className="font-serif font-semibold text-3xl leading-tight text-ink">
            Ask the <span className="italic">desk</span>.
          </h2>
          <p className="text-sm text-stone">
            Matches PAF-IAST spots against your budget and {currentStudent?.membership_tier} pass.
          </p>
        </div>

        {/* Budget Cap Selector */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
            Spending Cap (PKR)
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {[500, 1000, 1500, 2200, 2500, 5000].map((val) => {
              const active = budgetLimit === val;
              return (
                <button
                  key={val}
                  onClick={() => setBudgetLimit(val)}
                  className={`py-2 font-mono text-xs tabular-nums border transition-all ${
                    active
                      ? 'bg-ink text-cream border-ink font-semibold'
                      : 'bg-cream text-ink-soft border-rule hover:border-ink'
                  }`}
                >
                  ₨{val.toLocaleString()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Suggested slips */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
            Common Requests
          </p>
          <div className="divide-y divide-rule border border-rule bg-cream">
            {prompts.map((p, i) => (
              <button
                key={i}
                onClick={() => {
                  setBudgetLimit(p.budget);
                  sendMessage(p.q, p.budget);
                }}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-left text-xs font-medium text-ink hover:bg-paper-deep transition-colors group"
              >
                <span>{p.label}</span>
                <span className="font-mono text-[10px] text-stone group-hover:text-terracotta flex items-center gap-1 tabular-nums">
                  ₨{p.budget}
                  <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Right column: Running Correspondence Notepad */}
      <section className="lg:col-span-8 bg-cream border-2 border-ink shadow-press flex flex-col min-h-[580px] max-h-[760px]">
        {/* Top rule header */}
        <div className="px-5 py-3 border-b border-ink bg-paper-deep/60 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink font-semibold">
            Haripur Outing Memo
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-stone tabular-nums">
            Cap: ₨{budgetLimit.toLocaleString()}
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {messages.map((m) => {
            const isUser = m.sender === 'user';
            return (
              <div key={m.id} className="space-y-3 animate-fade-up">
                <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-stone mb-1">
                    {isUser ? currentStudent?.name || 'You' : 'Concierge Desk'}
                  </span>
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] px-4 py-3 text-sm leading-relaxed border ${
                      isUser
                        ? 'bg-pine text-cream border-pine'
                        : 'bg-paper border-rule text-ink'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>

                {m.deals?.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    {m.deals.map((deal) => (
                      <OfferCard
                        key={deal.id}
                        offer={deal}
                        currentStudent={currentStudent}
                        onRedeem={onRedeemOffer}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="font-mono text-xs text-stone uppercase tracking-wider animate-pulse">
              Checking Haripur merchants...
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input bar */}
        <div className="border-t-2 border-ink bg-cream p-3 flex items-center gap-2">
          <input
            type="text"
            placeholder="Write a plan (e.g. biryani or karahi near GT Road under 2000)..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            disabled={isLoading}
            className="flex-1 px-3 py-2.5 bg-transparent text-sm text-ink placeholder:text-stone/70 focus:outline-none"
          />
          <button
            onClick={() => sendMessage()}
            disabled={isLoading || !inputQuery.trim()}
            className="px-4 py-2.5 bg-ink text-cream font-mono text-xs uppercase tracking-wider border border-ink hover:bg-terracotta hover:border-terracotta disabled:bg-rule disabled:text-stone disabled:border-rule transition-colors inline-flex items-center gap-1.5"
          >
            Send
            <CornerDownLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
