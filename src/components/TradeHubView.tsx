import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Plus, Search, X } from 'lucide-react';
import {
  NHL_PLAYERS,
  NHL_TEAMS,
  RARITY_META,
  RARITY_ORDER,
  getPlayerById,
} from '../data/nhlCatalog';
import {
  CollectedCard,
  PlatformTrade,
  RarityTier,
  TradeCardSnapshot,
} from '../types/hockey';
import { HockeyCard } from './HockeyCard';
import { CardInspectorModal } from './CardInspectorModal';
import { TradeUpView } from './TradeUpView';

type TradeSection = 'p2p' | 'forge';
type TradeFilter = 'open' | 'match' | 'mine' | 'history';

interface TradeHubViewProps {
  currentUid: string;
  cards: CollectedCard[];
  trades: PlatformTrade[];
  onCreateTrade: (
    offeredCard: CollectedCard,
    requestedPlayerId: string,
    requestedMinRarity: RarityTier,
    note?: string
  ) => Promise<void>;
  onCancelTrade: (trade: PlatformTrade) => Promise<void>;
  onAcceptTrade: (trade: PlatformTrade, myCard: CollectedCard) => Promise<void>;
  onTradeUp: (consumedIds: string[], forgedCard: CollectedCard) => void;
  onGoToShop: () => void;
}

function snapshotToCollected(snap: TradeCardSnapshot): CollectedCard {
  return {
    ...snap,
    locked: false,
  };
}

export const TradeHubView: React.FC<TradeHubViewProps> = ({
  currentUid,
  cards,
  trades,
  onCreateTrade,
  onCancelTrade,
  onAcceptTrade,
  onTradeUp,
  onGoToShop,
}) => {
  const [section, setSection] = useState<TradeSection>('p2p');
  const [filter, setFilter] = useState<TradeFilter>('open');
  const [search, setSearch] = useState('');
  const [postOpen, setPostOpen] = useState(false);

  // Create offer modal state
  const [selectedCardId, setSelectedCardId] = useState('');
  const [wantPlayerId, setWantPlayerId] = useState('ANY');
  const [wantMinRarity, setWantMinRarity] = useState<RarityTier>('Base');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Accept modal state
  const [acceptTarget, setAcceptTarget] = useState<PlatformTrade | null>(null);
  const [swapCardId, setSwapCardId] = useState('');

  const [inspectedCard, setInspectedCard] = useState<CollectedCard | null>(null);

  const tradeableMyCards = useMemo(() => {
    return cards
      .filter((c) => !c.locked && !c.tradeId)
      .sort((a, b) => b.value - a.value);
  }, [cards]);

  const sortedPlayers = useMemo(() => {
    return [...NHL_PLAYERS].sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const getMatchingCardsForTrade = (trade: PlatformTrade): CollectedCard[] => {
    const minIdx = RARITY_ORDER.indexOf(trade.requestedMinRarity);
    return tradeableMyCards.filter((c) => {
      const playerOk =
        trade.requestedPlayerId === 'ANY' || c.playerId === trade.requestedPlayerId;
      const rarityOk = RARITY_ORDER.indexOf(c.rarity) >= minIdx;
      return playerOk && rarityOk;
    });
  };

  const filteredTrades = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trades.filter((t) => {
      if (filter === 'open' && t.status !== 'open') return false;
      if (filter === 'mine' && t.creatorId !== currentUid) return false;
      if (filter === 'history' && t.status !== 'completed') return false;
      if (filter === 'match') {
        if (t.status !== 'open' || t.creatorId === currentUid) return false;
        if (getMatchingCardsForTrade(t).length === 0) return false;
      }

      if (q) {
        const offeredPlayer = getPlayerById(t.offeredCard.playerId);
        const offeredTeam = NHL_TEAMS[offeredPlayer.teamCode];
        const wantName =
          t.requestedPlayerId === 'ANY' ? 'any player' : getPlayerById(t.requestedPlayerId).name;
        const hay = `${offeredPlayer.name} ${offeredTeam.city} ${offeredTeam.name} ${t.offeredCard.rarity} ${t.creatorName} ${wantName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [trades, filter, search, currentUid, tradeableMyCards]);

  const handleOpenPost = () => {
    setError(null);
    setSelectedCardId(tradeableMyCards[0]?.instanceId || '');
    setWantPlayerId('ANY');
    setWantMinRarity('Base');
    setNote('');
    setPostOpen(true);
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const chosen = tradeableMyCards.find((c) => c.instanceId === selectedCardId);
    if (!chosen) {
      setError('Select an unlocked card from your Binder to offer.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateTrade(chosen, wantPlayerId, wantMinRarity, note.trim() || undefined);
      setPostOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to post trade.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenAccept = (trade: PlatformTrade) => {
    const matches = getMatchingCardsForTrade(trade);
    setError(null);
    setAcceptTarget(trade);
    setSwapCardId(matches[0]?.instanceId || '');
  };

  const handleConfirmAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTarget) return;
    const chosen = tradeableMyCards.find((c) => c.instanceId === swapCardId);
    if (!chosen) {
      setError('Select a matching card from your Binder to complete the swap.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onAcceptTrade(acceptTarget, chosen);
      setAcceptTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete trade.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-2">
      {/* Sub-mode switcher: Platform Trading Block vs 5-for-1 Forge */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#121B29] border border-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSection('p2p')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              section === 'p2p'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Platform Trading Block
          </button>
          <button
            type="button"
            onClick={() => setSection('forge')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              section === 'forge'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            5-for-1 Trade-Up Forge
          </button>
        </div>
      </div>

      {section === 'forge' ? (
        <TradeUpView cards={cards} onTradeUp={onTradeUp} />
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          <div className="border-b border-slate-800 pb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400">
                Peer-to-Peer NHL Card Exchange · Instant Atomic Swaps
              </p>
              <h1 className="font-display text-4xl font-bold text-white mt-1">
                Trading Block
              </h1>
            </div>

            <button
              type="button"
              onClick={handleOpenPost}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Post Trade Offer
            </button>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="bg-[#121B29] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  ['open', 'Open Offers'],
                  ['match', 'Matches My Binder'],
                  ['mine', 'My Offers'],
                  ['history', 'Completed Swaps'],
                ] as Array<[TradeFilter, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === id
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-[#0B111A] text-slate-400 hover:text-slate-100 border border-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[220px] flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player, team, collector..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#0B111A] border border-slate-800 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Trade Listings Grid */}
          {filteredTrades.length === 0 ? (
            <div className="bg-[#121B29] border border-slate-800 rounded-xl p-12 text-center space-y-3">
              <ArrowLeftRight className="w-9 h-9 text-slate-500 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-white">
                {filter === 'match'
                  ? 'No Open Offers Match Your Unlocked Cards Yet'
                  : 'No Trade Listings Found'}
              </h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Post one of your pulled NHL cards to the Trading Block or rip more packs to build trade inventory.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                {tradeableMyCards.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleOpenPost}
                    className="px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors"
                  >
                    Post First Offer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onGoToShop}
                    className="px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors"
                  >
                    Visit Pack Shop
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredTrades.map((trade) => {
                const offeredPlayer = getPlayerById(trade.offeredCard.playerId);
                const wantName =
                  trade.requestedPlayerId === 'ANY'
                    ? 'Any NHL Player'
                    : getPlayerById(trade.requestedPlayerId).name;
                const isMine = trade.creatorId === currentUid;
                const matchingCards =
                  trade.status === 'open' && !isMine ? getMatchingCardsForTrade(trade) : [];
                const displayCard = snapshotToCollected(trade.offeredCard);

                return (
                  <article
                    key={trade.id}
                    className="bg-[#121B29]/95 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row gap-5"
                  >
                    <div className="shrink-0 mx-auto sm:mx-0">
                      <HockeyCard
                        card={displayCard}
                        size="sm"
                        onClick={() => setInspectedCard(displayCard)}
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-400 truncate">
                            Offered by{' '}
                            <strong className="text-slate-100 font-medium">
                              {isMine ? `${trade.creatorName} (You)` : trade.creatorName}
                            </strong>
                          </span>
                          <span
                            className={`font-mono-tabular text-[11px] font-semibold ${
                              trade.status === 'open'
                                ? 'text-sky-400'
                                : trade.status === 'completed'
                                  ? 'text-emerald-400'
                                  : 'text-slate-500'
                            }`}
                          >
                            {trade.status === 'open'
                              ? 'Open'
                              : trade.status === 'completed'
                                ? 'Completed'
                                : 'Cancelled'}
                          </span>
                        </div>

                        <div>
                          <h2 className="font-display text-2xl font-bold text-white leading-tight truncate">
                            {offeredPlayer.name}
                          </h2>
                          <p
                            className="text-xs font-medium mt-0.5"
                            style={{ color: RARITY_META[trade.offeredCard.rarity].accentHex }}
                          >
                            {trade.offeredCard.rarity} · Est. $
                            {trade.offeredCard.value.toLocaleString()}
                          </p>
                        </div>

                        <div className="bg-[#0B111A] border border-slate-800 rounded-lg p-3 text-xs space-y-1">
                          <div className="text-[11px] text-slate-400">Seeking in Return</div>
                          <div className="font-medium text-slate-100">
                            {wantName}{' '}
                            <span className="text-slate-400">·</span>{' '}
                            <span
                              style={{ color: RARITY_META[trade.requestedMinRarity].accentHex }}
                            >
                              {trade.requestedMinRarity}+
                            </span>
                          </div>
                          {trade.note && (
                            <p className="text-[11px] text-slate-400 italic pt-1">
                              “{trade.note}”
                            </p>
                          )}
                        </div>

                        {trade.status === 'completed' && trade.receivedCard && (
                          <div className="flex items-center gap-2 text-[11px] text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              Swapped with {trade.acceptedByName} for{' '}
                              {getPlayerById(trade.receivedCard.playerId).name} (
                              {trade.receivedCard.rarity})
                            </span>
                          </div>
                        )}
                      </div>

                      {trade.status === 'open' && (
                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-end gap-2">
                          {isMine ? (
                            <button
                              type="button"
                              onClick={() => onCancelTrade(trade)}
                              className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-rose-600/80 text-slate-100 rounded-lg transition-colors"
                            >
                              Cancel Offer
                            </button>
                          ) : matchingCards.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => handleOpenAccept(trade)}
                              className="w-full py-2.5 px-4 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors"
                            >
                              Accept & Swap ({matchingCards.length} Match
                              {matchingCards.length === 1 ? '' : 'es'})
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-500">
                              Requires unlocked {wantName} ({trade.requestedMinRarity}+)
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* Post Trade Offer Modal */}
      {postOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Post Trade Offer"
          onClick={() => setPostOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#111927] border border-slate-800 rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">
                Post Card to Trading Block
              </h2>
              <button
                type="button"
                onClick={() => setPostOpen(false)}
                aria-label="Close post trade modal"
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostSubmit} className="p-5 space-y-4">
              {tradeableMyCards.length === 0 ? (
                <p className="text-xs text-slate-400">
                  You have no unlocked cards available to list. Unlock a card in your Binder or rip a pack first.
                </p>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Card You Are Offering
                    </label>
                    <select
                      value={selectedCardId}
                      onChange={(e) => setSelectedCardId(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-sky-400"
                    >
                      {tradeableMyCards.map((c) => {
                        const p = getPlayerById(c.playerId);
                        const serial =
                          c.serialNumber && c.serialMax
                            ? ` #${c.serialNumber}/${c.serialMax}`
                            : '';
                        return (
                          <option key={c.instanceId} value={c.instanceId}>
                            {p.name} — {c.rarity}
                            {serial} (${c.value.toLocaleString()})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Requested Player
                      </label>
                      <select
                        value={wantPlayerId}
                        onChange={(e) => setWantPlayerId(e.target.value)}
                        className="w-full px-3 py-2.5 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-sky-400"
                      >
                        <option value="ANY">Any NHL Player</option>
                        {sortedPlayers.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.teamCode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Minimum Rarity
                      </label>
                      <select
                        value={wantMinRarity}
                        onChange={(e) => setWantMinRarity(e.target.value as RarityTier)}
                        className="w-full px-3 py-2.5 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-sky-400"
                      >
                        {RARITY_ORDER.map((r) => (
                          <option key={r} value={r}>
                            {r} or higher
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Trade Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={120}
                      placeholder="Looking for Oilers or Young Ice rookies..."
                      className="w-full px-3.5 py-2.5 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </>
              )}

              {error && (
                <p className="text-xs text-rose-400 font-medium" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPostOpen(false)}
                  className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                {tradeableMyCards.length > 0 && (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 text-slate-950 rounded-lg"
                  >
                    {submitting ? 'Listing...' : 'List Card for Trade'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Accept & Swap Confirmation Modal */}
      {acceptTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Accept Trade Swap"
          onClick={() => setAcceptTarget(null)}
        >
          <div
            className="w-full max-w-lg bg-[#111927] border border-slate-800 rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">
                Confirm Atomic Card Swap
              </h2>
              <button
                type="button"
                onClick={() => setAcceptTarget(null)}
                aria-label="Close swap modal"
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAccept} className="p-5 space-y-4">
              <div className="bg-[#0B111A] border border-slate-800 rounded-lg p-3.5 text-xs">
                <div className="text-slate-400">You Will Receive</div>
                <div className="font-semibold text-white text-sm mt-0.5">
                  {getPlayerById(acceptTarget.offeredCard.playerId).name} —{' '}
                  <span style={{ color: RARITY_META[acceptTarget.offeredCard.rarity].accentHex }}>
                    {acceptTarget.offeredCard.rarity}
                  </span>{' '}
                  (${acceptTarget.offeredCard.value.toLocaleString()})
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Select Your Card to Trade
                </label>
                <select
                  value={swapCardId}
                  onChange={(e) => setSwapCardId(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-[#0B111A] border border-slate-700 rounded-lg text-white focus:outline-none focus:border-sky-400"
                >
                  {getMatchingCardsForTrade(acceptTarget).map((c) => {
                    const p = getPlayerById(c.playerId);
                    return (
                      <option key={c.instanceId} value={c.instanceId}>
                        {p.name} — {c.rarity} (${c.value.toLocaleString()})
                      </option>
                    );
                  })}
                </select>
              </div>

              {error && (
                <p className="text-xs text-rose-400 font-medium" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAcceptTarget(null)}
                  className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 text-slate-950 rounded-lg"
                >
                  {submitting ? 'Swapping...' : 'Confirm & Swap Cards'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CardInspectorModal
        card={inspectedCard}
        onClose={() => setInspectedCard(null)}
      />
    </div>
  );
};
