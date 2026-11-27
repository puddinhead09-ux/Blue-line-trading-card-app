import React, { useMemo, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import {
  NHL_PLAYERS,
  NHL_TEAMS,
  RARITY_ORDER,
  createCardInstance,
  getPlayerById,
} from '../data/nhlCatalog';
import { CollectedCard, RarityTier } from '../types/hockey';
import { soundFx } from '../utils/soundFx';
import { HockeyCard } from './HockeyCard';

interface TradeUpViewProps {
  cards: CollectedCard[];
  onTradeUp: (consumedIds: string[], forgedCard: CollectedCard) => void;
}

const TRADEABLE_TIERS: RarityTier[] = RARITY_ORDER.slice(0, RARITY_ORDER.length - 1);

export const TradeUpView: React.FC<TradeUpViewProps> = ({ cards, onTradeUp }) => {
  const [sourceRarity, setSourceRarity] = useState<RarityTier>('Base');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [forgedResult, setForgedResult] = useState<CollectedCard | null>(null);

  const targetRarity = RARITY_ORDER[RARITY_ORDER.indexOf(sourceRarity) + 1];

  const eligibleCards = useMemo(() => {
    return cards
      .filter((c) => c.rarity === sourceRarity && !c.locked && !c.tradeId)
      .sort((a, b) => a.value - b.value);
  }, [cards, sourceRarity]);

  const toggleSelect = (id: string) => {
    setForgedResult(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  const handleSelectTier = (tier: RarityTier) => {
    setSourceRarity(tier);
    setSelectedIds([]);
    setForgedResult(null);
  };

  const handleAutoFill = () => {
    setForgedResult(null);
    setSelectedIds(eligibleCards.slice(0, 5).map((c) => c.instanceId));
  };

  const handleForge = () => {
    if (selectedIds.length !== 5) return;
    const pool =
      targetRarity === 'Young Ice RC'
        ? NHL_PLAYERS.filter((p) => p.isRookie)
        : NHL_PLAYERS;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const forged = createCardInstance(picked, targetRarity, 'hobby');
    soundFx.playCardFlip(targetRarity);
    onTradeUp(selectedIds, forged);
    setSelectedIds([]);
    setForgedResult(forged);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-slate-800 pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">5-for-1 Rarity Upgrade Contract</p>
          <h1 className="font-display text-4xl font-bold text-white mt-1">
            Trade-Up Bench
          </h1>
        </div>
        <p className="text-xs text-slate-400 max-w-md">
          Combine 5 unlocked cards of the same tier to forge 1 guaranteed card of the next rarity tier.
        </p>
      </div>

      {/* Tier Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TRADEABLE_TIERS.map((tier) => {
          const count = cards.filter((c) => c.rarity === tier && !c.locked && !c.tradeId).length;
          const active = sourceRarity === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => handleSelectTier(tier)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'bg-[#121B29] text-slate-300 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {tier} ({count})
            </button>
          );
        })}
      </div>

      {/* Bench Slots */}
      <section className="bg-[#121B29] border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-medium text-slate-200">5x {sourceRarity}</span>
            <ArrowRight className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-amber-400">1x {targetRarity}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={eligibleCards.length < 5}
              onClick={handleAutoFill}
              className="px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Auto-Fill 5 Lowest
            </button>
            <button
              type="button"
              disabled={selectedIds.length !== 5}
              onClick={handleForge}
              className="px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
            >
              Trade Up ({selectedIds.length}/5)
            </button>
          </div>
        </div>

        {/* 5 Slots Preview */}
        <div className="grid grid-cols-5 gap-3">
          {[0, 1, 2, 3, 4].map((slotIdx) => {
            const cardId = selectedIds[slotIdx];
            const card = cardId ? cards.find((c) => c.instanceId === cardId) : null;
            if (!card) {
              return (
                <div
                  key={slotIdx}
                  className="aspect-[5/7] rounded-lg border border-dashed border-slate-700 bg-[#0B111A]/60 flex items-center justify-center text-xs text-slate-500 font-mono-tabular"
                >
                  Slot {slotIdx + 1}
                </div>
              );
            }
            const p = getPlayerById(card.playerId);
            const t = NHL_TEAMS[p.teamCode];
            return (
              <button
                key={card.instanceId}
                type="button"
                onClick={() => toggleSelect(card.instanceId)}
                className="aspect-[5/7] rounded-lg border border-sky-500/70 bg-[#0B111A] p-2.5 flex flex-col justify-between text-left hover:border-rose-400 transition-colors"
              >
                <div className="text-[10px] font-mono-tabular text-slate-400">
                  {t.code} · {card.seasonYear}
                </div>
                <div>
                  <div className="font-display text-sm sm:text-base font-bold text-white leading-tight truncate">
                    {p.name}
                  </div>
                  <div className="font-mono-tabular text-[11px] text-emerald-400 mt-0.5">
                    ${card.value.toLocaleString()}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Forged Output Showcase */}
        {forgedResult && (
          <div className="border-t border-slate-800 pt-5 flex flex-col items-center gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              Trade-Up Complete — Added to Your Binder
            </div>
            <HockeyCard card={forgedResult} size="md" isNew />
          </div>
        )}
      </section>

      {/* Eligible Cards Picker */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-white">
          Eligible {sourceRarity} Cards ({eligibleCards.length})
        </h2>
        {eligibleCards.length === 0 ? (
          <div className="bg-[#121B29] border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-400">
            No unlocked {sourceRarity} cards available for trade-up.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {eligibleCards.map((card) => {
              const selected = selectedIds.includes(card.instanceId);
              const p = getPlayerById(card.playerId);
              const t = NHL_TEAMS[p.teamCode];
              return (
                <button
                  key={card.instanceId}
                  type="button"
                  onClick={() => toggleSelect(card.instanceId)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    selected
                      ? 'bg-sky-500/15 border-sky-400'
                      : 'bg-[#121B29] border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono-tabular text-slate-400">
                    <span>{t.code}</span>
                    <span>{card.seasonYear}</span>
                  </div>
                  <div className="font-display text-base font-bold text-white mt-1 truncate">
                    {p.name}
                  </div>
                  <div className="flex items-center justify-between text-[11px] mt-1">
                    <span className="text-slate-400">{p.position}</span>
                    <span className="font-mono-tabular text-emerald-400">
                      ${card.value.toLocaleString()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
