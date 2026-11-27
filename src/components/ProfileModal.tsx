import React, { useEffect, useState } from 'react';
import { CheckCircle2, LogOut, X } from 'lucide-react';
import { PaymentMethod, PayoutMethod, SavedPaymentMethods, UserProfile } from '../types/hockey';
import { PAYOUT_METHOD_META, PaymentMethodBadge } from './PaymentIcon';

interface ProfileModalProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSaveProfile: (displayName: string, savedMethods: SavedPaymentMethods) => Promise<void>;
  onSignOut: () => void;
}

const PAYOUT_OPTIONS: PayoutMethod[] = ['paypal', 'venmo', 'apple_pay', 'google_pay'];
const PAYMENT_OPTIONS: PaymentMethod[] = ['wallet', 'paypal', 'venmo', 'apple_pay', 'google_pay'];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  profile,
  onClose,
  onSaveProfile,
  onSignOut,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [paypal, setPaypal] = useState(profile.savedMethods.paypal || '');
  const [venmo, setVenmo] = useState(profile.savedMethods.venmo || '');
  const [applePay, setApplePay] = useState(profile.savedMethods.apple_pay || '');
  const [googlePay, setGooglePay] = useState(profile.savedMethods.google_pay || '');
  const [defaultPayment, setDefaultPayment] = useState<PaymentMethod>(
    profile.savedMethods.defaultPayment || 'paypal'
  );
  const [defaultPayout, setDefaultPayout] = useState<PayoutMethod>(
    profile.savedMethods.defaultPayout || 'paypal'
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setDisplayName(profile.displayName);
    setPaypal(profile.savedMethods.paypal || '');
    setVenmo(profile.savedMethods.venmo || '');
    setApplePay(profile.savedMethods.apple_pay || '');
    setGooglePay(profile.savedMethods.google_pay || '');
    setDefaultPayment(profile.savedMethods.defaultPayment || 'paypal');
    setDefaultPayout(profile.savedMethods.defaultPayout || 'paypal');
    setSavedNotice(null);
    setError(null);
  }, [open, profile]);

  if (!open) return null;

  const progressIntoMilestone = profile.totalSpent % 20;
  const remainingForNextBonus = 20 - progressIntoMilestone;
  const progressPct = Math.round((progressIntoMilestone / 20) * 100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    const cleanName = displayName.trim();
    if (cleanName.length < 1 || cleanName.length > 60) {
      setError('Collector name must be between 1 and 60 characters.');
      return;
    }

    const nextSaved: SavedPaymentMethods = {
      defaultPayment,
      defaultPayout,
      ...(paypal.trim() ? { paypal: paypal.trim().slice(0, 120) } : {}),
      ...(venmo.trim() ? { venmo: venmo.trim().slice(0, 120) } : {}),
      ...(applePay.trim() ? { apple_pay: applePay.trim().slice(0, 120) } : {}),
      ...(googlePay.trim() ? { google_pay: googlePay.trim().slice(0, 120) } : {}),
    };

    setSaving(true);
    try {
      await onSaveProfile(cleanName, nextSaved);
      setSavedNotice('Profile and saved payment/withdrawal options updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Account Profile and Saved Payment Methods"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#111927] border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400">{profile.email}</p>
            <h2 className="font-display text-3xl font-bold text-white mt-0.5">
              Account & Saved Options
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile"
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-6">
          {/* Spend $20 -> Get $5 Reward Tracker */}
          <div className="bg-[#0B111A] border border-slate-800 rounded-lg p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-white">
                $20 Spend Reward · $5 Extra Cash (No Strings Attached)
              </div>
              <div className="font-mono-tabular text-xs text-emerald-400 font-semibold">
                ${profile.rewardsEarned.toLocaleString()} Earned
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-tabular">
              <span>Total Spent: ${profile.totalSpent.toLocaleString()}</span>
              <span>${remainingForNextBonus} away from next $5 reward</span>
            </div>
          </div>

          {/* Collector Identity */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Collector Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={60}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-[#0B111A] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          {/* Default Payment & Withdrawal Preferences */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Default Checkout Payment
              </label>
              <select
                value={defaultPayment}
                onChange={(e) => setDefaultPayment(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2.5 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-sky-400"
              >
                {PAYMENT_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m === 'wallet' ? 'Wallet Balance' : PAYOUT_METHOD_META[m].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Default Withdrawal Option
              </label>
              <select
                value={defaultPayout}
                onChange={(e) => setDefaultPayout(e.target.value as PayoutMethod)}
                className="w-full px-3 py-2.5 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-sky-400"
              >
                {PAYOUT_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {PAYOUT_METHOD_META[m].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Saved Payment & Withdrawal Handles */}
          <div className="space-y-3 border-t border-slate-800 pt-4">
            <div className="text-xs font-medium text-slate-300">
              Saved Payment & Withdrawal Handles
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="mb-1.5">
                  <PaymentMethodBadge method="paypal" />
                </div>
                <input
                  type="text"
                  value={paypal}
                  onChange={(e) => setPaypal(e.target.value)}
                  maxLength={120}
                  placeholder={PAYOUT_METHOD_META.paypal.placeholder}
                  className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <div className="mb-1.5">
                  <PaymentMethodBadge method="venmo" />
                </div>
                <input
                  type="text"
                  value={venmo}
                  onChange={(e) => setVenmo(e.target.value)}
                  maxLength={120}
                  placeholder={PAYOUT_METHOD_META.venmo.placeholder}
                  className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <div className="mb-1.5">
                  <PaymentMethodBadge method="apple_pay" />
                </div>
                <input
                  type="text"
                  value={applePay}
                  onChange={(e) => setApplePay(e.target.value)}
                  maxLength={120}
                  placeholder={PAYOUT_METHOD_META.apple_pay.placeholder}
                  className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <div className="mb-1.5">
                  <PaymentMethodBadge method="google_pay" />
                </div>
                <input
                  type="text"
                  value={googlePay}
                  onChange={(e) => setGooglePay(e.target.value)}
                  maxLength={120}
                  placeholder={PAYOUT_METHOD_META.google_pay.placeholder}
                  className="w-full px-3 py-2 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>
          </div>

          {savedNotice && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          {error && (
            <p className="text-xs text-rose-400 font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 text-slate-950 rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Profile Options'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
