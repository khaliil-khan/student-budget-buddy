import React from 'react';
import { MapPin, Lock, ArrowUpRight, Utensils, Coffee, Scissors, ShoppingBag, Dumbbell } from 'lucide-react';

export default function OfferCard({ offer, currentStudent, onRedeem }) {
  const categoryMeta = {
    restaurant: { label: 'Dining', Icon: Utensils },
    cafe: { label: 'Cafe & Chai', Icon: Coffee },
    salon: { label: 'Grooming', Icon: Scissors },
    retail: { label: 'Retail', Icon: ShoppingBag },
    fitness: { label: 'Fitness', Icon: Dumbbell },
  };

  const tierHierarchy = { classic: 1, gold: 2, platinum: 3 };
  const studentLevel = tierHierarchy[currentStudent?.membership_tier] || 1;
  const offerLevel = tierHierarchy[offer.membership_tier] || 1;
  const isEligible = studentLevel >= offerLevel;

  const cat = categoryMeta[offer.category] || { label: offer.category, Icon: Utensils };
  const CatIcon = cat.Icon;

  // Big typographic stamp figure
  let bigValue = `${offer.value}%`;
  let bigUnit = 'OFF';
  let stampClass = 'bg-pine text-cream';

  if (offer.type === 'bogo') {
    bigValue = '1+1';
    bigUnit = 'BOGO';
    stampClass = 'bg-terracotta text-cream';
  } else if (offer.type === 'free_item') {
    bigValue = 'FREE';
    bigUnit = 'ITEM';
    stampClass = 'bg-ochre text-ink';
  }

  const validLabel =
    offer.valid_days?.length === 7
      ? 'Daily'
      : offer.valid_days?.length === 5
      ? 'Mon–Fri'
      : offer.valid_days?.length === 4
      ? 'Mon–Thu'
      : 'Fri–Sun';

  return (
    <article
      className={`group bg-cream border border-ink/80 flex flex-col justify-between transition-all duration-200 ${
        isEligible
          ? 'hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-press'
          : 'opacity-80 bg-paper-deep/60'
      }`}
    >
      {/* Top stub body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        {/* Top row: Stamp + Category + Tier */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className={`px-2.5 py-1.5 leading-none inline-flex flex-col items-center justify-center min-w-[58px] ${stampClass}`}>
            <span className="font-serif font-bold text-xl tracking-tight tabular-nums">
              {bigValue}
            </span>
            <span className="font-mono text-[9px] tracking-[0.2em] uppercase mt-0.5 opacity-90">
              {bigUnit}
            </span>
          </div>

          <div className="flex flex-col items-end gap-1.5 text-right">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-stone">
              <CatIcon className="w-3 h-3" />
              {cat.label}
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] px-1.5 py-0.5 border border-rule text-ink-soft">
              {offer.membership_tier}
            </span>
          </div>
        </div>

        {/* Merchant + Headline */}
        <div className="mt-auto">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-terracotta truncate">
              {offer.merchant_name}
            </h4>
            <span className="font-mono text-[10px] text-stone/80 flex-shrink-0">
              #{String(offer.id || '').replace('off_', '')}
            </span>
          </div>

          <h3 className="font-serif font-semibold text-[19px] leading-[1.22] text-ink group-hover:text-pine transition-colors">
            {offer.title}
          </h3>

          <p className="mt-2 flex items-center gap-1 text-xs text-stone">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{offer.area}</span>
          </p>
        </div>
      </div>

      {/* Perforated tear-off footer */}
      <div className="coupon-perforation px-4 sm:px-5 py-3 flex items-center justify-between gap-3 bg-cream/60">
        <div className="flex items-center gap-3 font-mono text-[11px] text-ink-soft tabular-nums">
          <span>
            <span className="text-stone">Min </span>
            <strong className="text-ink">₨{offer.min_bill.toLocaleString()}</strong>
          </span>
          <span className="text-rule">|</span>
          <span className="text-stone">{validLabel}</span>
        </div>

        {isEligible ? (
          <button
            onClick={() => onRedeem(offer)}
            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink border-b-2 border-terracotta pb-0.5 hover:text-terracotta transition-colors flex-shrink-0"
          >
            Claim
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-stone flex-shrink-0">
            <Lock className="w-3 h-3" />
            Locked
          </span>
        )}
      </div>
    </article>
  );
}
