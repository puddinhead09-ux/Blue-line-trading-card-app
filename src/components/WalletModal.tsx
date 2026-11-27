import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { PayoutMethod, SavedPaymentMethods, WalletTransaction } from '../types/hockey';
import { PAYOUT_METHOD_META, PaymentMethodBadge } from './PaymentIcon';

type WalletTab = 'cashout' | 'deposit' | 'ledger';

interface WalletModalProps {
  open: boolean;
  bankroll: number;
  transactions: WalletTransaction[];
  savedMethods: SavedPaymentMethods;
  onClose: () => void;
  onCashOut: (
    amount: number,
    method: PayoutMethod,
    recipient: string,
    saveToProfile: boolean
  ) => void;
  onDeposit: (
    amount: number,
    method: PayoutMethod,
    account: string,
    saveToProfile: boolean
  ) => void;
}

const METHODS: PayoutMethod[] = ['paypal', 'venmo', 'apple_pay', 'google_pay'];
const MIN_CASHOUT = 5;

export const WalletModal: React.FC<WalletModalProps> = ({
  open,
  bankroll,
  transactions,
  savedMethods,
  onClose,
  onCashOut,
  onDeposit,
}) => {
  const [tab, setTab] = useState<WalletTab>('cashout');
  const [method, setMethod] = useState<PayoutMethod>(savedMethods.defaultPayout || 'paypal');
  const [amountInput, setAmountInput] = useState('');
  const [recipientInput, setRecipientInput] = useState('');
  const [saveToProfile, setSaveToProfile] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [receiptMsg, setReceiptMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const defaultM = savedMethods.defaultPayout || 'paypal';
    setMethod(defaultM);
    setRecipientInput(savedMethods[defaultM] || '');
    setSaveToProfile(true);
    setError(null);
    setReceiptMsg(null);
    setAmountInput('');
  }, [open, savedMethods]);

  if (!open) return null;

  const switchTab = (next: WalletTab) => {
    setTab(next);
    setError(null);
    setReceiptMsg(null);
    setAmountInput('');
    setRecipientInput(savedMethods[method] || '');
  };

  const selectMethod = (next: PayoutMethod) => {
    setMethod(next);
    setRecipientInput(savedMethods[next] || '');
    setError(null);
  };

  const handleCashOutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setReceiptMsg(null);

    const parsed = Math.floor(Number(amountInput));
    if (!Number.isFinite(parsed) || parsed < MIN_CASHOUT) {
      setError(`Minimum cash-out is $${MIN_CASHOUT}.`);
      return;
    }
    if (parsed > bankroll) {
      setError('Cash-out amount exceeds available wallet balance.');
      return;
    }

    const recipient = recipientInput.trim();
    if (recipient.length < 3) {
      setError(`Enter your ${PAYOUT_METHOD_META[method].inputLabel} to receive funds.`);
      return;
    }
    if (method === 'paypal' && !recipient.includes('@')) {
      setError('Enter a valid PayPal email address.');
      return;
    }

    onCashOut(parsed, method, recipient, saveToProfile);
    setReceiptMsg(
      `Payout of $${parsed.toLocaleString()} sent to ${recipient} via ${PAYOUT_METHOD_META[method].label}.`
    );
    setAmountInput('');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setReceiptMsg(null);

    const parsed = Math.floor(Number(amountInput));
    if (!Number.isFinite(parsed) || parsed < 10 || parsed > 10000) {
      setError('Enter a deposit between $10 and $10,000.');
      return;
    }

    const acct = recipientInput.trim() || `${PAYOUT_METHOD_META[method].label} Express`;
    onDeposit(parsed, method, acct, saveToProfile && recipientInput.trim().length >= 3);
    setReceiptMsg(
      `Added $${parsed.toLocaleString()} to your wallet via ${PAYOUT_METHOD_META[method].label}.`
    );
    setAmountInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Collector Wallet and Cash Out"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#111927] border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400">Buyback Proceeds, Spend Rewards & Payouts</p>
            <div className="flex items-baseline gap-3 mt-1">
              <h2 className="font-display text-3xl font-bold text-white">Wallet</h2>
              <span className="font-mono-tabular text-2xl font-bold text-emerald-400">
                ${bankroll.toLocaleString()}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="px-5 pt-4 flex items-center gap-1.5 border-b border-slate-800/80 pb-3">
          <button
            type="button"
            onClick={() => switchTab('cashout')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'cashout'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-[#0B111A] text-slate-400 hover:text-slate-100 border border-slate-800'
            }`}
          >
            Cash Out
          </button>
          <button
            type="button"
            onClick={() => switchTab('deposit')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'deposit'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-[#0B111A] text-slate-400 hover:text-slate-100 border border-slate-800'
            }`}
          >
            Add Funds
          </button>
          <button
            type="button"
            onClick={() => switchTab('ledger')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'ledger'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-[#0B111A] text-slate-400 hover:text-slate-100 border border-slate-800'
            }`}
          >
            Ledger ({transactions.length})
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {receiptMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{receiptMsg}</span>
            </div>
          )}

          {tab === 'cashout' && (
            <form onSubmit={handleCashOutSubmit} className="space-y-4">
              <div className="text-xs text-slate-400">
                Sell pulled NHL cards in your Binder or Rip Summary—or earn $5 back on every $20 spent—then cash out to PayPal, Venmo, Apple Pay, or Google Pay.
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Payout Destination
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {METHODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => selectMethod(m)}
                      className={`flex flex-col items-center justify-center gap-0.5 py-2.5 px-2 rounded-lg border transition-colors ${
                        method === m
                          ? PAYOUT_METHOD_META[m].accentClass
                          : 'border-slate-800 bg-[#0B111A] hover:border-slate-700'
                      }`}
                    >
                      <PaymentMethodBadge method={m} />
                      {savedMethods[m] && (
                        <span className="text-[10px] text-slate-400 truncate max-w-full">
                          Saved
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Cash-Out Amount (USD)
                  </label>
                  <div className="flex items-center gap-2 text-[11px]">
                    {[50, 150, 500].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        disabled={bankroll < preset}
                        onClick={() => setAmountInput(String(preset))}
                        className="font-mono-tabular text-sky-400 hover:text-sky-300 disabled:text-slate-600"
                      >
                        ${preset}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={bankroll < MIN_CASHOUT}
                      onClick={() => setAmountInput(String(bankroll))}
                      className="font-mono-tabular text-emerald-400 hover:text-emerald-300 disabled:text-slate-600"
                    >
                      Max
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  min={MIN_CASHOUT}
                  max={bankroll}
                  step={1}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder={`Min $${MIN_CASHOUT} · Available $${bankroll.toLocaleString()}`}
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {PAYOUT_METHOD_META[method].inputLabel}
                </label>
                <input
                  type="text"
                  value={recipientInput}
                  onChange={(e) => setRecipientInput(e.target.value)}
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
                <span>Save this withdrawal option to my profile</span>
              </label>

              {error && (
                <p className="text-xs text-rose-400 font-medium" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={bankroll < MIN_CASHOUT}
                className="w-full py-3 text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 rounded-lg transition-colors"
              >
                {bankroll < MIN_CASHOUT
                  ? `Sell Cards to Reach $${MIN_CASHOUT} Minimum`
                  : `Cash Out via ${PAYOUT_METHOD_META[method].label}`}
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                Simulated payout environment · Transactions are recorded in your account ledger.
              </p>
            </form>
          )}

          {tab === 'deposit' && (
            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div className="text-xs text-slate-400">
                Load your collector wallet using PayPal, Venmo, Apple Pay, or Google Pay to speed up pack purchases.
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {METHODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => selectMethod(m)}
                    className={`flex items-center justify-center py-2.5 px-2 rounded-lg border transition-colors ${
                      method === m
                        ? PAYOUT_METHOD_META[m].accentClass
                        : 'border-slate-800 bg-[#0B111A] hover:border-slate-700'
                    }`}
                  >
                    <PaymentMethodBadge method={m} />
                  </button>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Deposit Amount (USD)
                  </label>
                  <div className="flex items-center gap-2 text-[11px] font-mono-tabular">
                    {[20, 50, 150, 450].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setAmountInput(String(amt))}
                        className="text-sky-400 hover:text-sky-300"
                      >
                        ${amt.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  min={10}
                  max={10000}
                  step={1}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Enter amount ($10 – $10,000)"
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              {(method === 'paypal' || method === 'venmo') && (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      {PAYOUT_METHOD_META[method].inputLabel}
                    </label>
                    <input
                      type="text"
                      value={recipientInput}
                      onChange={(e) => setRecipientInput(e.target.value)}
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

              <button
                type="submit"
                className="w-full py-3 text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors"
              >
                Add Funds via {PAYOUT_METHOD_META[method].label}
              </button>
            </form>
          )}

          {tab === 'ledger' && (
            <div className="space-y-2">
              {transactions.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No purchases, rewards, buyback sales, or cash-outs recorded yet.
                </div>
              ) : (
                transactions.map((tx) => {
                  const isInflow =
                    tx.type === 'sale' || tx.type === 'deposit' || tx.type === 'reward';
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#0B111A] border border-slate-800/80 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`p-1.5 rounded-md ${
                            isInflow
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {isInflow ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-100 truncate">
                            {tx.description}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                            <PaymentMethodBadge method={tx.method} />
                            {tx.recipient && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{tx.recipient}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`font-mono-tabular font-semibold ${
                            isInflow ? 'text-emerald-400' : 'text-slate-200'
                          }`}
                        >
                          {isInflow ? '+' : '-'}${tx.amount.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono-tabular">
                          {new Date(tx.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
