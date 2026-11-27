import React from 'react';
import { User, Volume2, VolumeX, Wallet } from 'lucide-react';
import { AppTab } from '../types/hockey';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenWallet: () => void;
  onOpenProfile: () => void;
  userLabel: string;
  bankroll: number;
  stashCount: number;
  uniqueOwned: number;
  totalRoster: number;
  muted: boolean;
  onToggleMute: () => void;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'shop', label: 'Pack Shop' },
  { id: 'rip', label: 'Rip Table' },
  { id: 'binder', label: 'Binder' },
  { id: 'trade', label: 'Trade' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenWallet,
  onOpenProfile,
  userLabel,
  bankroll,
  stashCount,
  uniqueOwned,
  totalRoster,
  muted,
  onToggleMute,
}) => {
  return (
    <div className="sticky top-0 z-40 bg-[#0B111A]/90 backdrop-blur-md border-b border-slate-800/80">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('shop')}
          className="font-display text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
        >
          Blue Line
        </button>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav
          className="flex items-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 rounded ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {item.id === 'rip' && stashCount > 0 && (
                  <span className="ml-1.5 font-mono-tabular text-xs text-sky-400">
                    ({stashCount})
                  </span>
                )}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-sky-400 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenWallet}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <Wallet className="w-3.5 h-3.5" />
            Cash Out
          </button>
        </div>
      </header>

      {/* Collector HUD Sub-bar */}
      <div className="border-t border-slate-800/60 bg-[#0E1623]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-3 sm:gap-5 overflow-x-auto whitespace-nowrap">
            <button
              type="button"
              onClick={onOpenWallet}
              className="hover:text-slate-200 transition-colors"
            >
              Wallet{' '}
              <strong className="font-mono-tabular font-semibold text-emerald-400">
                ${bankroll.toLocaleString()}
              </strong>
            </button>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span>
              Unopened Packs{' '}
              <strong className="font-mono-tabular font-semibold text-slate-100">
                {stashCount}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span>
              Master Set{' '}
              <strong className="font-mono-tabular font-semibold text-slate-100">
                {uniqueOwned}/{totalRoster}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 px-2 rounded hover:bg-slate-800/70 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <User className="w-3.5 h-3.5 text-sky-400" />
              <span className="max-w-[120px] truncate">{userLabel}</span>
            </button>

            <span aria-hidden="true" className="text-slate-700">·</span>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 py-1 px-2 rounded focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{muted ? 'Sound Off' : 'Sound On'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
