import React, { useEffect, useState } from 'react';
import { Gift, ShieldCheck, X } from 'lucide-react';
import {
  PackDefinition,
  PaymentMethod,
  PayoutMethod,
  SavedPaymentMethods,
} from '../types/hockey';
import { PAYOUT_METHOD_META, PaymentMethodBadge } from './PaymentIcon';

interface PackCheckoutModalProps {
  pack: PackDefinition | null;
  ripImmediately: boolean;
  bankroll: number;
  totalSpent: number;
  savedMethods: SavedPaymentMethods;
  onClose: () => void;
  onCompletePurchase: (
    pack: PackDefinition,
    method: PaymentMethod,
    ripImmediately: boolean,
    accountLabel?: string,
    saveToProfile?: boolean
  ) => void;
}

const EXPRESS_METHODS: PayoutMethod[] = ['paypal', 'venmo', 'apple_pay', 'google_pay'];

export const PackCheckoutModal: React.FC<PackCheckoutModalProps> = ({
  pack,
  ripImmediately,
  bankroll,
  totalSpent,
  savedMethods,
  onClose,
  onCompletePurchase,
}) => {
  const canUseWallet = pack ? bankroll >= pack.price : false;
  const [method, setMethod] = useState<PaymentMethod>('apple_pay');
  const [accountInput, setAccountInput] = useState('');
  const [saveToProfile, setSaveToProfile] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pack) return;
    const preferred = savedMethods.defaultPayment;
    let initialMethod: PaymentMethod = 'apple_pay';
    if (preferred === 'wallet' && bankroll >= pack.price) {
      initialMethod = 'wallet';
    } else if (preferred && preferred !== 'wallet') {
      initialMethod = preferred;
    } else if (bankroll >= pack.price) {
      initialMethod = 'wallet';
    } else if (savedMethods.defaultPayout) {
      initialMethod = savedMethods.defaultPayout;
    }
    setMethod(initialMethod);
    setAccountInput(
      initialMethod === 'wallet' ? '' : savedMethods[initialMethod] || ''
    );
    setSaveToProfile(true);
    setError(null);
  }, [pack, bankroll, savedMethods]);

  if (!pack) return null;

  const needsAccountField = method === 'paypal' || method === 'venmo';
  const prevMilestones = Math.floor(totalSpent / 20);
  const nextTotalSpent = totalSpent + pack.price;
  const nextMilestones = Math.floor(nextTotalSpent / 20);
  const rewardUnlocked = (nextMilestones - prevMilestones) * 5;
  const remainingForNext = 20 - (nextTotalSpent % 20);

  const selectMethod = (next: PaymentMethod) => {
    setMethod(next);
    setAccountInput(next === 'wallet' ? '' : savedMethods[next] || '');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (method === 'wallet' && bankroll < pack.price) {
      setError('Insufficient wallet balance for this pack.');
      return;
    }

    if (needsAccountField) {
      const trimmed = accountInput.trim();
      if (trimmed.length < 3) {
        setError(
          method === 'paypal'
            ? 'Enter a valid PayPal email address.'
            : 'Enter your @Venmo handle.'
        );
        return;
      }
      if (method === 'paypal' && !trimmed.includes('@')) {
        setError('PayPal email must include @.');
        return;
      }
      onCompletePurchase(pack, method, ripImmediately, trimmed, saveToProfile);
      return;
    }

    const optionalLabel =
      method === 'wallet'
        ? undefined
        : savedMethods[method] || `${PAYOUT_METHOD_META[method].label} Express`;
    onCompletePurchase(pack, method, ripImmediately, optionalLabel, false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Purchase ${pack.name}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#111927] border border-slate-800 rounded-xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-5 border-b border-slate-800">
          <div>
            <p className="text-xs text-sky-400 font-medium">
              {ripImmediately ? 'Purchase & Rip Immediately' : 'Purchase to Pack Queue'}
            </p>
            <h2 className="font-display text-2xl font-bold text-white mt-0.5">
              {pack.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto">
          {/* Order Summary */}
          <div className="bg-[#0B111A] border border-slate-800 rounded-lg p-4 flex items-center gap-4">
            <img
              src={pack.imagePath}
              alt={pack.name}
              referrerPolicy="no-referrer"
              className="w-14 aspect-[3/4] rounded object-cover border border-slate-800 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-white truncate">{pack.name}</div>
              <div className="text-xs text-slate-400 mt-0.5">{pack.guarantee}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px] text-slate-400">Total Due</div>
              <div className="font-mono-tabular text-xl font-bold text-white">
                ${pack.price.toLocaleString()}
              </div>
            </div>
          </div>

          {/* $20 -> $5 Spend Reward Preview */}
          <div
            className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs ${
              rewardUnlocked > 0
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-[#0B111A] border-slate-800 text-slate-300'
            }`}
          >
            <Gift
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                rewardUnlocked > 0 ? 'text-emerald-400' : 'text-sky-400'
              }`}
            />
            <div>
              {rewardUnlocked > 0 ? (
                <span>
                  <strong className="font-semibold text-emerald-200">
                    +${rewardUnlocked.toLocaleString()} Spend Reward Unlocked!
                  </strong>{' '}
                  Every $20 spent adds $5 cash to your wallet, no strings attached.
                </span>
              ) : (
                <span>
                  Every $20 spent earns $5 cash (no strings attached).{' '}
                  <span className="font-mono-tabular text-slate-100">
                    ${remainingForNext}
                  </span>{' '}
                  away from your next $5 bonus after this pack.
                </span>
              )}
            </div>
          </div>

          {/* Payment Method Picker */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-slate-300">
              Select Payment Method
            </label>

            {canUseWallet && (
              <button
                type="button"
                onClick={() => selectMethod('wallet')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-left transition-colors ${
                  method === 'wallet'
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : 'border-slate-800 bg-[#0B111A] hover:border-slate-700'
                }`}
              >
                <PaymentMethodBadge method="wallet" />
                <span className="font-mono-tabular text-xs text-emerald-400">
                  Available: ${bankroll.toLocaleString()}
                </span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {EXPRESS_METHODS.map((m) => {
                const selected = method === m;
                const savedHandle = savedMethods[m];
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => selectMethod(m)}
                    className={`flex flex-col items-center justify-center gap-0.5 px-3 py-2.5 rounded-lg border transition-colors ${
                      selected
                        ? PAYOUT_METHOD_META[m].accentClass
                        : 'border-slate-800 bg-[#0B111A] hover:border-slate-700'
                    }`}
                  >
                    <PaymentMethodBadge method={m} />
                    {savedHandle && (
                      <span className="text-[10px] text-slate-400 truncate max-w-full">
                        {savedHandle}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Account Details for PayPal / Venmo */}
          {needsAccountField && (
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {PAYOUT_METHOD_META[method].inputLabel}
                </label>
                <input
                  type="text"
                  value={accountInput}
                  onChange={(e) => setAccountInput(e.target.value)}
                  maxLength={120}
                  placeholder={PAYOUT_METHOD_META[method].placeholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={saveToProfile}
                  onChange={(e) => setSaveToProfile(e.target.checked)}
                  className="rounded border-slate-600 bg-[#0B111A] text-sky-400 focus:ring-sky-400"
                />
                <span>Save this payment option to my profile</span>
              </label>
            </div>
          )}

          {error && (
            <p className="text-xs text-rose-400 font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Simulated checkout · Cards can be sold back & cashed out anytime
            </span>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors"
            >
              {method === 'wallet'
                ? `Pay $${pack.price.toLocaleString()} from Wallet`
                : `Pay $${pack.price.toLocaleString()} with ${PAYOUT_METHOD_META[method].label}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
