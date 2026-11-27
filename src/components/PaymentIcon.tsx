import React from 'react';
import { Wallet } from 'lucide-react';
import { PaymentMethod, PayoutMethod } from '../types/hockey';

export const PAYOUT_METHOD_META: Record<
  PayoutMethod,
  {
    label: string;
    placeholder: string;
    inputLabel: string;
    accentClass: string;
  }
> = {
  paypal: {
    label: 'PayPal',
    placeholder: 'collector@example.com',
    inputLabel: 'PayPal Email',
    accentClass: 'border-sky-500/60 bg-sky-500/10 text-sky-300',
  },
  venmo: {
    label: 'Venmo',
    placeholder: '@hockey-collector',
    inputLabel: 'Venmo Handle',
    accentClass: 'border-cyan-500/60 bg-cyan-500/10 text-cyan-300',
  },
  apple_pay: {
    label: 'Apple Pay',
    placeholder: 'Apple ID email or phone',
    inputLabel: 'Apple Pay Account',
    accentClass: 'border-slate-400/60 bg-slate-200/10 text-white',
  },
  google_pay: {
    label: 'Google Pay',
    placeholder: 'name@gmail.com',
    inputLabel: 'Google Pay Account',
    accentClass: 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300',
  },
};

export const PaymentMethodBadge: React.FC<{ method: PaymentMethod }> = ({ method }) => {
  if (method === 'wallet') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
        <Wallet className="w-3.5 h-3.5" />
        Wallet
      </span>
    );
  }

  if (method === 'paypal') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-tight text-sky-400">
        <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-sky-500/20 text-[10px] font-extrabold text-sky-300">
          P
        </span>
        PayPal
      </span>
    );
  }

  if (method === 'venmo') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-tight text-cyan-400">
        <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-cyan-500/20 text-[10px] font-extrabold text-cyan-300">
          V
        </span>
        Venmo
      </span>
    );
  }

  if (method === 'apple_pay') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-tight text-white">
        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M11.182 0c.08.926-.27 1.855-.843 2.517-.576.67-1.484 1.186-2.404 1.124-.098-.906.318-1.857.878-2.487.596-.671 1.564-1.14 2.369-1.154zM13.97 11.466c-.296.683-.648 1.307-1.084 1.916-.636.889-1.434 1.988-2.478 1.997-.93.008-1.17-.606-2.435-.599-1.264.006-1.531.608-2.463.6-1.044-.01-1.842-1.01-2.478-1.9-1.696-2.37-1.874-5.15-.828-6.752.742-1.137 1.915-1.805 3.018-1.805 1.122 0 1.827.613 2.755.613.9 0 1.448-.614 2.745-.614.98 0 2.02.533 2.759 1.456-2.426 1.328-2.033 4.785.49 5.588z" />
        </svg>
        Apple Pay
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-tight text-slate-100">
      <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-emerald-500/20 text-[10px] font-bold text-emerald-300">
        G
      </span>
      Google Pay
    </span>
  );
};
