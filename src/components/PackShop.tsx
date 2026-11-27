import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Eye, Gift, PackageOpen, Settings2, Wallet } from 'lucide-react';
import { PACK_DEFINITIONS, PACK_ODDS_BREAKDOWN } from '../data/nhlCatalog';
import { PackDefinition, PackId } from '../types/hockey';
import { PaymentMethodBadge } from './PaymentIcon';
import { PackPreviewModal } from './PackPreviewModal';

interface PackShopProps {
  bankroll: number;
  stashCount: number;
  totalCashedOut: number;
  totalSpent: number;
  rewardsEarned: number;
  onStartCheckout: (pack: PackDefinition, ripImmediately: boolean) => void;
  onOpenWallet: () => void;
  onOpenProfile: () => void;
  onGoToRipTable: () => void;
}

export const PackShop: React.FC<PackShopProps> = ({
  bankroll,
  stashCount,
  totalCashedOut,
  totalSpent,
  rewardsEarned,
  onStartCheckout,
  onOpenWallet,
  onOpenProfile,
  onGoToRipTable,
}) => {
  const [expandedOdds, setExpandedOdds] = useState<PackId | null>(null);
  const [previewPack, setPreviewPack] = useState<PackDefinition | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const toggleOdds = (id: PackId) => {
    setExpandedOdds((prev) => (prev === id ? null : id));
  };

  const progressIntoMilestone = totalSpent % 20;
  const remainingForNextBonus = 20 - progressIntoMilestone;
  const progressPct = Math.round((progressIntoMilestone / 20) * 100);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#121B29]/90 backdrop-blur-sm border border-slate-800/90 rounded-xl p-6 sm:p-8">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-sky-400 tracking-wide">
              2024–25 NHL Hobby Release · 64-Player Master Set
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2 leading-[1.05] text-wrap-balance">
              Purchase NHL Packs, Rip Hits & Cash Out Your Pulls
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Buy sealed retail packs, hobby boxes, and collector tins with PayPal, Venmo, Apple Pay, Google Pay, or your wallet balance. Every $20 spent earns $5 back with no strings attached.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {stashCount > 0 ? (
              <button
                type="button"
                onClick={onGoToRipTable}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <PackageOpen className="w-4 h-4" />
                Open Rip Table ({stashCount})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStartCheckout(PACK_DEFINITIONS[0], true)}
                className="px-5 py-2.5 text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                Buy Series 1 Pack — ${PACK_DEFINITIONS[0].price}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenWallet}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Wallet className="w-4 h-4 text-emerald-400" />
              Wallet & Cash Out
            </button>
          </div>
        </div>

        {/* Right: Wallet, $20->$5 Spend Reward & Saved Payout Rails */}
        <div className="lg:col-span-5 bg-[#0B111A]/95 border border-slate-800 rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3.5">
            <div>
              <div className="text-xs text-slate-400">Cash-Out Balance</div>
              <div className="font-mono-tabular text-3xl font-bold text-emerald-400 mt-0.5">
                ${bankroll.toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Total Cashed Out</div>
              <div className="font-mono-tabular text-lg font-semibold text-slate-200 mt-0.5">
                ${totalCashedOut.toLocaleString()}
              </div>
            </div>
          </div>

          {/* $20 -> $5 Spend Reward Bar */}
          <div className="bg-[#121B29]/90 border border-slate-800/80 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <Gift className="w-3.5 h-3.5 text-emerald-400" />
                Every $20 Spent = $5 Extra
              </span>
              <span className="font-mono-tabular text-emerald-400 font-semibold">
                ${rewardsEarned.toLocaleString()} Earned
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-tabular">
              <span>No strings attached</span>
              <span>${remainingForNextBonus} to next $5</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-400">
                Checkout & Cash-Out Rails
              </span>
              <button
                type="button"
                onClick={onOpenProfile}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-400 hover:text-sky-300 transition-colors"
              >
                <Settings2 className="w-3 h-3" />
                Saved Options
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="px-3 py-2 rounded-lg bg-[#121B29] border border-slate-800/80">
                <PaymentMethodBadge method="paypal" />
              </div>
              <div className="px-3 py-2 rounded-lg bg-[#121B29] border border-slate-800/80">
                <PaymentMethodBadge method="venmo" />
              </div>
              <div className="px-3 py-2 rounded-lg bg-[#121B29] border border-slate-800/80">
                <PaymentMethodBadge method="apple_pay" />
              </div>
              <div className="px-3 py-2 rounded-lg bg-[#121B29] border border-slate-800/80">
                <PaymentMethodBadge method="google_pay" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pack Tiers Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-800/80 pb-3">
          <div>
            <h2 className="font-display text-3xl font-bold text-white">Hobby Counter</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Purchase any sealed release using PayPal, Venmo, Apple Pay, Google Pay, or earned wallet funds.
            </p>
          </div>
          <div className="text-xs text-slate-400 font-mono-tabular">
            Wallet: <span className="text-emerald-400 font-semibold">${bankroll.toLocaleString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PACK_DEFINITIONS.map((pack: PackDefinition) => {
            const oddsOpen = expandedOdds === pack.id;
            const oddsRows = PACK_ODDS_BREAKDOWN[pack.id];

            return (
              <article
                key={pack.id}
                className="bg-[#121B29]/95 border border-slate-800/90 rounded-xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col sm:flex-row gap-5">
                  {/* Pack Artwork */}
                  <div className="w-32 sm:w-36 aspect-[3/4] rounded-lg overflow-hidden bg-[#0B111A] border border-slate-800 shrink-0 mx-auto sm:mx-0">
                    {!imgErrors[pack.id] ? (
                      <img
                        src={pack.imagePath}
                        alt={pack.name}
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((e) => ({ ...e, [pack.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-3 text-center text-xs text-slate-400">
                        {pack.name}
                      </div>
                    )}
                  </div>

                  {/* Pack Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-slate-400">{pack.guarantee}</span>
                        <span className="font-mono-tabular text-lg font-semibold text-white">
                          ${pack.price.toLocaleString()}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-bold text-white mt-1 leading-tight">
                        {pack.name}
                      </h3>
                      <p className="text-xs font-medium mt-0.5" style={{ color: pack.accentColor }}>
                        {pack.subtitle}
                      </p>

                      <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                        {pack.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400 truncate">
                        {pack.oddsSummary}
                      </span>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewPack(pack)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-200 hover:text-white whitespace-nowrap py-1 focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
                        >
                          <Eye className="w-3.5 h-3.5 text-sky-400" />
                          Preview Cards
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleOdds(pack.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap py-1 focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
                        >
                          Odds
                          {oddsOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable Odds Table */}
                {oddsOpen && (
                  <div className="bg-[#0B111A] border border-slate-800 rounded-lg p-3.5">
                    <div className="text-[11px] font-medium text-slate-400 mb-2">
                      Pack Simulator Pull Odds
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-xs">
                      {oddsRows.map((row) => (
                        <div key={row.rarity} className="flex items-center justify-between gap-2">
                          <span className="text-slate-300 truncate">{row.rarity}</span>
                          <span className="font-mono-tabular text-slate-100 shrink-0">
                            {row.probability}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Buy Actions */}
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onStartCheckout(pack, true)}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    Buy & Rip — ${pack.price.toLocaleString()}
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartCheckout(pack, false)}
                    className="px-4 py-2.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    Buy to Queue
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <PackPreviewModal
        pack={previewPack}
        onClose={() => setPreviewPack(null)}
        onBuy={onStartCheckout}
      />
    </main>
  );
};
