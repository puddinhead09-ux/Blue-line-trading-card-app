import React, { useMemo, useState } from 'react';
import { Lock, Search, DollarSign, LayoutGrid, Table as TableIcon, CheckSquare } from 'lucide-react';
import {
  NHL_PLAYERS,
  NHL_TEAMS,
  RARITY_META,
  RARITY_ORDER,
  SEASON_YEARS,
  getPlayerById,
} from '../data/nhlCatalog';
import { CollectedCard, RarityTier } from '../types/hockey';
import { HockeyCard } from './HockeyCard';
import { CardInspectorModal } from './CardInspectorModal';

type BinderMode = 'vault' | 'table' | 'checklist';
type SortOption = 'value-desc' | 'rarity-desc' | 'newest' | 'card-num';

interface BinderViewProps {
  cards: CollectedCard[];
  onSellCards: (instanceIds: string[]) => void;
  onToggleLock: (instanceId: string) => void;
  onGoToShop: () => void;
}

export const BinderView: React.FC<BinderViewProps> = ({
  cards,
  onSellCards,
  onToggleLock,
  onGoToShop,
}) => {
  const [mode, setMode] = useState<BinderMode>('vault');
  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState<'ALL' | RarityTier>('ALL');
  const [teamFilter, setTeamFilter] = useState<string>('ALL');
  const [seasonFilter, setSeasonFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('value-desc');
  const [inspectedCard, setInspectedCard] = useState<CollectedCard | null>(null);

  const uniqueOwnedIds = useMemo(() => new Set(cards.map((c) => c.playerId)), [cards]);
  const totalVaultValue = useMemo(() => cards.reduce((s, c) => s + c.value, 0), [cards]);

  // Compute sellable duplicates (keep highest-value copy per playerId+rarity, exclude locked)
  const duplicateIds = useMemo(() => {
    const groups = new Map<string, CollectedCard[]>();
    cards.forEach((c) => {
      const key = `${c.playerId}::${c.rarity}`;
      const list = groups.get(key) || [];
      list.push(c);
      groups.set(key, list);
    });

    const dupes: string[] = [];
    groups.forEach((list) => {
      if (list.length <= 1) return;
      const sorted = [...list].sort((a, b) => b.value - a.value);
      sorted.slice(1).forEach((c) => {
        if (!c.locked && !c.tradeId) dupes.push(c.instanceId);
      });
    });
    return dupes;
  }, [cards]);

  const duplicateValue = useMemo(() => {
    const dupeSet = new Set(duplicateIds);
    return cards.filter((c) => dupeSet.has(c.instanceId)).reduce((s, c) => s + c.value, 0);
  }, [cards, duplicateIds]);

  const teamOptions = useMemo(() => {
    return Object.values(NHL_TEAMS).sort((a, b) => a.city.localeCompare(b.city));
  }, []);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = cards.filter((c) => {
      const p = getPlayerById(c.playerId);
      const t = NHL_TEAMS[p.teamCode];
      if (rarityFilter !== 'ALL' && c.rarity !== rarityFilter) return false;
      if (teamFilter !== 'ALL' && p.teamCode !== teamFilter) return false;
      if (seasonFilter !== 'ALL' && c.seasonYear !== seasonFilter) return false;
      if (q) {
        const hay = `${p.name} ${t.city} ${t.name} ${t.code} ${c.seasonYear} ${c.rarity}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'value-desc') return b.value - a.value;
      if (sortBy === 'rarity-desc') {
        const diff = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
        return diff !== 0 ? diff : b.value - a.value;
      }
      if (sortBy === 'newest') return b.pulledAt - a.pulledAt;
      return getPlayerById(a.playerId).cardNumber - getPlayerById(b.playerId).cardNumber;
    });
  }, [cards, search, rarityFilter, teamFilter, seasonFilter, sortBy]);

  const filteredChecklist = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NHL_PLAYERS.filter((p) => {
      const t = NHL_TEAMS[p.teamCode];
      if (teamFilter !== 'ALL' && p.teamCode !== teamFilter) return false;
      if (seasonFilter !== 'ALL' && p.seasonYear !== seasonFilter) return false;
      if (q) {
        const hay = `${p.name} ${t.city} ${t.name} ${t.code} ${p.seasonYear}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, teamFilter, seasonFilter]);

  const handleBulkSellDuplicates = () => {
    if (duplicateIds.length === 0) return;
    onSellCards(duplicateIds);
  };

  const activeInspected = useMemo(() => {
    if (!inspectedCard) return null;
    return cards.find((c) => c.instanceId === inspectedCard.instanceId) || null;
  }, [cards, inspectedCard]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Summary */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs text-slate-400">
            Digital Card Library · {cards.length} Total Cards ·{' '}
            <span className="font-mono-tabular text-sky-400">
              {uniqueOwnedIds.size}/{NHL_PLAYERS.length} Master Set
            </span>
          </p>
          <h1 className="font-display text-4xl font-bold text-white mt-1">
            Collector Binder
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right mr-2">
            <div className="text-[11px] text-slate-400">Vault Valuation</div>
            <div className="font-mono-tabular text-xl font-semibold text-emerald-400">
              ${totalVaultValue.toLocaleString()}
            </div>
          </div>

          {duplicateIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkSellDuplicates}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <DollarSign className="w-3.5 h-3.5" />
              Sell {duplicateIds.length} Dupes (${duplicateValue.toLocaleString()})
            </button>
          )}
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="bg-[#121B29] border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* View Mode Segmented Switch */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#0B111A] border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('vault')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'vault' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Card Grid
            </button>
            <button
              type="button"
              onClick={() => setMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'table' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              Catalog Table
            </button>
            <button
              type="button"
              onClick={() => setMode('checklist')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'checklist' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              64-Set Checklist
            </button>
          </div>

          {/* Search & Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player, team, season..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#0B111A] border border-slate-800 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              aria-label="Filter by NHL team"
              className="px-3 py-2 text-xs bg-[#0B111A] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All Teams</option>
              {teamOptions.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.city} {t.name}
                </option>
              ))}
            </select>

            <select
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value)}
              aria-label="Filter by season year"
              className="px-3 py-2 text-xs bg-[#0B111A] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All Seasons</option>
              {SEASON_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            {mode !== 'checklist' && (
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort cards"
                className="px-3 py-2 text-xs bg-[#0B111A] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-sky-500"
              >
                <option value="value-desc">Highest Value</option>
                <option value="rarity-desc">Highest Rarity</option>
                <option value="newest">Most Recent Pull</option>
                <option value="card-num">Set Card #</option>
              </select>
            )}
          </div>
        </div>

        {/* Rarity Filter Tabs */}
        {mode !== 'checklist' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
            <button
              type="button"
              onClick={() => setRarityFilter('ALL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                rarityFilter === 'ALL'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'bg-[#0B111A] text-slate-400 hover:text-slate-100 border border-slate-800'
              }`}
            >
              All ({cards.length})
            </button>
            {RARITY_ORDER.map((r) => {
              const count = cards.filter((c) => c.rarity === r).length;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRarityFilter(r)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    rarityFilter === r
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-[#0B111A] text-slate-400 hover:text-slate-100 border border-slate-800'
                  }`}
                >
                  {r} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* CONTENT AREA */}
      {mode !== 'checklist' && cards.length === 0 ? (
        <div className="bg-[#121B29] border border-slate-800 rounded-xl p-12 text-center space-y-3">
          <h2 className="font-display text-2xl font-bold text-white">
            Your Digital Binder Is Empty
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Buy a pack at the Hobby Counter or browse the Trading Block to start filling your collection.
          </p>
          <button
            type="button"
            onClick={onGoToShop}
            className="mt-2 px-5 py-2.5 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors"
          >
            Go to Pack Shop
          </button>
        </div>
      ) : mode === 'vault' ? (
        filteredCards.length === 0 ? (
          <div className="bg-[#121B29] border border-slate-800 rounded-xl p-10 text-center text-sm text-slate-400">
            No cards match the active filters.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 justify-items-center">
            {filteredCards.map((card) => (
              <HockeyCard
                key={card.instanceId}
                card={card}
                size="sm"
                onClick={() => setInspectedCard(card)}
              />
            ))}
          </div>
        )
      ) : mode === 'table' ? (
        <div className="bg-[#121B29] border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B111A] border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-medium">Card #</th>
                  <th className="py-3 px-4 font-medium">Player Name</th>
                  <th className="py-3 px-4 font-medium">Team</th>
                  <th className="py-3 px-4 font-medium">Season Year</th>
                  <th className="py-3 px-4 font-medium">Rarity</th>
                  <th className="py-3 px-4 font-medium">Serial</th>
                  <th className="py-3 px-4 font-medium text-right">Value</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredCards.map((card) => {
                  const player = getPlayerById(card.playerId);
                  const team = NHL_TEAMS[player.teamCode];
                  const meta = RARITY_META[card.rarity];
                  return (
                    <tr
                      key={card.instanceId}
                      onClick={() => setInspectedCard(card)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-tabular text-slate-400">
                        #{String(player.cardNumber).padStart(3, '0')}
                      </td>
                      <td className="py-3 px-4 font-medium text-white">
                        {player.name}
                        {card.locked && (
                          <Lock className="inline w-3 h-3 text-amber-400 ml-1.5 -mt-0.5" />
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {team.city} {team.name}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-300">
                        {card.seasonYear}
                      </td>
                      <td className="py-3 px-4 font-medium" style={{ color: meta.accentHex }}>
                        {card.rarity}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-300">
                        {card.serialNumber && card.serialMax
                          ? `${card.serialNumber}/${card.serialMax}`
                          : 'Open'}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-right font-semibold text-emerald-400">
                        ${card.value.toLocaleString()}
                      </td>
                      <td
                        className="py-3 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          disabled={Boolean(card.locked || card.tradeId)}
                          onClick={() => onSellCards([card.instanceId])}
                          className="text-rose-400 hover:text-rose-300 disabled:text-slate-600 font-medium"
                        >
                          {card.tradeId ? 'In Trade' : card.locked ? 'Locked' : 'Sell'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* 64-Player Master Checklist */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {filteredChecklist.map((p) => {
            const team = NHL_TEAMS[p.teamCode];
            const ownedCopies = cards.filter((c) => c.playerId === p.id);
            const bestCopy = ownedCopies.sort((a, b) => b.value - a.value)[0];
            return (
              <div
                key={p.id}
                onClick={() => bestCopy && setInspectedCard(bestCopy)}
                className={`p-3.5 rounded-xl border transition-colors ${
                  bestCopy
                    ? 'bg-[#121B29] border-slate-700 hover:border-sky-500/60 cursor-pointer'
                    : 'bg-[#0E1520] border-slate-800/70 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono-tabular">
                    #{String(p.cardNumber).padStart(3, '0')} · {p.seasonYear}
                  </span>
                  <span className="font-mono-tabular">
                    {bestCopy ? `${ownedCopies.length} Owned` : 'Missing'}
                  </span>
                </div>
                <div className="font-display text-lg font-bold text-white mt-1 truncate">
                  {p.name}
                </div>
                <div className="text-xs text-slate-400 flex items-center justify-between mt-0.5">
                  <span>
                    {team.code} · #{p.number} · {p.position}
                  </span>
                  {bestCopy && (
                    <span className="font-mono-tabular text-emerald-400">
                      ${bestCopy.value.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CardInspectorModal
        card={activeInspected}
        onClose={() => setInspectedCard(null)}
        onSell={(id) => onSellCards([id])}
        onToggleLock={onToggleLock}
      />
    </main>
  );
};
