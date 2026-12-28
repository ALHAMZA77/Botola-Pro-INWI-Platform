import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarDays,
  Check,
  Flame,
  Scale,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FantasyChipId,
  FantasyPlayer,
  FantasyPosition,
  FantasySettings,
  MatchStatusOverride,
  TransferLogEntry,
} from '../../types/fantasy';
import { BotolaData, Team } from '../../types/botola';
import { BIG_ROUND_FIXTURES } from '../../data/fantasyConfig';
import { ClubBadge } from '../BrandAssets';

interface FantasyMarketViewProps {
  mode: 'market' | 'gameweeks';
  data: BotolaData;
  teamByCode: Record<string, Team>;
  players: FantasyPlayer[];
  squadIds: string[];
  budgetRemaining: number;
  freeTransfers: number;
  activeChip: FantasyChipId;
  settings: FantasySettings;
  matchStatuses: Record<string, MatchStatusOverride>;
  replaceTargetId: string | null;
  transferHistory?: TransferLogEntry[];
  onClearReplaceTarget: () => void;
  onStartReplace: (playerId: string) => void;
  onBuyOrReplace: (playerIn: FantasyPlayer, playerOutId?: string) => void;
}

export function FantasyMarketView({
  mode,
  data,
  teamByCode,
  players,
  squadIds,
  budgetRemaining,
  freeTransfers,
  activeChip,
  settings,
  matchStatuses,
  replaceTargetId,
  transferHistory = [],
  onClearReplaceTarget,
  onStartReplace,
  onBuyOrReplace,
}: FantasyMarketViewProps) {
  const [search, setSearch] = useState('');
  const [posFilter, setPosFilter] = useState<'ALL' | FantasyPosition>('ALL');
  const [clubFilter, setClubFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'points' | 'price_desc' | 'price_asc' | 'own'>('points');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [selectedRound, setSelectedRound] = useState<number>(settings.currentGameweek || 1);
  const [profilePlayer, setProfilePlayer] = useState<FantasyPlayer | null>(null);
  const [expandedMatchKey, setExpandedMatchKey] = useState<string | null>(null);

  const playerById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.id, p])),
    [players],
  );

  const squadSet = useMemo(() => new Set(squadIds), [squadIds]);
  const replaceTarget = replaceTargetId ? playerById[replaceTargetId] : null;

  const effectivePosFilter = replaceTarget ? replaceTarget.position : posFilter;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = players.filter((p) => {
      if (effectivePosFilter !== 'ALL' && p.position !== effectivePosFilter) return false;
      if (clubFilter !== 'ALL' && p.clubCode !== clubFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.clubCode.toLowerCase().includes(q) ||
        p.clubName.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price_desc') return b.price - a.price || b.totalPoints - a.totalPoints;
      if (sortBy === 'price_asc') return a.price - b.price || b.totalPoints - a.totalPoints;
      if (sortBy === 'own') return b.ownershipPct - a.ownershipPct;
      return b.totalPoints - a.totalPoints || b.price - a.price;
    });
  }, [players, effectivePosFilter, clubFilter, search, sortBy]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  if (mode === 'gameweeks') {
    const roundMatches = data.matches.filter((m) => m.round === selectedRound);
    const isBigRound = selectedRound === 10;
    const isReturnBigRound = selectedRound === 25;
    const isFinalRounds = selectedRound === 29 || selectedRound === 30;

    return (
      <div className="space-y-5">
        {/* Round Header & Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[rgba(196,181,253,0.24)] bg-[rgba(22,11,44,0.88)] p-4 sm:p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#e8c87a]">
              <CalendarDays className="h-4 w-4" />
              Botola Pro 2027/28 · 30 Gameweeks
            </div>
            <h3 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#f6f2ff]">
              Gameweek {selectedRound}{' '}
              {isBigRound && <span className="text-[#e8c87a]">— THE BIG ROUND</span>}
              {isReturnBigRound && <span className="text-[#c4b5fd]">— Return Derbies</span>}
            </h3>
            <p className="mt-1 text-xs text-[#b8a5de]">
              {isBigRound
                ? 'Featuring all 5 iconic Moroccan derbies & classics in a single landmark round.'
                : isFinalRounds
                  ? 'Simultaneous kickoffs scheduled Saturday at 18:00 for sporting fairness.'
                  : selectedRound === settings.currentGameweek
                    ? `Active Fantasy Gameweek · Deadline: ${settings.gameweekDeadlineIso.replace('T', ' ').slice(0, 16)} UTC`
                    : 'View fixtures and match statuses linked directly from the official programme.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedRound(10)}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                selectedRound === 10
                  ? 'border-[#e8c87a] bg-[#e8c87a] text-[#160a2e]'
                  : 'border-[#e8c87a]/40 bg-[rgba(232,200,122,0.12)] text-[#f5dfa2] hover:bg-[rgba(232,200,122,0.22)]'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              Round 10 Big Round
            </button>
            <select
              value={selectedRound}
              onChange={(e) => setSelectedRound(Number(e.target.value))}
              className="min-h-[38px] rounded-xl border border-[rgba(196,181,253,0.3)] bg-[#0d0718] px-3 text-xs font-bold text-white outline-none focus:border-[#e8c87a]"
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((r) => (
                <option key={r} value={r}>
                  GW {r} {r === settings.currentGameweek ? '(Current)' : r === 10 ? '(BIG ROUND)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Highlight Banner for Big Round */}
        {(isBigRound || isReturnBigRound) && (
          <div className="rounded-[18px] border border-[#e8c87a]/45 bg-[linear-gradient(135deg,rgba(76,29,149,0.55),rgba(24,10,46,0.94))] p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.08em] text-[#f5dfa2]">
              <Sparkles className="h-4 w-4" />
              Headline Fixtures
            </div>
            <div className="flex flex-wrap gap-2">
              {BIG_ROUND_FIXTURES.map((fx) => (
                <span
                  key={fx}
                  className="rounded-lg border border-[#e8c87a]/30 bg-[rgba(13,7,24,0.65)] px-3 py-1 text-xs font-bold text-[#f6f2ff]"
                >
                  {fx}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Matches Grid */}
        <div className="grid gap-3 md:grid-cols-2">
          {roundMatches.map((m) => {
            const matchKey = `r${m.round}_${m.homeCode}_${m.awayCode}`.replace(/[^a-zA-Z0-9_-]/g, '_');
            const ov = matchStatuses[matchKey];
            const status = ov?.status ?? 'Scheduled';
            const homeTeam = data.teams.find((t) => t.name === m.home);
            const awayTeam = data.teams.find((t) => t.name === m.away);
            const statusStyle =
              status === 'Live'
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                : status === 'Finished'
                  ? 'bg-violet-500/25 text-violet-100 border-violet-400/40'
                  : status === 'Postponed'
                    ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                    : 'bg-[rgba(196,181,253,0.12)] text-[#d8c8ff] border-[rgba(196,181,253,0.2)]';
            return (
              <div
                key={matchKey}
                className="flex flex-col justify-between gap-3 rounded-[18px] border border-[rgba(178,143,255,0.2)] bg-[rgba(20,10,40,0.88)] p-4"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#b8a5de]">
                  <span>
                    {m.date} · {m.kickoff}
                  </span>
                  <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${statusStyle}`}>
                    {status.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClubBadge code={homeTeam?.code ?? m.home} team={homeTeam} size="sm" />
                    <span className="truncate text-sm font-bold text-[#f6f2ff]">{m.home}</span>
                  </div>
                  <div className="rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-3 py-1 font-[var(--font-num)] text-base font-extrabold text-[#e8c87a] tabular-nums">
                    {status === 'Finished' || status === 'Live'
                      ? `${ov?.homeGoals ?? 0} - ${ov?.awayGoals ?? 0}`
                      : 'VS'}
                  </div>
                  <div className="flex items-center justify-end gap-2.5 min-w-0 text-right">
                    <span className="truncate text-sm font-bold text-[#f6f2ff]">{m.away}</span>
                    <ClubBadge code={awayTeam?.code ?? m.away} team={awayTeam} size="sm" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#9a8bb8]">
                  <span className="truncate">{m.stadium}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedMatchKey((prev) => (prev === matchKey ? null : matchKey))
                    }
                    className="shrink-0 cursor-pointer font-bold text-[#e8c87a] hover:underline"
                  >
                    {expandedMatchKey === matchKey ? 'Hide pts' : 'Player pts'}
                  </button>
                </div>
                {expandedMatchKey === matchKey && (
                  <div className="mt-1 grid gap-2 rounded-xl border border-[rgba(196,181,253,0.16)] bg-[rgba(13,7,24,0.85)] p-2.5 text-[11px] sm:grid-cols-2">
                    {[
                      { code: homeTeam?.code ?? m.homeCode, label: m.home },
                      { code: awayTeam?.code ?? m.awayCode, label: m.away },
                    ].map((side) => {
                      const clubTop = players
                        .filter((pl) => pl.clubCode === side.code)
                        .sort((a, b) => b.lastGwPoints - a.lastGwPoints)
                        .slice(0, 3);
                      return (
                        <div key={side.code}>
                          <div className="mb-1 truncate font-bold text-[#c4b5fd]">{side.label}</div>
                          {clubTop.map((pl) => (
                            <div
                              key={pl.id}
                              className="flex items-center justify-between gap-1 py-0.5 text-[#f6f2ff]"
                            >
                              <span className="truncate">{pl.name}</span>
                              <span className="shrink-0 font-[var(--font-num)] font-bold text-emerald-300">
                                {pl.lastGwPoints} pts
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // TRANSFER MARKET & PLAYER DATABASE MODE
  const comparePlayers = compareIds.map((id) => playerById[id]).filter(Boolean);

  return (
    <div className="space-y-5">
      {/* Transfer Status & Replacement Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[rgba(196,181,253,0.24)] bg-[rgba(22,11,44,0.9)] p-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div>
            <div className="text-[10.5px] uppercase tracking-wider text-[#a78bfa]">Available Budget</div>
            <div className="font-[var(--font-num)] text-xl font-extrabold text-[#e8c87a]">
              {budgetRemaining.toFixed(1)}M
            </div>
          </div>
          <div className="h-8 w-px bg-[rgba(196,181,253,0.2)]" />
          <div>
            <div className="text-[10.5px] uppercase tracking-wider text-[#a78bfa]">Free Transfers</div>
            <div className="font-[var(--font-num)] text-xl font-extrabold text-[#f6f2ff]">
              {activeChip === 'wildcard' || activeChip === 'free_hit' ? '∞' : freeTransfers}
            </div>
          </div>
          <div className="h-8 w-px bg-[rgba(196,181,253,0.2)]" />
          <div>
            <div className="text-[10.5px] uppercase tracking-wider text-[#a78bfa]">Extra Hit Cost</div>
            <div className="font-[var(--font-num)] text-xl font-extrabold text-rose-300">
              {activeChip === 'wildcard' || activeChip === 'free_hit'
                ? '0 pts'
                : `-${settings.transferHitCost} pts`}
            </div>
          </div>
        </div>
        <span className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[10.5px] font-bold text-amber-200">
          DEMO DATA · Fictional Prices &amp; Sample Stats
        </span>
      </div>

      {/* Active Replace Target */}
      {replaceTarget ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#e8c87a]/55 bg-[linear-gradient(135deg,rgba(124,58,237,0.35),rgba(24,10,46,0.92))] p-3.5">
          <div className="flex items-center gap-3">
            <ClubBadge
              code={replaceTarget.clubCode}
              team={teamByCode[replaceTarget.clubCode]}
              size="sm"
            />
            <div className="text-xs">
              <div className="font-bold text-[#f5dfa2]">
                Replacing {replaceTarget.name} ({replaceTarget.position} · {replaceTarget.price.toFixed(1)}M)
              </div>
              <div className="text-[#d8c8ff]">
                Max affordable: {(budgetRemaining + replaceTarget.price).toFixed(1)}M · Showing{' '}
                {replaceTarget.position} players
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClearReplaceTarget}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-white/25 bg-black/30 px-3 text-xs font-bold text-white"
          >
            <X className="h-3.5 w-3.5" />
            Cancel
          </button>
        </div>
      ) : (
        <div className="text-xs text-[#b8a5de]">
          Tip: Click <strong className="text-[#e8c87a]">Replace</strong> on any squad player inside{' '}
          <em>My Team &amp; Pitch</em>, or click <strong className="text-[#e8c87a]">Swap In</strong>{' '}
          on a player row to replace someone in the same position.
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5">
        <div className="relative min-w-[210px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a78bfa]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${players.length} Botola Pro players...`}
            className="w-full rounded-xl border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.88)] py-2.5 pl-9 pr-3 text-sm text-[#f6f2ff] placeholder-[#8f7fb3] outline-none focus:border-[#e8c87a]"
          />
        </div>
        <select
          value={effectivePosFilter}
          disabled={Boolean(replaceTarget)}
          onChange={(e) => setPosFilter(e.target.value as 'ALL' | FantasyPosition)}
          className="rounded-xl border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.88)] px-3 py-2 text-xs font-bold text-white outline-none disabled:opacity-60"
        >
          <option value="ALL">All Positions</option>
          <option value="GK">GK</option>
          <option value="DEF">DEF</option>
          <option value="MID">MID</option>
          <option value="FWD">FWD</option>
        </select>
        <select
          value={clubFilter}
          onChange={(e) => setClubFilter(e.target.value)}
          className="rounded-xl border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.88)] px-3 py-2 text-xs font-bold text-white outline-none"
        >
          <option value="ALL">All 16 Clubs</option>
          {data.teams.map((t) => (
            <option key={t.code} value={t.code}>
              {t.code} — {t.name}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="rounded-xl border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.88)] px-3 py-2 text-xs font-bold text-white outline-none"
        >
          <option value="points">Sort: Highest Points</option>
          <option value="price_desc">Sort: Price High → Low</option>
          <option value="price_asc">Sort: Price Low → High</option>
          <option value="own">Sort: Most Selected %</option>
        </select>
      </div>

      {/* Player Comparison Drawer */}
      {comparePlayers.length > 0 && (
        <div className="rounded-[18px] border border-[rgba(196,181,253,0.3)] bg-[linear-gradient(135deg,rgba(46,16,101,0.55),rgba(13,7,24,0.92))] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#f5dfa2]">
              <Scale className="h-4 w-4" />
              Player Comparison ({comparePlayers.length}/2)
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="cursor-pointer text-xs font-bold text-[#c4b5fd] hover:text-white"
            >
              Clear
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {comparePlayers.map((cp) => (
              <div
                key={cp.id}
                className="rounded-xl border border-[rgba(196,181,253,0.2)] bg-[rgba(13,7,24,0.8)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClubBadge code={cp.clubCode} team={teamByCode[cp.clubCode]} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-white">{cp.name}</div>
                      <div className="text-[11px] text-[#a78bfa]">
                        {cp.clubCode} · {cp.position} · {cp.price.toFixed(1)}M
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-[var(--font-num)] text-xl font-extrabold text-[#e8c87a]">
                      {cp.totalPoints}
                    </div>
                    <div className="text-[10px] text-[#9a8bb8]">PTS</div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[11px]">
                  {[
                    ['APP', cp.stats.appearances],
                    ['G', cp.stats.goals],
                    ['A', cp.stats.assists],
                    ['CS', cp.stats.cleanSheets],
                    ['YC', cp.stats.yellowCards],
                  ].map(([lbl, val]) => (
                    <div key={String(lbl)} className="rounded-lg bg-white/5 py-1.5">
                      <div className="text-[9.5px] font-bold text-[#a78bfa]">{lbl}</div>
                      <div className="font-[var(--font-num)] font-extrabold text-white">{val}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Player Table */}
      <div className="overflow-hidden rounded-[20px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.9)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead>
              <tr className="border-b border-[rgba(196,181,253,0.16)] bg-[rgba(31,18,56,0.8)] text-[11px] uppercase tracking-wider text-[#c4b5fd]">
                <th className="py-3 pl-4 pr-2">Player</th>
                <th className="px-2 py-3">Pos</th>
                <th className="px-2 py-3">Price</th>
                <th className="px-2 py-3">PTS</th>
                <th className="px-2 py-3">GW</th>
                <th className="px-2 py-3">G / A</th>
                <th className="px-2 py-3">CS</th>
                <th className="px-2 py-3">Sel %</th>
                <th className="py-3 pl-2 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(196,181,253,0.08)]">
              {filtered.slice(0, 80).map((p) => {
                const inSquad = squadSet.has(p.id);
                const compared = compareIds.includes(p.id);
                const canAfford = replaceTarget
                  ? budgetRemaining + replaceTarget.price >= p.price - 0.001
                  : true;
                return (
                  <tr key={p.id} className={inSquad ? 'bg-[rgba(124,58,237,0.14)]' : 'hover:bg-white/5'}>
                    <td className="py-2.5 pl-4 pr-2">
                      <button
                        type="button"
                        onClick={() => setProfilePlayer(p)}
                        className="flex cursor-pointer items-center gap-2.5 text-left transition hover:text-[#f5dfa2]"
                      >
                        <ClubBadge code={p.clubCode} team={teamByCode[p.clubCode]} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-bold text-[#f6f2ff] underline-offset-2 hover:underline">
                            {p.name}
                          </div>
                          <div className="text-[10.5px] text-[#9a8bb8]">
                            {p.clubCode} · #{p.shirtNo} · {p.detailedPos}
                          </div>
                        </div>
                      </button>
                    </td>
                    <td className="px-2 font-bold text-[#d8c8ff]">{p.position}</td>
                    <td className="px-2 font-[var(--font-num)] font-bold text-[#e8c87a]">
                      {p.price.toFixed(1)}M
                    </td>
                    <td className="px-2 font-[var(--font-num)] text-sm font-extrabold text-white">
                      {p.totalPoints}
                    </td>
                    <td className="px-2 font-[var(--font-num)] font-bold text-emerald-300">
                      +{p.lastGwPoints}
                    </td>
                    <td className="px-2 tabular-nums text-[#d8c8ff]">
                      {p.stats.goals} / {p.stats.assists}
                    </td>
                    <td className="px-2 tabular-nums text-[#d8c8ff]">{p.stats.cleanSheets}</td>
                    <td className="px-2 tabular-nums text-[#b8a5de]">{p.ownershipPct}%</td>
                    <td className="py-2.5 pl-2 pr-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleCompare(p.id)}
                          title="Compare player stats"
                          className={`cursor-pointer rounded-lg border px-2 py-1 text-[10.5px] font-bold transition ${
                            compared
                              ? 'border-[#e8c87a] bg-[#e8c87a]/20 text-[#f5dfa2]'
                              : 'border-[rgba(196,181,253,0.25)] text-[#c4b5fd] hover:text-white'
                          }`}
                        >
                          <Scale className="h-3.5 w-3.5" />
                        </button>
                        {inSquad ? (
                          <button
                            type="button"
                            onClick={() => onStartReplace(p.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                          >
                            <Check className="h-3 w-3" />
                            In Squad
                          </button>
                        ) : replaceTarget ? (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyOrReplace(p, replaceTarget.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-2.5 py-1 text-[11px] font-bold text-white hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowLeftRight className="h-3 w-3" />
                            Swap In
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onBuyOrReplace(p)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[rgba(124,58,237,0.75)] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#7c3aed]"
                          >
                            Add / Replace
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length > 80 && (
          <div className="border-t border-[rgba(196,181,253,0.12)] px-4 py-2.5 text-center text-xs text-[#a78bfa]">
            Showing top 80 of {filtered.length} matching players. Use search or club filter to narrow down.
          </div>
        )}
      </div>

      {/* Transfer History */}
      {transferHistory.length > 0 && (
        <div className="rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.88)] p-4">
          <h4 className="font-[var(--font-display)] text-sm font-extrabold uppercase tracking-wider text-[#f5dfa2]">
            Recent Transfers ({transferHistory.length})
          </h4>
          <div className="mt-2.5 divide-y divide-[rgba(196,181,253,0.08)] text-xs">
            {transferHistory.slice(0, 8).map((tx) => (
              <div key={tx.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-[#c4b5fd]">
                    GW {tx.gameweek}
                  </span>
                  <span className="text-rose-300">{tx.outName}</span>
                  <ArrowLeftRight className="h-3 w-3 text-[#a78bfa]" />
                  <span className="font-bold text-emerald-300">{tx.inName}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#b8a5de]">
                  <span>{tx.inPrice.toFixed(1)}M</span>
                  <span className={tx.costPts > 0 ? 'font-bold text-rose-300' : 'text-emerald-300'}>
                    {tx.costPts > 0 ? `-${tx.costPts} pts` : 'Free'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Player Profile Modal */}
      {profilePlayer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setProfilePlayer(null)}
        >
          <div
            className="w-full max-w-lg rounded-[24px] border border-[rgba(196,181,253,0.34)] bg-[linear-gradient(160deg,#1a0c36_0%,#0d0718_100%)] p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="rounded-2xl border border-[rgba(232,200,122,0.35)] bg-black/40 p-2">
                  <ClubBadge
                    code={profilePlayer.clubCode}
                    team={teamByCode[profilePlayer.clubCode]}
                    size="md"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="truncate font-[var(--font-display)] text-xl font-extrabold text-[#f6f2ff]">
                      {profilePlayer.name}
                    </h4>
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                      {profilePlayer.stats.isDemo ? 'DEMO DATA' : 'ADMIN'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#c4b5fd]">
                    {profilePlayer.clubName} · #{profilePlayer.shirtNo} · {profilePlayer.position} (
                    {profilePlayer.detailedPos})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfilePlayer(null)}
                className="cursor-pointer rounded-xl border border-white/15 p-1.5 text-[#c4b5fd] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-[#e8c87a]/30 bg-[rgba(232,200,122,0.1)] p-2.5">
                <div className="text-[10px] font-bold uppercase text-[#f5dfa2]">Price</div>
                <div className="font-[var(--font-num)] text-xl font-extrabold text-[#e8c87a]">
                  {profilePlayer.price.toFixed(1)}M
                </div>
              </div>
              <div className="rounded-xl border border-violet-400/30 bg-violet-500/15 p-2.5">
                <div className="text-[10px] font-bold uppercase text-[#d8c8ff]">Total Pts</div>
                <div className="font-[var(--font-num)] text-xl font-extrabold text-white">
                  {profilePlayer.totalPoints}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-2.5">
                <div className="text-[10px] font-bold uppercase text-emerald-200">Last GW</div>
                <div className="font-[var(--font-num)] text-xl font-extrabold text-emerald-300">
                  +{profilePlayer.lastGwPoints}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs sm:grid-cols-5">
              {[
                ['Apps', profilePlayer.stats.appearances],
                ['Minutes', profilePlayer.stats.minutes],
                ['Goals', profilePlayer.stats.goals],
                ['Assists', profilePlayer.stats.assists],
                ['Clean Sh.', profilePlayer.stats.cleanSheets],
                ['Saves', profilePlayer.stats.saves],
                ['Pen Saves', profilePlayer.stats.penSaves],
                ['Yellows', profilePlayer.stats.yellowCards],
                ['Reds', profilePlayer.stats.redCards],
                ['Own Goals', profilePlayer.stats.ownGoals],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-lg bg-white/5 py-2">
                  <div className="text-[9.5px] font-bold uppercase text-[#a78bfa]">{label}</div>
                  <div className="mt-0.5 font-[var(--font-num)] text-sm font-extrabold text-white">
                    {val}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs">
              <span className="text-[#b8a5de]">
                Selected by <strong className="text-white">{profilePlayer.ownershipPct}%</strong>{' '}
                (demo metric)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    toggleCompare(profilePlayer.id);
                    setProfilePlayer(null);
                  }}
                  className="cursor-pointer rounded-xl border border-[rgba(196,181,253,0.3)] px-3 py-2 font-bold text-[#e9d5ff] hover:border-[#e8c87a]"
                >
                  Compare
                </button>
                {squadSet.has(profilePlayer.id) ? (
                  <button
                    type="button"
                    onClick={() => {
                      onStartReplace(profilePlayer.id);
                      setProfilePlayer(null);
                    }}
                    className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-2 font-bold text-white"
                  >
                    Replace Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onBuyOrReplace(profilePlayer, replaceTarget?.id);
                      setProfilePlayer(null);
                    }}
                    className="cursor-pointer rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-3.5 py-2 font-bold text-white"
                  >
                    {replaceTarget ? 'Swap Into Squad' : 'Add / Replace'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
