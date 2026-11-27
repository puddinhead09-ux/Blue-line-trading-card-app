import React, { useEffect, useState } from 'react';
import { Layers, Sparkles, ArrowRight } from 'lucide-react';
import {
  ASSET_PATHS,
  RARITY_META,
  generatePackContents,
  getPackById,
  getPlayerById,
} from '../data/nhlCatalog';
import { CollectedCard, PackId } from '../types/hockey';
import { soundFx } from '../utils/soundFx';
import { HockeyCard } from './HockeyCard';
import { CardInspectorModal } from './CardInspectorModal';

type RipPhase = 'EMPTY' | 'SEALED' | 'TEARING' | 'STACK' | 'SUMMARY';

interface RipTableProps {
  stash: PackId[];
  existingPlayerRarities: Set<string>;
  onCommitPackRip: (packIndex: number, cards: CollectedCard[]) => void;
  onSellCards: (instanceIds: string[]) => void;
  onGoToShop: () => void;
  onGoToBinder: () => void;
}

export const RipTable: React.FC<RipTableProps> = ({
  stash,
  existingPlayerRarities,
  onCommitPackRip,
  onSellCards,
  onGoToShop,
  onGoToBinder,
}) => {
  const [selectedPackIdx, setSelectedPackIdx] = useState(0);
  const [phase, setPhase] = useState<RipPhase>(stash.length > 0 ? 'SEALED' : 'EMPTY');
  const [activePackId, setActivePackId] = useState<PackId | null>(stash[0] ?? null);
  const [tearProgress, setTearProgress] = useState(0);
  const [packCards, setPackCards] = useState<CollectedCard[]>([]);
  const [revealedCount, setRevealedCount] = useState(0);
  const [newKeysInPack, setNewKeysInPack] = useState<Set<string>>(new Set());
  const [soldInSummary, setSoldInSummary] = useState<Set<string>>(new Set());
  const [inspectedCard, setInspectedCard] = useState<CollectedCard | null>(null);
  const [matError, setMatError] = useState(false);

  useEffect(() => {
    if (phase === 'EMPTY' && stash.length > 0) {
      setSelectedPackIdx(0);
      setActivePackId(stash[0]);
      setPhase('SEALED');
      setTearProgress(0);
    }
  }, [stash, phase]);

  const currentPackId = activePackId ?? stash[selectedPackIdx] ?? stash[0] ?? null;
  const packDef = currentPackId ? getPackById(currentPackId) : null;

  const triggerRip = () => {
    if (!currentPackId || phase !== 'SEALED') return;
    soundFx.playFoilRip();
    setPhase('TEARING');

    const generated = generatePackContents(currentPackId);
    const newSet = new Set<string>();
    generated.forEach((c) => {
      const key = `${c.playerId}::${c.rarity}`;
      if (!existingPlayerRarities.has(key)) {
        newSet.add(c.instanceId);
      }
    });

    onCommitPackRip(selectedPackIdx, generated);

    setPackCards(generated);
    setNewKeysInPack(newSet);
    setSoldInSummary(new Set());
    setRevealedCount(0);

    setTimeout(() => {
      setPhase('STACK');
    }, 420);
  };

  const handleTearSlider = (val: number) => {
    setTearProgress(val);
    if (val >= 92 && phase === 'SEALED') {
      triggerRip();
    }
  };

  const revealNextCard = () => {
    if (phase !== 'STACK') return;
    if (revealedCount < packCards.length) {
      const nextCard = packCards[revealedCount];
      soundFx.playCardFlip(nextCard.rarity);
      const nextCount = revealedCount + 1;
      setRevealedCount(nextCount);
      if (nextCount >= packCards.length) {
        setTimeout(() => setPhase('SUMMARY'), 380);
      }
    }
  };

  const revealAllCards = () => {
    if (phase !== 'STACK') return;
    const bestCard = packCards[packCards.length - 1];
    if (bestCard) {
      soundFx.playCardFlip(bestCard.rarity);
    }
    setRevealedCount(packCards.length);
    setPhase('SUMMARY');
  };

  const resetForNextPack = (idx: number) => {
    if (stash.length === 0) {
      setPhase('EMPTY');
      setActivePackId(null);
      return;
    }
    const safeIdx = Math.min(idx, stash.length - 1);
    setSelectedPackIdx(safeIdx);
    setActivePackId(stash[safeIdx]);
    setTearProgress(0);
    setPackCards([]);
    setRevealedCount(0);
    setPhase('SEALED');
  };

  const handleSellNonHitsInPack = () => {
    const toSell = packCards
      .filter((c) => !soldInSummary.has(c.instanceId) && !c.locked && !RARITY_META[c.rarity].isHit)
      .map((c) => c.instanceId);
    if (toSell.length === 0) return;
    onSellCards(toSell);
    soundFx.playCoinChime();
    setSoldInSummary((prev) => {
      const next = new Set(prev);
      toSell.forEach((id) => next.add(id));
      return next;
    });
  };

  const totalPackValue = packCards.reduce((sum, c) => sum + c.value, 0);
  const netDelta = packDef ? totalPackValue - packDef.price : 0;
  const nonHitSellTotal = packCards
    .filter((c) => !soldInSummary.has(c.instanceId) && !c.locked && !RARITY_META[c.rarity].isHit)
    .reduce((sum, c) => sum + c.value, 0);

  const nextHiddenCard = packCards[revealedCount];
  const nextIsHit = nextHiddenCard ? RARITY_META[nextHiddenCard.rarity].isHit : false;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Pack Stash Queue Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#121B29] border border-slate-800 rounded-xl px-5 py-3.5">
        <div className="flex items-center gap-3 overflow-x-auto">
          <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
            Pack Queue ({stash.length})
          </span>
          {stash.length === 0 ? (
            <span className="text-xs text-slate-500">No sealed packs queued</span>
          ) : (
            <div className="flex items-center gap-2">
              {stash.map((pid, idx) => {
                const def = getPackById(pid);
                const isSelected = phase === 'SEALED' && idx === selectedPackIdx;
                return (
                  <button
                    key={`${pid}-${idx}`}
                    type="button"
                    disabled={phase === 'TEARING' || phase === 'STACK'}
                    onClick={() => resetForNextPack(idx)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {def.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onGoToShop}
          className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap shrink-0"
        >
          Buy More Packs
        </button>
      </div>

      {/* Breaker Mat Stage */}
      <section className="relative min-h-[540px] rounded-xl border border-slate-800 overflow-hidden flex flex-col justify-between p-6 sm:p-8 bg-[#0C131F]">
        {/* Mat Surface Background */}
        {!matError && (
          <img
            src={ASSET_PATHS.breakerMat}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setMatError(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B111A]/65 via-transparent to-[#0B111A]/85 pointer-events-none" />

        {/* EMPTY STATE */}
        {phase === 'EMPTY' && (
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center max-w-md mx-auto gap-4">
            <Layers className="w-10 h-10 text-slate-500" />
            <h1 className="font-display text-3xl font-bold text-white">
              Your Breaker Mat Is Clear
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Grab a Series 1 Retail Pack, Master Hobby Pack, or Cup Tin from the Hobby Counter to start ripping.
            </p>
            <button
              type="button"
              onClick={onGoToShop}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
            >
              Visit Pack Shop
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* SEALED & TEARING STATES */}
        {(phase === 'SEALED' || phase === 'TEARING') && packDef && (
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6">
            <div className="text-center">
              <p className="text-xs text-slate-400">{packDef.guarantee}</p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
                {packDef.name}
              </h1>
            </div>

            {/* Interactive Sealed Pack */}
            <div
              className={`relative w-56 sm:w-64 aspect-[3/4] rounded-xl overflow-hidden shadow-2xl border border-white/15 transition-all duration-300 ${
                phase === 'TEARING' ? 'scale-105 opacity-0 -translate-y-4' : 'scale-100 opacity-100'
              }`}
            >
              <img
                src={packDef.imagePath}
                alt={packDef.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Foil Tear Line Indicator */}
              <div
                className="absolute top-6 left-0 right-0 h-1 bg-sky-400/90 shadow-[0_0_12px_rgba(56,189,248,0.9)] transition-all duration-75"
                style={{ width: `${tearProgress}%` }}
              />
            </div>

            {/* Slide-to-Rip OR Instant Button */}
            <div className="w-full max-w-xs space-y-3">
              <div className="bg-[#121B29]/95 border border-slate-700/80 rounded-lg p-3">
                <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1.5">
                  <span>Slide across top foil to rip</span>
                  <span className="font-mono-tabular text-sky-400">{tearProgress}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={tearProgress}
                  onChange={(e) => handleTearSlider(Number(e.target.value))}
                  aria-label="Slide to rip foil pack"
                  className="w-full accent-sky-400 cursor-grab active:cursor-grabbing h-2 bg-slate-800 rounded-lg"
                />
              </div>

              <button
                type="button"
                onClick={triggerRip}
                className="w-full py-3 text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                Rip Foil Pack
              </button>
            </div>
          </div>
        )}

        {/* STACK SLOW-ROLL REVEAL STATE */}
        {phase === 'STACK' && (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">{packDef?.name}</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Card {Math.min(revealedCount + 1, packCards.length)} of {packCards.length}
                </h2>
              </div>
              <button
                type="button"
                onClick={revealAllCards}
                className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Reveal All Remaining
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left: Face-Down Interactive Stack */}
              <div className="lg:col-span-5 flex flex-col items-center gap-4">
                <button
                  type="button"
                  onClick={revealNextCard}
                  className="group relative w-56 sm:w-64 aspect-[5/7] rounded-xl focus-visible:outline-2 focus-visible:outline-sky-400"
                  aria-label="Reveal next card"
                >
                  {/* Stack shadow layers */}
                  {packCards.length - revealedCount > 2 && (
                    <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-xl bg-slate-800 border border-slate-700" />
                  )}
                  {packCards.length - revealedCount > 1 && (
                    <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-xl bg-slate-850 border border-slate-700" />
                  )}

                  {/* Top Card Back */}
                  <div
                    className={`relative w-full h-full rounded-xl bg-gradient-to-br from-[#0F1B2E] via-[#132238] to-[#09101C] border-2 flex flex-col items-center justify-center p-6 transition-transform duration-200 group-hover:-translate-y-1.5 group-active:scale-[0.98] shadow-2xl ${
                      nextIsHit
                        ? 'border-amber-400/80 shadow-[0_0_28px_rgba(251,191,36,0.28)]'
                        : 'border-slate-600'
                    }`}
                  >
                    <div className="w-full h-full border border-slate-700/80 rounded-lg flex flex-col items-center justify-center gap-3 p-4">
                      <span className="font-display text-2xl font-bold tracking-wider text-white">
                        Blue Line
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {nextIsHit ? 'Foil Hit Edge Detected' : 'NHL Collector Series'}
                      </span>
                      <span className="mt-2 px-3 py-1.5 text-xs font-semibold bg-sky-500 text-slate-950 rounded-md">
                        Click to Reveal
                      </span>
                    </div>
                  </div>
                </button>
              </div>

              {/* Right: Revealed Cards Tray */}
              <div className="lg:col-span-7">
                {revealedCount === 0 ? (
                  <div className="border border-dashed border-slate-700/80 rounded-xl p-10 text-center text-sm text-slate-400">
                    Click the top card on the stack to peel and reveal your first pull.
                  </div>
                ) : (
                  <div className="flex flex-wrap justify-center lg:justify-start gap-4">
                    {packCards.slice(0, revealedCount).map((card) => (
                      <div
                        key={card.instanceId}
                        className="animate-[fadeIn_220ms_ease-out]"
                      >
                        <HockeyCard
                          card={card}
                          size="sm"
                          isNew={newKeysInPack.has(card.instanceId)}
                          onClick={() => setInspectedCard(card)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PACK SUMMARY STATE */}
        {phase === 'SUMMARY' && (
          <div className="relative z-10 flex-1 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  Pack Rip Complete · {packDef?.name}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
                  Pulled {packCards.length} Cards ·{' '}
                  <span className="font-mono-tabular text-emerald-400">
                    ${totalPackValue.toLocaleString()}
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-1 font-mono-tabular">
                  Pack Cost ${packDef?.price.toLocaleString()} · Net{' '}
                  <span className={netDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {netDelta >= 0 ? `+$${netDelta.toLocaleString()}` : `-$${Math.abs(netDelta).toLocaleString()}`}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {nonHitSellTotal > 0 && (
                  <button
                    type="button"
                    onClick={handleSellNonHitsInPack}
                    className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Quick-Sell Base/Canvas (${nonHitSellTotal.toLocaleString()})
                  </button>
                )}
                {stash.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => resetForNextPack(0)}
                    className="px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Rip Next Pack ({stash.length} left)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onGoToShop}
                    className="px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Buy Another Pack
                  </button>
                )}
                <button
                  type="button"
                  onClick={onGoToBinder}
                  className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors whitespace-nowrap"
                >
                  Open Binder
                </button>
              </div>
            </div>

            {/* Summary Card Grid */}
            <div className="flex flex-wrap justify-center gap-5 py-2">
              {packCards.map((card) => {
                const sold = soldInSummary.has(card.instanceId);
                const player = getPlayerById(card.playerId);
                return (
                  <div
                    key={card.instanceId}
                    className={`flex flex-col items-center gap-1.5 transition-opacity ${
                      sold ? 'opacity-35 pointer-events-none' : ''
                    }`}
                  >
                    <HockeyCard
                      card={card}
                      size="md"
                      isNew={newKeysInPack.has(card.instanceId)}
                      onClick={() => !sold && setInspectedCard(card)}
                    />
                    {sold && (
                      <span className="text-[11px] font-mono-tabular text-slate-400">
                        Sold {player.name}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <CardInspectorModal
        card={inspectedCard}
        onClose={() => setInspectedCard(null)}
      />
    </main>
  );
};
