import React, { useState } from 'react';
import { Lock, Unlock, RotateCw, X, DollarSign } from 'lucide-react';
import { CollectedCard } from '../types/hockey';
import { NHL_TEAMS, getPackById, getPlayerById } from '../data/nhlCatalog';
import { HockeyCard } from './HockeyCard';

interface CardInspectorModalProps {
  card: CollectedCard | null;
  onClose: () => void;
  onSell?: (instanceId: string) => void;
  onToggleLock?: (instanceId: string) => void;
}

export const CardInspectorModal: React.FC<CardInspectorModalProps> = ({
  card,
  onClose,
  onSell,
  onToggleLock,
}) => {
  const [flipped, setFlipped] = useState(false);

  if (!card) return null;

  const player = getPlayerById(card.playerId);
  const team = NHL_TEAMS[player.teamCode];
  const pack = getPackById(card.packType);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Inspect ${player.name} card`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#111927] border border-slate-800 rounded-xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: 3D Card Showcase */}
        <div className="bg-[#0B111A] p-6 sm:p-8 flex flex-col items-center justify-center gap-4 border-b md:border-b-0 md:border-r border-slate-800">
          <HockeyCard
            card={card}
            size="lg"
            flipped={flipped}
            interactiveTilt
            onClick={() => setFlipped((f) => !f)}
            showValue={false}
          />
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <RotateCw className="w-3.5 h-3.5" />
            {flipped ? 'Show Card Front' : 'Flip for Stats & Back'}
          </button>
        </div>

        {/* Right: Metadata & Actions */}
        <div className="p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">
                  {team.city} {team.name} · #{player.number} · {player.position}
                </p>
                <h2 className="font-display text-3xl font-bold text-white mt-1 leading-tight">
                  {player.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3 border-t border-slate-800 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Rarity Tier</span>
                <span className="font-medium text-slate-100">{card.rarity}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Season Year</span>
                <span className="font-mono-tabular text-slate-100">{card.seasonYear}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Card Number</span>
                <span className="font-mono-tabular text-slate-100">
                  #{String(player.cardNumber).padStart(3, '0')} / 064
                </span>
              </div>
              {card.serialNumber && card.serialMax && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Serial Print</span>
                  <span className="font-mono-tabular font-semibold text-amber-400">
                    {card.serialNumber} / {card.serialMax}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Source Release</span>
                <span className="text-slate-200">{pack.name}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-slate-400">Market Valuation</span>
                <span className="font-mono-tabular text-lg font-semibold text-emerald-400">
                  ${card.value.toLocaleString()}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              {player.stats.scoutingNote}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
            {onToggleLock && (
              <button
                type="button"
                disabled={Boolean(card.tradeId)}
                onClick={() => onToggleLock(card.instanceId)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {card.tradeId ? (
                  'Listed on Trading Block'
                ) : card.locked ? (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-amber-400" />
                    Unlock Card
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    Lock in Vault
                  </>
                )}
              </button>
            )}
            {onSell && (
              <button
                type="button"
                disabled={Boolean(card.locked || card.tradeId)}
                onClick={() => {
                  onSell(card.instanceId);
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-rose-400"
              >
                <DollarSign className="w-3.5 h-3.5" />
                {card.tradeId
                  ? 'In Trade'
                  : card.locked
                    ? 'Locked'
                    : `Sell $${card.value.toLocaleString()}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
