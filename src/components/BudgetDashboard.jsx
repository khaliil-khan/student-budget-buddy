import React, { useState } from 'react';

export default function BudgetDashboard({ analytics, studentProfile, recentRedemptions }) {
  const [monthlyAllowance, setMonthlyAllowance] = useState(25000);

  const summary = analytics?.summary || {
    total_saved_pkr: 0,
    total_spent_pkr: 0,
    total_redemptions: 0,
    avg_savings_per_deal_pkr: 0,
    avg_savings_percentage: 0,
  };

  const studentStats = studentProfile?.stats || {
    total_saved_pkr: 0,
    total_spent_pkr: 0,
    redemptions_count: 0,
    average_saving_pkr: 0,
  };

  // Show student's realistic slice against monthly pocket money cap
  const studentSpent =
    studentStats.total_spent_pkr > 0
      ? Math.min(monthlyAllowance, studentStats.total_spent_pkr % monthlyAllowance || monthlyAllowance)
      : 0;
  const studentSaved = studentStats.total_saved_pkr || 0;
  const remaining = Math.max(0, monthlyAllowance - studentSpent);
  const spentPct = Math.min(100, Math.round((studentSpent / monthlyAllowance) * 100));
  const chaiEquivalent = Math.round(studentSaved / 80);

  // Real category breakdown from backend API
  const categoryBreakdown = analytics?.category_breakdown || {};
  const totalCatSaved = Object.values(categoryBreakdown).reduce((a, c) => a + (c.saved || 0), 0) || 1;
  const categoryLabels = {
    restaurant: 'Dining & BBQ',
    cafe: 'Cafes & Chai',
    salon: 'Salons & Grooming',
    retail: 'Retail & Campus',
    fitness: 'Gym & Fitness',
  };
  const categoryRows = Object.entries(categoryBreakdown)
    .map(([key, val]) => ({
      key,
      label: categoryLabels[key] || key,
      saved: val.saved || 0,
      redemptions: val.redemptions || 0,
      pct: Math.round(((val.saved || 0) / totalCatSaved) * 100),
    }))
    .sort((a, b) => b.saved - a.saved);

  // Real area savings from backend API
  const areaSavings = analytics?.area_savings || {};
  const totalAreaSaved = Object.values(areaSavings).reduce((a, v) => a + (v || 0), 0) || 1;
  const areaRows = Object.entries(areaSavings)
    .map(([label, saved]) => ({
      label,
      saved: saved || 0,
      pct: Math.round(((saved || 0) / totalAreaSaved) * 100),
    }))
    .sort((a, b) => b.saved - a.saved);

  // Use the student's own recent redemptions if available, else platform recent
  const ledgerRows = (
    studentProfile?.redemptions?.length ? studentProfile.redemptions : recentRedemptions
  ).slice(0, 8);

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-ink/20 pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
            03 · Allowance Passbook
          </p>
          <h2 className="font-serif font-semibold text-3xl sm:text-4xl text-ink mt-1">
            {studentProfile?.name || 'Khalil'}’s <span className="italic">ledger</span>.
          </h2>
          <p className="font-mono text-[11px] text-stone uppercase tracking-wider mt-1">
            {studentProfile?.department || 'Cyber Security'} · PAF-IAST · {studentProfile?.membership_tier}
          </p>
        </div>

        {/* Allowance selector */}
        <div className="space-y-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone block">
            Monthly Allowance
          </span>
          <div className="flex items-center gap-1">
            {[15000, 20000, 25000, 35000, 50000].map((amt) => (
              <button
                key={amt}
                onClick={() => setMonthlyAllowance(amt)}
                className={`px-2.5 py-1.5 font-mono text-[11px] border tabular-nums transition-colors ${
                  monthlyAllowance === amt
                    ? 'bg-ink text-cream border-ink font-semibold'
                    : 'bg-cream text-ink-soft border-rule hover:border-ink'
                }`}
              >
                {amt / 1000}k
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Passbook Strip */}
      <section className="bg-cream border-2 border-ink shadow-press">
        <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-ink/20">
          <div className="p-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
              Remaining Cap
            </span>
            <p className="font-serif font-bold text-3xl text-ink tabular-nums mt-1">
              ₨{remaining.toLocaleString()}
            </p>
            <p className="font-mono text-[10px] text-stone mt-1 tabular-nums">
              of ₨{monthlyAllowance.toLocaleString()} / mo
            </p>
          </div>

          <div className="p-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
              Your Savings
            </span>
            <p className="font-serif font-bold text-3xl text-pine tabular-nums mt-1">
              ₨{studentSaved.toLocaleString()}
            </p>
            <p className="text-xs text-stone mt-1">
              ~{chaiEquivalent} Mang Gate chais
            </p>
          </div>

          <div className="p-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
              Claims Used
            </span>
            <p className="font-serif font-bold text-3xl text-ink tabular-nums mt-1">
              {studentStats.redemptions_count}
            </p>
            <p className="font-mono text-[10px] text-stone mt-1 tabular-nums">
              avg ₨{studentStats.average_saving_pkr.toLocaleString()} saved
            </p>
          </div>

          <div className="p-5 bg-pine text-cream">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ochre-soft">
              Batch Savings
            </span>
            <p className="font-serif font-bold text-3xl text-cream tabular-nums mt-1">
              ₨{summary.total_saved_pkr.toLocaleString()}
            </p>
            <p className="font-mono text-[10px] text-cream/70 mt-1 tabular-nums">
              {summary.total_redemptions} claims · {summary.avg_savings_percentage}% avg off
            </p>
          </div>
        </div>

        {/* Burn meter */}
        <div className="border-t border-ink/20 px-5 py-4 bg-paper-deep/40">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider mb-2">
            <span className="text-ink-soft">
              Allowance Used · <strong className="tabular-nums">{spentPct}%</strong>
            </span>
            <span className={spentPct > 80 ? 'text-terracotta font-semibold' : 'text-pine font-semibold'}>
              {spentPct > 80 ? 'Slow down' : 'On track'}
            </span>
          </div>
          <div className="w-full h-3 bg-paper border border-ink/40">
            <div
              className={`h-full transition-all duration-500 ${
                spentPct > 80 ? 'bg-terracotta' : 'bg-pine'
              }`}
              style={{ width: `${spentPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Breakdowns from REAL API data */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown */}
        <div className="bg-cream border border-ink/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-baseline justify-between border-b border-rule pb-2">
            <h3 className="font-serif font-semibold text-xl text-ink">By Category</h3>
            <span className="font-mono text-[10px] uppercase tracking-wider text-stone">
              Last 90 days
            </span>
          </div>

          <div className="space-y-3.5">
            {categoryRows.map((row) => (
              <div key={row.key} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-medium text-ink">
                    {row.label}{' '}
                    <span className="font-mono text-[10px] text-stone">({row.redemptions})</span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-ink tabular-nums">
                    ₨{row.saved.toLocaleString()} · {row.pct}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-paper-deep">
                  <div className="h-full bg-terracotta" style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Haripur zone breakdown */}
        <div className="bg-cream border border-ink/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-baseline justify-between border-b border-rule pb-2">
            <h3 className="font-serif font-semibold text-xl text-ink">By Haripur Zone</h3>
            <span className="font-mono text-[10px] uppercase tracking-wider text-stone">
              Total Saved
            </span>
          </div>

          <div className="space-y-3.5">
            {areaRows.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-medium text-ink">{row.label}</span>
                  <span className="font-mono text-[11px] font-semibold text-ink tabular-nums">
                    ₨{row.saved.toLocaleString()} · {row.pct}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-paper-deep">
                  <div className="h-full bg-pine" style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Thermal Ledger Table */}
      <section className="bg-cream border border-ink/80">
        <div className="px-5 py-3.5 border-b border-ink/20 flex items-baseline justify-between bg-paper-deep/50">
          <h3 className="font-serif font-semibold text-xl text-ink">Recent Entries</h3>
          <span className="font-mono text-[10px] uppercase tracking-wider text-stone">
            {studentProfile?.redemptions?.length ? `${studentProfile.name}'s claims` : 'Latest batch claims'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-rule font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                <th className="py-2.5 px-5 font-medium">Date</th>
                <th className="py-2.5 px-3 font-medium">Merchant</th>
                <th className="py-2.5 px-3 font-medium hidden sm:table-cell">Offer</th>
                <th className="py-2.5 px-3 font-medium text-right">Bill</th>
                <th className="py-2.5 px-5 font-medium text-right">Saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule/70 text-xs tabular-nums">
              {ledgerRows.map((r) => (
                <tr key={r.id} className="hover:bg-paper/70 transition-colors">
                  <td className="py-3 px-5 font-mono text-[11px] text-stone whitespace-nowrap">
                    {r.date}
                  </td>
                  <td className="py-3 px-3 font-semibold text-ink whitespace-nowrap">
                    {r.merchant_name}
                  </td>
                  <td className="py-3 px-3 text-stone hidden sm:table-cell max-w-[260px] truncate">
                    {r.offer_title}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-ink-soft whitespace-nowrap">
                    ₨{r.bill_amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-5 text-right font-mono font-semibold text-pine whitespace-nowrap">
                    −₨{r.saved_amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
