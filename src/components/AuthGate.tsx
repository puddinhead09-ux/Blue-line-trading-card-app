import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import { PaymentMethodBadge } from './PaymentIcon';

type AuthMode = 'register' | 'login';

export const AuthGate: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('register');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Password sign-in is not enabled yet in Firebase Console. Open Authentication -> Sign-in method -> Email/Password and enable it.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Switch to Sign In.';
    }
    if (code === 'auth/invalid-email') {
      return 'Enter a valid email address.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email or password.';
    }
    return err instanceof Error ? err.message : 'Unable to authenticate.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      const cleanName = displayName.trim();
      if (cleanName.length < 2) {
        setError('Enter a collector name (at least 2 characters).');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: displayName.trim() });
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      }
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 relative">
      {/* Subtle Rink Center-Ice Visual Backdrop */}
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-25"
        aria-hidden="true"
      >
        <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[620px] h-[620px] rounded-full border border-sky-400/20" />
        <div className="absolute top-[22%] left-0 right-0 h-px bg-sky-500/20" />
        <div className="absolute top-[78%] left-0 right-0 h-px bg-rose-500/15" />
      </div>

      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-[#121B29]/95 border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
        {/* Left Brand & Value Proposition */}
        <div className="lg:col-span-6 p-7 sm:p-9 bg-[#0B111A]/90 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between gap-8">
          <div>
            <div className="font-display text-3xl font-bold text-white tracking-tight">
              Blue Line
            </div>
            <p className="text-xs font-medium text-sky-400 mt-1">
              NHL Hockey Card Collector & Wax Ripper
            </p>

            <h1 className="font-display text-4xl font-bold text-white mt-6 leading-[1.06] text-wrap-balance">
              Create Your Collector Account to Rip & Cash Out
            </h1>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Your pulled NHL cards, wallet balance, saved payout rails, and spend rewards sync automatically to your account.
            </p>
          </div>

          <div className="space-y-4 border-t border-slate-800 pt-5 text-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-400">Spend Rewards</span>
              <span className="font-medium text-emerald-400 text-right">
                Every $20 spent earns $5 cash · No strings attached
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-400">Profile Vault</span>
              <span className="text-slate-200 text-right">
                Save payment & withdrawal options in your profile
              </span>
            </div>
            <div className="pt-2 grid grid-cols-2 gap-2">
              <div className="px-2.5 py-1.5 rounded bg-[#121B29] border border-slate-800">
                <PaymentMethodBadge method="paypal" />
              </div>
              <div className="px-2.5 py-1.5 rounded bg-[#121B29] border border-slate-800">
                <PaymentMethodBadge method="venmo" />
              </div>
              <div className="px-2.5 py-1.5 rounded bg-[#121B29] border border-slate-800">
                <PaymentMethodBadge method="apple_pay" />
              </div>
              <div className="px-2.5 py-1.5 rounded bg-[#121B29] border border-slate-800">
                <PaymentMethodBadge method="google_pay" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-center">
          <div className="inline-flex items-center gap-1 p-1 bg-[#0B111A] border border-slate-800 rounded-lg mb-6 self-start">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === 'register'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === 'login'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Collector Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={60}
                  placeholder="Alex Mercer"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={120}
                placeholder="collector@example.com"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                placeholder="At least 6 characters"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  placeholder="Re-enter password"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>
            )}

            {error && (
              <p className="text-xs text-rose-400 font-medium leading-relaxed" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 text-sm font-semibold bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 rounded-lg transition-colors"
            >
              {submitting
                ? mode === 'register'
                  ? 'Creating Account...'
                  : 'Signing In...'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
