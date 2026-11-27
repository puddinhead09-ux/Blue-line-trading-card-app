import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  NHL_PLAYERS,
  NHL_TEAMS,
  PACK_ODDS_BREAKDOWN,
  RARITY_META,
  RARITY_ORDER,
} from '../data/nhlCatalog';
import { CollectedCard, NHLPlayer, PackDefinition, PackId, RarityTier } from '../types/hockey';
import { HockeyCard } from './HockeyCard';

interface PackPreviewModalProps {
  pack: PackDefinition | null;
  onClose: () => void;
  onBuy: (pack: PackDefinition, ripImmediately: boolean) => void;
}

type PoolFilter = 'all' | 'stars' | 'rookies' | 'goalies' | 'legends';

const PACK_ELIGIBLE_RARITIES: Record<PackId, RarityTier[]> = {
  series1: ['Base', 'Canvas Insert', 'Young Ice RC', 'Ice Refractor', 'Jersey Relic', 'Patch Auto'],
  hobby: ['Base', 'Canvas Insert', 'Young Ice RC', 'Ice Refractor', 'Jersey Relic', 'Patch Auto', 'Black Shield 1/1'],
  artifacts: ['Canvas Insert', 'Young Ice RC', 'Ice Refractor', 'Jersey Relic', 'Patch Auto', 'Black Shield 1/1'],
  thecup: ['Young Ice RC', 'Ice Refractor', 'Jersey Relic', 'Patch Auto', 'Black Shield 1/1'],
};

const FEATURED_SAMPLE_PLAYERS: Record<PackId, Array<{ playerId: string; rarity: RarityTier; serialNumber?: number }>> = {
  series1: [
    { playerId: 'bedard', rarity: 'Young Ice RC' },
    { playerId: 'mcdavid', rarity: 'Ice Refractor', serialNumber: 19 },
    { playerId: 'matthews', rarity: 'Canvas Insert' },
    { playerId: 'celebrini', rarity: 'Young Ice RC' },
  ],
  hobby: [
    { playerId: 'mackinnon', rarity: 'Patch Auto', serialNumber: 7 },
    { playerId: 'makar', rarity: 'Ice Refractor', serialNumber: 8 },
    { playerId: 'michkov', rarity: 'Young Ice RC' },
    { playerId: 'gretzky', rarity: 'Jersey Relic', serialNumber: 12 },
  ],
  artifacts: [
    { playerId: 'crosby', rarity: 'Patch Auto', serialNumber: 4 },
    { playerId: 'ovechkin', rarity: 'Jersey Relic', serialNumber: 8 },
    { playerId: 'shesterkin', rarity: 'Ice Refractor', serialNumber: 31 },
    { playerId: 'hutson', rarity: 'Young Ice RC' },
  ],
  thecup: [
    { playerId: 'mcdavid', rarity: 'Black Shield 1/1', serialNumber: 1 },
    { playerId: 'gretzky', rarity: 'Patch Auto', serialNumber: 9 },
    { playerId: 'lemieux', rarity: 'Jersey Relic', serialNumber: 6 },
    { playerId: 'bedard', rarity: 'Ice Refractor', serialNumber: 98 },
  ],
};

function makePreviewCard(playerId: string, rarity: RarityTier, packId: PackId, serialNumber?: number): CollectedCard {
  const player = NHL_PLAYERS.find((p) => p.id === playerId) || NHL_PLAYERS[0];
  const meta = RARITY_META[rarity];
  return {
    instanceId: `preview-${packId}-${player.id}-${rarity}`,
    playerId: player.id,
    seasonYear: player.seasonYear,
    rarity,
    serialNumber: meta.serialMax ? serialNumber ?? 1 : undefined,
    serialMax: meta.serialMax,
    pulledAt: Date.now(),
    packType: packId,
    value: Math.max(8, Math.round(player.baseValue * meta.multiplier)),
  };
}

export const PackPreviewModal: React.FC<PackPreviewModalProps> = ({
  pack,
  onClose,
  onBuy,
}) => {
  const [poolFilter, setPoolFilter] = useState<PoolFilter>('all');

  const eligibleRarities = useMemo(() => {
    if (!pack) return [];
    return PACK_ELIGIBLE_RARITIES[pack.id];
  }, [pack]);

  const minMult = eligibleRarities.length > 0 ? RARITY_META[eligibleRarities[0]].multiplier : 1;
  const maxMult =
    eligibleRarities.length > 0
      ? RARITY_META[eligibleRarities[eligibleRarities.length - 1]].multiplier
      : 1;

  const sampleCards = useMemo(() => {
    if (!pack) return [];
    return FEATURED_SAMPLE_PLAYERS[pack.id].map((s) =>
      makePreviewCard(s.playerId, s.rarity, pack.id, s.serialNumber)
    );
  }, [pack]);

  const filteredPool = useMemo(() => {
    if (!pack) return [];
    const basePool: NHLPlayer[] =
      pack.id === 'thecup'
        ? NHL_PLAYERS
        : NHL_PLAYERS;
    return basePool.filter((p) => {
      if (poolFilter === 'rookies') return Boolean(p.isRookie);
      if (poolFilter === 'goalies') return p.position === 'G';
      if (poolFilter === 'legends') return Boolean(p.isLegend);
      if (poolFilter === 'stars') return !p.isRookie && !p.isLegend && p.position !== 'G';
      return true;
    });
  }, [pack, poolFilter]);

  if (!pack) return null;

  const oddsRows = PACK_ODDS_BREAKDOWN[pack.id];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${pack.name} Card Preview`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#111927] border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={pack.imagePath}
              alt={pack.name}
              referrerPolicy="no-referrer"
              className="w-12 aspect-[3/4] rounded object-cover border border-slate-800 shrink-0 hidden sm:block"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium" style={{ color: pack.accentColor }}>
                Pack Contents Preview · {pack.guarantee}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white truncate">
                {pack.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close pack preview"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* Featured Chase Pulls */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-bold text-white">
                Featured Pulls & Chase Cards
              </h3>
              <span className="text-xs text-slate-400">
                Sample cards eligible inside {pack.name}
              </span>
            </div>

            <div className="flex flex-wrap justify-center sm:justify-start gap-4 bg-[#0B111A] border border-slate-800 rounded-xl p-4">
              {sampleCards.map((card) => (
                <HockeyCard key={card.instanceId} card={card} size="sm" />
              ))}
            </div>
          </div>

          {/* Rarity Odds & Value Tiers */}
          <div className="space-y-2.5">
            <h3 className="font-display text-xl font-bold text-white">
              Eligible Rarity Odds
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {oddsRows.map((row) => {
                const meta = RARITY_META[row.rarity];
                return (
                  <div
                    key={row.rarity}
                    className="bg-[#0B111A] border border-slate-800 rounded-lg p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate" style={{ color: meta.accentHex }}>
                        {row.rarity}
                      </div>
                      <div className="text-[11px] text-slate-500">{row.slotNote}</div>
                    </div>
                    <div className="font-mono-tabular text-xs font-semibold text-slate-100 shrink-0">
                      {row.probability}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Eligible 64-Player Checklist Preview */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-bold text-white">
                Checklist Pool ({filteredPool.length} Players)
              </h3>
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {(
                  [
                    ['all', 'All (64)'],
                    ['stars', 'Stars'],
                    ['rookies', 'Rookies (12)'],
                    ['goalies', 'Goalies (6)'],
                    ['legends', 'Legends (4)'],
                  ] as Array<[PoolFilter, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPoolFilter(id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      poolFilter === id
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'bg-[#0B111A] text-slate-400 hover:text-slate-100 border border-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {filteredPool
                .slice()
                .sort((a, b) => RARITY_ORDER.length && b.baseValue - a.baseValue)
                .map((player) => {
                  const team = NHL_TEAMS[player.teamCode];
                  const minVal = Math.max(8, Math.round(player.baseValue * minMult));
                  const maxVal = Math.max(8, Math.round(player.baseValue * maxMult));
                  return (
                    <div
                      key={player.id}
                      className="bg-[#0B111A] border border-slate-800/90 rounded-lg px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-white truncate">
                          {player.name}
                          {player.isRookie && (
                            <span className="ml-1.5 text-[10px] text-sky-400">RC</span>
                          )}
                          {player.isLegend && (
                            <span className="ml-1.5 text-[10px] text-amber-400">HOF</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono-tabular">
                          {team.code} · #{player.number} · {player.position} · {player.seasonYear}
                        </div>
                      </div>
                      <div className="font-mono-tabular text-[11px] text-emerald-400 shrink-0">
                        ${minVal.toLocaleString()}–${maxVal.toLocaleString()}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#0B111A]/80 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Pack Price:{' '}
            <strong className="font-mono-tabular text-white">${pack.price.toLocaleString()}</strong>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBuy(pack, false);
              }}
              className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors"
            >
              Buy to Queue
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBuy(pack, true);
              }}
              className="px-5 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors"
            >
              Buy & Rip — ${pack.price.toLocaleString()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
