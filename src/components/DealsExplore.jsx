import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import OfferCard from './OfferCard';

export default function DealsExplore({
  offers,
  analytics,
  currentStudent,
  onRedeemOffer,
  initialSearch = '',
  onClearInitialSearch,
}) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedArea, setSelectedArea] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [eligibleOnly, setEligibleOnly] = useState(true);

  useEffect(() => {
    if (initialSearch) {
      setSearchQuery(initialSearch);
      setEligibleOnly(false);
    }
  }, [initialSearch]);

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'restaurant', label: 'Dining' },
    { id: 'cafe', label: 'Cafe & Chai' },
    { id: 'salon', label: 'Grooming' },
    { id: 'retail', label: 'Retail' },
    { id: 'fitness', label: 'Fitness' },
  ];

  const areas = [
    { id: 'all', label: 'All Haripur Zones' },
    { id: 'khanpur', label: 'Khanpur Dam' },
    { id: 'mang', label: 'Mang / PAF-IAST' },
    { id: 'gt road', label: 'Main GT Road' },
    { id: 'circular', label: 'Circular Road' },
    { id: 'khalabat', label: 'Khalabat (KTS)' },
  ];

  const dealTypes = [
    { id: 'all', label: 'Any Deal' },
    { id: 'bogo', label: '1+1 BOGO' },
    { id: 'percent_off', label: '% Off' },
    { id: 'free_item', label: 'Free Item' },
  ];

  const tierHierarchy = { classic: 1, gold: 2, platinum: 3 };
  const studentLevel = tierHierarchy[currentStudent?.membership_tier] || 1;

  const filteredOffers = useMemo(() => {
    return offers.filter((o) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          o.title?.toLowerCase().includes(q) ||
          o.merchant_name?.toLowerCase().includes(q) ||
          o.area?.toLowerCase().includes(q) ||
          o.category?.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (selectedCategory !== 'all' && o.category !== selectedCategory) return false;
      if (selectedArea !== 'all' && !o.area?.toLowerCase().includes(selectedArea.toLowerCase())) return false;
      if (selectedType !== 'all' && o.type !== selectedType) return false;
      if (eligibleOnly && tierHierarchy[o.membership_tier] > studentLevel) return false;
      return true;
    });
  }, [offers, searchQuery, selectedCategory, selectedArea, selectedType, eligibleOnly, studentLevel]);

  const featuredPicks = useMemo(() => {
    const bogos = offers.filter((o) => o.type === 'bogo');
    return (bogos.length >= 3 ? bogos : offers).slice(0, 3);
  }, [offers]);

  const hasActiveFilters =
    searchQuery || selectedCategory !== 'all' || selectedArea !== 'all' || selectedType !== 'all' || !eligibleOnly;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedArea('all');
    setSelectedType('all');
    setEligibleOnly(true);
    if (onClearInitialSearch) onClearInitialSearch();
  };

  const summary = analytics?.summary || {};
  const todayLabel = new Date().toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="space-y-10">
      {/* Editorial Cover Masthead + Printed Receipt Slip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2 pb-8 border-b border-ink/20">
        {/* Left: Editorial headline + search */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.18em] text-stone">
            <span className="text-terracotta font-semibold">Issue 04</span>
            <span className="text-rule">/</span>
            <span>PAF-IAST · Mang · Khanpur Dam</span>
            <span className="text-rule">/</span>
            <span>{todayLabel}</span>
          </div>

          <h1 className="font-serif font-semibold text-4xl sm:text-6xl leading-[1.03] tracking-[-0.02em] text-ink">
            Eat well in Haripur.
            <br />
            <span className="italic font-medium text-terracotta">Pay student prices.</span>
          </h1>

          {/* Single-row crisp search bar */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch border-2 border-ink bg-cream shadow-press max-w-2xl">
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-stone ml-4 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search Cheezious, chai, salon, Khanpur Dam..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-3.5 bg-transparent text-sm text-ink placeholder:text-stone/70 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    if (onClearInitialSearch) onClearInitialSearch();
                  }}
                  className="mr-3 text-stone hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="border-t sm:border-t-0 sm:border-l border-ink flex items-center">
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full sm:w-auto px-4 py-3.5 bg-paper-deep/60 text-xs font-mono font-semibold uppercase tracking-wide text-ink focus:outline-none cursor-pointer"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id} className="bg-cream text-ink">
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick highlights strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
              Quick picks:
            </span>
            {featuredPicks.map((p) => (
              <button
                key={p.id}
                onClick={() => onRedeemOffer(p)}
                className="inline-flex items-center gap-1 font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-terracotta hover:text-terracotta transition-colors"
              >
                <span>{p.merchant_name}</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Printed Thermal Receipt Summary */}
        <aside className="lg:col-span-4 lg:flex lg:justify-end">
          <div className="w-full max-w-xs bg-cream border border-ink/80 p-5 shadow-slip lg:rotate-[1.5deg] receipt-edge font-mono text-xs text-ink">
            <div className="text-center pb-3 border-b border-dashed border-ink/30">
              <p className="text-[10px] tracking-[0.22em] uppercase text-stone">
                *** Campus Coupon Slip ***
              </p>
              <p className="font-serif italic text-lg font-bold text-ink mt-0.5 tracking-normal">
                budget buddy.
              </p>
            </div>

            <dl className="py-3 space-y-2 text-[11px] tabular-nums">
              <div className="flex justify-between">
                <dt className="text-stone">ACTIVE COUPONS</dt>
                <dd className="font-semibold">{offers.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone">PARTNER SPOTS</dt>
                <dd className="font-semibold">{summary.total_merchants || 20}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone">CLAIMS (90 DAYS)</dt>
                <dd className="font-semibold">{summary.total_redemptions || 0}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone">AVG. DISCOUNT</dt>
                <dd className="font-semibold text-terracotta">
                  {summary.avg_savings_percentage || 0}% OFF
                </dd>
              </div>
            </dl>

            <div className="pt-3 border-t border-dashed border-ink/30 flex items-baseline justify-between">
              <span className="text-[10px] uppercase tracking-wider text-stone">Batch Saved</span>
              <span className="font-bold text-base text-pine tabular-nums">
                ₨{(summary.total_saved_pkr || 0).toLocaleString()}
              </span>
            </div>

            <div className="mt-3 pt-2 border-t border-ink/15 text-center text-[9px] uppercase tracking-[0.22em] text-stone">
              Member: {currentStudent?.name || 'Khalil'} · {currentStudent?.membership_tier || 'platinum'}
            </div>
          </div>
        </aside>
      </section>

      {/* Filter Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-rule pb-3">
          {/* Category text tabs */}
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`relative pb-1.5 text-sm whitespace-nowrap transition-colors ${
                    active ? 'font-bold text-ink' : 'text-stone hover:text-ink'
                  }`}
                >
                  {cat.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-ink" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Count */}
          <span className="font-mono text-[11px] uppercase tracking-wider text-stone flex-shrink-0 tabular-nums">
            {filteredOffers.length} of {offers.length} stubs
          </span>
        </div>

        {/* Deal Type & Tier row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {dealTypes.map((dt) => {
              const active = selectedType === dt.id;
              return (
                <button
                  key={dt.id}
                  onClick={() => setSelectedType(dt.id)}
                  className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider border transition-all ${
                    active
                      ? 'bg-ink text-cream border-ink'
                      : 'bg-cream text-ink-soft border-rule hover:border-ink'
                  }`}
                >
                  {dt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={eligibleOnly}
                onChange={(e) => setEligibleOnly(e.target.checked)}
                className="w-3.5 h-3.5 accent-pine"
              />
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                My tier ({currentStudent?.membership_tier})
              </span>
            </label>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="font-mono text-[11px] uppercase tracking-wider text-terracotta underline underline-offset-4 hover:text-terracotta-dark"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Coupon Grid */}
      {filteredOffers.length > 0 ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              currentStudent={currentStudent}
              onRedeem={onRedeemOffer}
            />
          ))}
        </section>
      ) : (
        <section className="border-2 border-dashed border-rule bg-cream/60 p-14 text-center space-y-3">
          <p className="font-serif italic text-2xl text-ink">No matching stubs found.</p>
          <p className="text-sm text-stone">
            Try clearing a zone or switching deal type to see all Haripur coupons.
          </p>
          <button
            onClick={resetFilters}
            className="mt-2 px-5 py-2.5 bg-ink text-cream font-mono text-xs uppercase tracking-wider border border-ink hover:bg-terracotta hover:border-terracotta transition-colors"
          >
            Reset Filters
          </button>
        </section>
      )}
    </div>
  );
}
