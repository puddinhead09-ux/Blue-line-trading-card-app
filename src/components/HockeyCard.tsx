import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { ASSET_PATHS, NHL_TEAMS, RARITY_META, getPlayerById } from '../data/nhlCatalog';
import { CollectedCard } from '../types/hockey';

interface HockeyCardProps {
  card: CollectedCard;
  size?: 'sm' | 'md' | 'lg';
  flipped?: boolean;
  interactiveTilt?: boolean;
  onClick?: () => void;
  showValue?: boolean;
  isNew?: boolean;
}

function buildSignaturePath(name: string): string {
  // Deterministic stylized cursive autograph path derived from player name
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997;
  }
  const y1 = 18 + (hash % 10);
  const y2 = 10 + ((hash >> 2) % 14);
  const y3 = 20 + ((hash >> 4) % 10);
  const loopX = 52 + (hash % 26);
  return `M 10 ${y1} C 22 ${y2 - 8}, 28 ${y3 + 6}, 38 ${y2} S ${loopX} ${y1 + 6}, ${loopX + 18} ${y2 - 2} C ${loopX + 26} ${y2 - 10}, ${loopX + 22} ${y3 + 6}, ${loopX + 42} ${y1 - 3} L 128 ${y1 - 5}`;
}

export const HockeyCard: React.FC<HockeyCardProps> = ({
  card,
  size = 'md',
  flipped = false,
  interactiveTilt = true,
  onClick,
  showValue = true,
  isNew = false,
}) => {
  const player = getPlayerById(card.playerId);
  const team = NHL_TEAMS[player.teamCode];
  const meta = RARITY_META[card.rarity];
  const [imgError, setImgError] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const isGoalie = player.position === 'G';
  const artSrc = isGoalie ? ASSET_PATHS.artGoalie : ASSET_PATHS.artSkater;

  const isHolo =
    card.rarity === 'Young Ice RC' ||
    card.rarity === 'Ice Refractor' ||
    card.rarity === 'Patch Auto' ||
    card.rarity === 'Black Shield 1/1';
  const isGold = card.rarity === 'Black Shield 1/1' || card.rarity === 'Patch Auto';
  const isCanvas = card.rarity === 'Canvas Insert';
  const hasSwatch =
    card.rarity === 'Jersey Relic' ||
    card.rarity === 'Patch Auto' ||
    card.rarity === 'Black Shield 1/1';
  const hasAuto = card.rarity === 'Patch Auto' || card.rarity === 'Black Shield 1/1';

  const sizeClasses =
    size === 'sm'
      ? 'w-40 text-[10px]'
      : size === 'lg'
        ? 'w-72 sm:w-80 text-xs'
        : 'w-52 sm:w-56 text-[11px]';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 16;
    const rx = (0.5 - y) * 16;
    setTilt({ rx, ry, gx: x * 100, gy: y * 100 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  // Frame styling by rarity
  let outerFrame = 'bg-slate-100 border border-slate-300';
  if (isCanvas) {
    outerFrame = 'bg-[#EFE8D8] border border-[#D4C7AE] canvas-grain-pattern';
  } else if (card.rarity === 'Young Ice RC') {
    outerFrame = 'bg-gradient-to-br from-sky-200 via-slate-100 to-cyan-200 border border-sky-300';
  } else if (card.rarity === 'Ice Refractor') {
    outerFrame = 'bg-gradient-to-br from-indigo-300 via-sky-200 to-rose-200 border border-indigo-300';
  } else if (card.rarity === 'Jersey Relic') {
    outerFrame = 'bg-gradient-to-br from-slate-200 via-zinc-300 to-slate-400 border border-amber-500/60';
  } else if (card.rarity === 'Patch Auto') {
    outerFrame = 'bg-gradient-to-br from-zinc-900 via-slate-800 to-zinc-950 border border-rose-500/70';
  } else if (card.rarity === 'Black Shield 1/1') {
    outerFrame = 'bg-gradient-to-br from-neutral-950 via-zinc-900 to-black border-2 border-amber-400';
  }

  const darkCardSurface = card.rarity === 'Patch Auto' || card.rarity === 'Black Shield 1/1';

  return (
    <div
      className={`perspective-1000 select-none ${sizeClasses} ${onClick ? 'cursor-pointer' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      <div
        className="relative aspect-[5/7] w-full preserve-3d transition-transform duration-300 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${flipped ? 180 + tilt.ry : tilt.ry}deg)`,
        }}
      >
        {/* CARD FRONT */}
        <div
          className={`absolute inset-0 backface-hidden rounded-xl p-2 shadow-xl overflow-hidden flex flex-col ${outerFrame}`}
        >
          {/* Inner Art & Graphics Surface */}
          <div
            className="relative flex-1 rounded-lg overflow-hidden flex flex-col justify-between"
            style={{
              backgroundColor: darkCardSurface ? '#090D14' : '#0F172A',
            }}
          >
            {/* Player Artwork */}
            {!imgError ? (
              <img
                src={artSrc}
                alt={`${player.name} ${team.city} ${team.name} hockey card`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`absolute inset-0 w-full h-full object-cover ${
                  isGoalie ? 'scale-[1.14]' : 'scale-[1.04]'
                } ${isCanvas ? 'sepia-[0.28] contrast-110' : 'contrast-105'}`}
              />
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  background: `linear-gradient(145deg, ${team.primaryColor}, #0B111A)`,
                }}
              >
                <span className="font-display text-6xl font-bold text-white/20 tabular-nums">
                  #{player.number}
                </span>
              </div>
            )}

            {/* Team Color Atmospheric Tint */}
            <div
              className="absolute inset-0 mix-blend-color opacity-45 pointer-events-none"
              style={{
                background: `linear-gradient(160deg, ${team.primaryColor}, ${team.secondaryColor})`,
              }}
            />

            {/* Measured Scrim for Crisp Text Legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/60 pointer-events-none" />

            {/* Holographic / Gold Specular Foil Overlay */}
            {isHolo && (
              <div
                className={`absolute inset-0 pointer-events-none mix-blend-color-dodge opacity-70 ${
                  isGold ? 'gold-foil-overlay' : 'holo-foil-overlay'
                }`}
              />
            )}

            {/* Mouse-tracking Specular Glint */}
            {interactiveTilt && (
              <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,${
                    isHolo ? 0.28 : 0.12
                  }), transparent 55%)`,
                }}
              />
            )}

            {/* Top Card Header Strip */}
            <div className="relative z-10 flex items-start justify-between p-2.5 gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: team.secondaryColor }}
                  />
                  <span className="font-display font-bold tracking-wider text-white text-sm leading-none">
                    {team.code}
                  </span>
                  <span className="text-white/60 font-mono-tabular text-[10px] leading-none">
                    #{player.number}
                  </span>
                </div>
                <div className="text-[10px] text-slate-300/85 font-mono-tabular mt-1">
                  {card.seasonYear} · {player.position}
                </div>
              </div>

              <div className="flex flex-col items-end gap-1">
                {(card.rarity === 'Young Ice RC' || player.isRookie) && (
                  <span className="px-1.5 py-0.5 bg-sky-500 text-slate-950 font-display font-bold text-[10px] tracking-wider rounded-xs leading-none">
                    RC
                  </span>
                )}
                {card.locked && (
                  <Lock className="w-3 h-3 text-amber-400" aria-label="Locked in binder" />
                )}
                {isNew && (
                  <span className="text-[10px] font-semibold text-emerald-400 tracking-wide">
                    NEW
                  </span>
                )}
              </div>
            </div>

            {/* Middle Relic / Patch / Auto Windows */}
            <div className="relative z-10 px-2.5 mt-auto mb-1.5 space-y-1.5">
              {hasSwatch && (
                <div className="flex items-center gap-1.5">
                  {/* Stitched Jersey / Multi-Color Patch Swatch */}
                  <div
                    className="h-9 flex-1 rounded border border-white/25 overflow-hidden relative shadow-inner jersey-mesh-pattern"
                    style={{
                      background:
                        card.rarity === 'Jersey Relic'
                          ? team.primaryColor
                          : `linear-gradient(125deg, ${team.primaryColor} 0%, ${team.primaryColor} 38%, #FFFFFF 38%, #FFFFFF 52%, ${team.secondaryColor} 52%, ${team.secondaryColor} 100%)`,
                    }}
                  >
                    <div className="absolute inset-0 border border-dashed border-white/20 m-0.5 rounded-xs pointer-events-none" />
                    <span className="absolute bottom-0.5 right-1 text-[8px] font-mono-tabular text-white/75 tracking-wider">
                      GAME-WORN
                    </span>
                  </div>
                </div>
              )}

              {hasAuto && (
                <div
                  className={`h-8 rounded border px-2 flex items-center justify-between ${
                    card.rarity === 'Black Shield 1/1'
                      ? 'bg-zinc-950/90 border-amber-400/70'
                      : 'bg-slate-50/95 border-slate-300'
                  }`}
                >
                  <svg
                    viewBox="0 0 140 34"
                    className="w-full h-6 overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d={buildSignaturePath(player.name)}
                      fill="none"
                      stroke={card.rarity === 'Black Shield 1/1' ? '#FBBF24' : '#1E3A8A'}
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}

              {/* Bottom Nameplate */}
              <div className="pt-1 border-t border-white/15">
                <div className="flex items-baseline justify-between gap-1">
                  <h3 className="font-display font-bold text-white text-base sm:text-lg leading-tight truncate">
                    {player.name}
                  </h3>
                  {card.serialNumber && card.serialMax && (
                    <span
                      className="font-mono-tabular text-[10px] font-semibold shrink-0"
                      style={{ color: meta.accentHex }}
                    >
                      {card.serialNumber}/{card.serialMax}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 mt-0.5 text-[10px]">
                  <span
                    className="font-medium truncate"
                    style={{ color: meta.accentHex }}
                  >
                    {card.rarity}
                  </span>
                  {showValue && (
                    <span className="font-mono-tabular text-slate-300 shrink-0">
                      ${card.value.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CARD BACK (Revealed on 180deg Flip) */}
        <div
          className={`absolute inset-0 backface-hidden rotate-y-180 rounded-xl p-2 shadow-xl overflow-hidden flex flex-col ${outerFrame}`}
        >
          <div className="flex-1 rounded-lg bg-slate-950 text-slate-100 p-3 flex flex-col justify-between border border-slate-800">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div>
                  <div className="font-display text-base font-bold text-white leading-tight">
                    {player.name}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {team.city} {team.name} · #{player.number} · {player.position}
                  </div>
                </div>
                <div className="font-mono-tabular text-xs text-slate-400">
                  #{String(player.cardNumber).padStart(3, '0')}
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                <span>Season {card.seasonYear}</span>
                <span style={{ color: meta.accentHex }} className="font-medium">
                  {card.rarity}
                </span>
              </div>

              {/* Career Stat Line */}
              <div className="mt-3 grid grid-cols-3 gap-1.5 bg-slate-900/90 border border-slate-800 rounded-lg p-2 text-center">
                <div>
                  <div className="text-[10px] text-slate-400">{player.stats.label1}</div>
                  <div className="font-mono-tabular text-sm font-semibold text-white">
                    {player.stats.val1}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">{player.stats.label2}</div>
                  <div className="font-mono-tabular text-sm font-semibold text-white">
                    {player.stats.val2}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">{player.stats.label3}</div>
                  <div className="font-mono-tabular text-sm font-semibold text-white">
                    {player.stats.val3}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-slate-300">
                {player.stats.scoutingNote}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-mono-tabular">
                {card.serialNumber && card.serialMax
                  ? `Print Run ${card.serialNumber}/${card.serialMax}`
                  : `${team.conference} · ${team.division}`}
              </span>
              <span className="font-mono-tabular font-semibold text-emerald-400">
                Est. ${card.value.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
