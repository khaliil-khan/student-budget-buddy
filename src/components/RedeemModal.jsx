import React, { useState, useEffect } from 'react';
import { X, Clock, AlertCircle, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function RedeemModal({ offer, currentStudent, onClose, onRedemptionSuccess }) {
  const [billAmount, setBillAmount] = useState(offer.min_bill);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [redeemedResult, setRedeemedResult] = useState(null);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(900);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const calculateSavings = (bill) => {
    const b = Number(bill) || 0;
    if (b < offer.min_bill) return 0;
    if (offer.type === 'percent_off') return Math.round(b * (offer.value / 100));
    if (offer.type === 'bogo') return Math.round((b * 0.42) / 50) * 50;
    if (offer.type === 'free_item') return Math.min(500, Math.max(350, Math.round(b * 0.25)));
    return 0;
  };

  const estimatedSavings = Math.min(calculateSavings(billAmount), Math.max(0, billAmount - 100));
  const netPayable = Math.max(0, billAmount - estimatedSavings);

  const handleConfirmRedeem = async () => {
    if (billAmount < offer.min_bill) {
      setError(`Minimum bill is PKR ${offer.min_bill.toLocaleString()}.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/redemptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: currentStudent.id,
          offer_id: offer.id,
          bill_amount: Number(billAmount),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not claim coupon.');

      setRedeemedResult(data);

      confetti({
        particleCount: 65,
        spread: 60,
        origin: { y: 0.62 },
        colors: ['#C4452C', '#233D31', '#C98B22', '#1B1815'],
      });

      if (onRedemptionSuccess) onRedemptionSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="bg-cream border-2 border-ink max-w-md w-full shadow-press animate-fade-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top strip */}
        <div className="px-5 py-3 border-b border-ink bg-paper-deep/70 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink font-semibold">
            {redeemedResult ? 'Voucher Issued' : 'Tear-Off Coupon Stub'}
          </span>
          <button
            onClick={onClose}
            className="text-ink hover:text-terracotta transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!redeemedResult ? (
          <div className="p-6 space-y-5">
            {/* Merchant + title */}
            <div className="space-y-1.5 pb-4 border-b border-dashed border-ink/30">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                <span className="text-terracotta font-semibold">{offer.merchant_name}</span>
                <span className="text-stone inline-flex items-center gap-1 tabular-nums">
                  <Clock className="w-3 h-3" />
                  {formatTime(timeLeft)}
                </span>
              </div>
              <h2 className="font-serif font-bold text-2xl leading-tight text-ink">
                {offer.title}
              </h2>
              <p className="font-mono text-[11px] text-stone">
                {offer.area} · {offer.membership_tier.toUpperCase()} tier
              </p>
            </div>

            {/* Bill input */}
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stone">
                Bill Amount (PKR)
              </label>
              <div className="flex items-center border-2 border-ink bg-paper focus-within:bg-cream transition-colors">
                <span className="px-3.5 font-mono text-sm font-semibold text-stone border-r border-rule">
                  ₨
                </span>
                <input
                  type="number"
                  min={offer.min_bill}
                  step="50"
                  value={billAmount}
                  onChange={(e) => setBillAmount(Number(e.target.value))}
                  className="w-full px-3 py-3 bg-transparent font-mono text-lg font-bold text-ink tabular-nums focus:outline-none"
                />
              </div>
              <p className="font-mono text-[10px] text-stone">
                Min bill: ₨{offer.min_bill.toLocaleString()}
              </p>
            </div>

            {/* Receipt math */}
            <dl className="border border-rule bg-paper/70 p-4 font-mono text-xs space-y-2 tabular-nums">
              <div className="flex justify-between">
                <dt className="text-stone">GROSS BILL</dt>
                <dd className="text-ink">₨{billAmount.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between text-pine font-semibold">
                <dt>STUDENT DISCOUNT</dt>
                <dd>−₨{estimatedSavings.toLocaleString()}</dd>
              </div>
              <div className="pt-2 border-t border-dashed border-ink/25 flex justify-between text-sm font-bold text-ink">
                <dt>NET PAYABLE</dt>
                <dd>₨{netPayable.toLocaleString()}</dd>
              </div>
            </dl>

            {error && (
              <div className="p-3 border border-terracotta bg-terracotta/10 text-terracotta-dark text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleConfirmRedeem}
              disabled={isSubmitting || billAmount < offer.min_bill}
              className="w-full py-3.5 bg-pine hover:bg-terracotta disabled:bg-rule disabled:text-stone text-cream font-mono text-xs font-semibold uppercase tracking-[0.16em] border border-ink shadow-press-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
            >
              {isSubmitting ? 'Issuing Voucher...' : 'Issue Counter Voucher'}
            </button>
          </div>
        ) : (
          <div className="p-6 text-center space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-pine text-pine font-mono text-[11px] font-bold uppercase tracking-[0.2em] animate-stamp">
              <Check className="w-3.5 h-3.5" />
              Verified & Logged
            </div>

            <div>
              <h2 className="font-serif font-bold text-2xl text-ink">
                {redeemedResult.merchant_name}
              </h2>
              <p className="text-xs text-stone mt-1">{redeemedResult.offer_title}</p>
            </div>

            {/* Printed voucher code */}
            <div className="bg-ink text-cream py-5 px-4 border-2 border-dashed border-cream/30">
              <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-ochre-soft mb-1.5">
                Show at Counter
              </p>
              <p className="font-mono text-3xl font-bold tracking-[0.12em] tabular-nums">
                {redeemedResult.voucher_code}
              </p>
            </div>

            <dl className="grid grid-cols-3 divide-x divide-rule border border-rule bg-paper font-mono text-[11px] tabular-nums">
              <div className="p-3">
                <dt className="text-[9px] uppercase text-stone">Bill</dt>
                <dd className="font-bold text-ink mt-0.5">
                  ₨{redeemedResult.savings_summary.bill_pkr.toLocaleString()}
                </dd>
              </div>
              <div className="p-3">
                <dt className="text-[9px] uppercase text-pine">Saved</dt>
                <dd className="font-bold text-pine mt-0.5">
                  ₨{redeemedResult.savings_summary.saved_pkr.toLocaleString()}
                </dd>
              </div>
              <div className="p-3">
                <dt className="text-[9px] uppercase text-stone">Paid</dt>
                <dd className="font-bold text-ink mt-0.5">
                  ₨{redeemedResult.savings_summary.net_payable_pkr.toLocaleString()}
                </dd>
              </div>
            </dl>

            <button
              onClick={onClose}
              className="w-full py-3 bg-ink text-cream font-mono text-xs uppercase tracking-[0.16em] hover:bg-pine transition-colors"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
