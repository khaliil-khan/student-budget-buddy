import React, { useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';

export default function MerchantsDirectory({ merchants, onSelectMerchant }) {
  const [selectedArea, setSelectedArea] = useState('all');
  const [selectedCat, setSelectedCat] = useState('all');

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'restaurant', label: 'Dining' },
    { id: 'cafe', label: 'Cafe & Chai' },
    { id: 'salon', label: 'Grooming' },
    { id: 'retail', label: 'Retail' },
    { id: 'fitness', label: 'Fitness' },
  ];

  const zones = [
    { id: 'all', label: 'All Zones' },
    { id: 'khanpur', label: 'Khanpur Dam' },
    { id: 'mang', label: 'Mang / PAF-IAST' },
    { id: 'gt road', label: 'Main GT Road' },
    { id: 'circular', label: 'Circular Rd' },
    { id: 'khalabat', label: 'KTS' },
  ];

  const filtered = merchants.filter((m) => {
    if (selectedArea !== 'all' && !m.area?.toLowerCase().includes(selectedArea.toLowerCase())) return false;
    if (selectedCat !== 'all' && m.category?.toLowerCase() !== selectedCat.toLowerCase()) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-ink/20 pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
            04 · Haripur Index
          </p>
          <h2 className="font-serif font-semibold text-3xl sm:text-4xl text-ink mt-1">
            Partner <span className="italic">directory</span>.
          </h2>
          <p className="font-mono text-[11px] text-stone uppercase tracking-wider mt-1">
            {merchants.length} verified spots around Haripur & Khanpur Dam
          </p>
        </div>

        {/* Category underline tabs */}
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
          {categories.map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`relative pb-1 text-xs sm:text-sm whitespace-nowrap transition-colors ${
                  active ? 'font-bold text-ink' : 'text-stone hover:text-ink'
                }`}
              >
                {cat.label}
                {active && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-terracotta" />}
              </button>
            );
          })}
        </div>
      </header>

      {/* Zone chips */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {zones.map((z) => {
            const active = selectedArea === z.id;
            return (
              <button
                key={z.id}
                onClick={() => setSelectedArea(z.id)}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider border transition-colors ${
                  active
                    ? 'bg-ink text-cream border-ink'
                    : 'bg-cream text-ink-soft border-rule hover:border-ink'
                }`}
              >
                {z.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] uppercase tracking-wider text-stone tabular-nums">
          {filtered.length} listed
        </span>
      </div>

      {/* Editorial Numbered Index List */}
      <section className="bg-cream border border-ink/80 divide-y divide-rule">
        {filtered.length === 0 ? (
          <div className="p-12 text-center font-serif italic text-xl text-stone">
            No spots in this zone for that category.
          </div>
        ) : (
          filtered.map((m, idx) => (
            <button
              key={m.id}
              onClick={() => onSelectMerchant(m)}
              className="w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-paper-deep/60 transition-colors group"
            >
              <div className="flex items-baseline gap-4 min-w-0">
                <span className="font-mono text-xs text-stone tabular-nums w-6 flex-shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h3 className="font-serif font-semibold text-xl text-ink group-hover:text-terracotta transition-colors">
                      {m.name}
                    </h3>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone">
                      {m.category}
                    </span>
                  </div>
                  <p className="text-xs text-stone flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{m.area}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5 pl-10 sm:pl-0 flex-shrink-0">
                <span className="font-mono text-xs font-semibold text-pine tabular-nums">
                  {m.offers_count ?? 0} {m.offers_count === 1 ? 'stub' : 'stubs'}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-ink border-b border-ink/40 group-hover:border-terracotta group-hover:text-terracotta transition-colors">
                  View
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))
        )}
      </section>
    </div>
  );
}
