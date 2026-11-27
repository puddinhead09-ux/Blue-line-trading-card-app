import React, { useMemo, useState } from 'react';
import { Award, Layers, Sparkles, Trophy } from 'lucide-react';
import { NHL_PLAYERS } from '../data/nhlCatalog';
import { LeaderboardEntry } from '../types/hockey';

type LeaderboardSort = 'value' | 'picks' | 'hits' | 'best';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  currentUid: string;
  onGoToShop: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  currentUid,
  onGoToShop,
}) => {
  const [sortBy, setSortBy] = useState<LeaderboardSort>('value');

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => {
      if (sortBy === 'picks') {
        return b.uniquePlayers - a.uniquePlayers || b.collectionValue - a.collectionValue;
      }
      if (sortBy === 'hits') {
        return b.hitsCount - a.hitsCount || b.collectionValue - a.collectionValue;
      }
      if (sortBy === 'best') {
        return b.bestCardValue - a.bestCardValue || b.collectionValue - a.collectionValue;
      }
      return b.collectionValue - a.collectionValue || b.uniquePlayers - a.uniquePlayers;
    });
  }, [entries, sortBy]);

  const myIndex = sortedEntries.findIndex((e) => e.uid === currentUid);
  const myEntry = myIndex >= 0 ? sortedEntries[myIndex] : null;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-slate-800 pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">
            Live Standings · Ranked by Collector Card Picks & Pull Value
          </p>
          <h1 className="font-display text-4xl font-bold text-white mt-1">
            Collector Leaderboard
          </h1>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              ['value', 'Vault Value'],
              ['picks', 'Master Picks'],
              ['hits', 'Hit Cards'],
              ['best', 'Top Single Pull'],
            ] as Array<[LeaderboardSort, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSortBy(id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                sortBy === id
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'bg-[#121B29] text-slate-300 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Current User Standing Summary */}
      {myEntry && (
        <section className="bg-[#121B29]/95 border border-sky-500/35 rounded-xl p-5 grid grid-cols-2 sm:grid-cols-5 gap-4 items-center">
          <div>
            <div className="text-[11px] text-sky-400 font-medium">Your Rank</div>
            <div className="font-mono-tabular text-2xl font-bold text-white mt-0.5">
              #{myIndex + 1}{' '}
              <span className="text-xs font-normal text-slate-400">
                of {sortedEntries.length}
              </span>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Master Set Picks</div>
            <div className="font-mono-tabular text-lg font-semibold text-white mt-0.5">
              {myEntry.uniquePlayers}/{NHL_PLAYERS.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Hit Pulls</div>
            <div className="font-mono-tabular text-lg font-semibold text-amber-400 mt-0.5">
              {myEntry.hitsCount}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Vault Value</div>
            <div className="font-mono-tabular text-lg font-semibold text-emerald-400 mt-0.5">
              ${myEntry.collectionValue.toLocaleString()}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 text-left sm:text-right">
            <button
              type="button"
              onClick={onGoToShop}
              className="px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
            >
              Rip More Packs
            </button>
          </div>
        </section>
      )}

      {/* Top 3 Podium */}
      {sortedEntries.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sortedEntries.slice(0, 3).map((entry, idx) => {
            const isMe = entry.uid === currentUid;
            const rankColor =
              idx === 0
                ? 'border-amber-400/50 text-amber-400'
                : idx === 1
                  ? 'border-slate-400/50 text-slate-200'
                  : 'border-orange-500/40 text-orange-400';

            return (
              <div
                key={entry.uid}
                className={`bg-[#121B29]/95 border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                  isMe ? 'border-sky-400/70' : 'border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className={`inline-flex items-center gap-1.5 text-xs font-mono-tabular font-bold ${rankColor}`}>
                      {idx === 0 ? <Trophy className="w-3.5 h-3.5" /> : <Award className="w-3.5 h-3.5" />}
                      Rank #{idx + 1}
                    </div>
                    <h2 className="font-display text-2xl font-bold text-white mt-1 truncate">
                      {entry.displayName}
                      {isMe && <span className="ml-2 text-xs font-sans font-medium text-sky-400">(You)</span>}
                    </h2>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Vault Value</div>
                    <div className="font-mono-tabular text-xl font-bold text-emerald-400">
                      ${entry.collectionValue.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/80 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-500">Set Picks</div>
                    <div className="font-mono-tabular text-slate-100 font-semibold">
                      {entry.uniquePlayers}/{NHL_PLAYERS.length}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Hits</div>
                    <div className="font-mono-tabular text-amber-400 font-semibold">
                      {entry.hitsCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Cards</div>
                    <div className="font-mono-tabular text-slate-100 font-semibold">
                      {entry.totalCards}
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 truncate bg-[#0B111A] px-3 py-2 rounded-lg border border-slate-800/80">
                  Top Pick:{' '}
                  <span className="text-slate-200 font-medium">
                    {entry.bestCardSummary || 'No cards pulled yet'}
                  </span>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Full Rankings Table */}
      <section className="bg-[#121B29] border border-slate-800 rounded-xl overflow-hidden">
        {sortedEntries.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Layers className="w-8 h-8 text-slate-500 mx-auto" />
            <h2 className="font-display text-2xl font-bold text-white">
              Standings Will Populate as Collectors Rip Packs
            </h2>
            <p className="text-xs text-slate-400">
              Purchase and open NHL packs to register your picks on the live leaderboard.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B111A] border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-medium">Rank</th>
                  <th className="py-3 px-4 font-medium">Collector</th>
                  <th className="py-3 px-4 font-medium">Master Picks</th>
                  <th className="py-3 px-4 font-medium">Hits</th>
                  <th className="py-3 px-4 font-medium">Cards</th>
                  <th className="py-3 px-4 font-medium">Best Pull</th>
                  <th className="py-3 px-4 font-medium text-right">Vault Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {sortedEntries.map((entry, idx) => {
                  const isMe = entry.uid === currentUid;
                  return (
                    <tr
                      key={entry.uid}
                      className={isMe ? 'bg-sky-500/10' : 'hover:bg-slate-800/35'}
                    >
                      <td className="py-3 px-4 font-mono-tabular font-semibold text-slate-300">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-4 font-medium text-white">
                        {entry.displayName}
                        {isMe && (
                          <span className="ml-2 text-[11px] text-sky-400 font-normal">
                            You
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-sky-400">
                        {entry.uniquePlayers}/{NHL_PLAYERS.length}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-amber-400">
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {entry.hitsCount}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-300">
                        {entry.totalCards}
                      </td>
                      <td className="py-3 px-4 text-slate-300 max-w-[240px] truncate">
                        {entry.bestCardSummary || '—'}
                        {entry.bestCardValue > 0 && (
                          <span className="ml-1.5 font-mono-tabular text-slate-400">
                            (${entry.bestCardValue.toLocaleString()})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-right font-semibold text-emerald-400">
                        ${entry.collectionValue.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
