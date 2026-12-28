import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  FileText,
  Flame,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BotolaData, Match, RoundMeta, Team } from '../types/botola';
import {
  dateRange,
  formatRoundLabel,
  getBigRoundInfo,
  getDerbyInfo,
  isBigRound,
  isCafPlanningNote,
  isSimultaneousNote,
  longDate,
  shortDate,
} from '../utils/format';
import { ClubBadge } from './BrandAssets';

interface ScheduleSectionProps {
  data: BotolaData;
  rounds: number[];
  roundMeta: Record<number, RoundMeta>;
  teamByName: Record<string, Team>;
  selectedClub: string;
  selectedRound: string;
  onChangeClub: (club: string) => void;
  onChangeRound: (round: string) => void;
  onOpenMatchSheet: (match: Match, tab: 'xi' | 'squads') => void;
}

export function ScheduleSection({
  data,
  rounds,
  roundMeta,
  teamByName,
  selectedClub,
  selectedRound,
  onChangeClub,
  onChangeRound,
  onOpenMatchSheet,
}: ScheduleSectionProps) {
  const [dayFilter, setDayFilter] = useState<'all' | 'Friday' | 'Saturday' | 'Sunday'>('all');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'cards' | 'table'>('cards');
  const [collapsed, setCollapsed] = useState<Set<number>>(() => new Set());
  const roundStripRef = useRef<HTMLDivElement>(null);

  const fifaWindows = useMemo(
    () => data.cafCalendar.filter((c) => c.category === 'FIFA International Window'),
    [data.cafCalendar]
  );

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.matches.filter((m) => {
      if (selectedRound === 'big' && !isBigRound(m.round)) return false;
      if (selectedRound !== 'all' && selectedRound !== 'big' && m.round !== Number(selectedRound)) {
        return false;
      }
      if (selectedClub !== 'all' && m.home !== selectedClub && m.away !== selectedClub) return false;
      if (dayFilter !== 'all' && m.day !== dayFilter) return false;
      if (q) {
        const hay =
          `${m.home} ${m.away} ${m.stadium} ${m.city} ${m.referee} ${m.day} ${m.kickoff} round ${m.round}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.matches, selectedRound, selectedClub, dayFilter, query]);

  const groupedByRound = useMemo(() => {
    const map = new Map<number, Match[]>();
    for (const m of filteredMatches) {
      const list = map.get(m.round) ?? [];
      list.push(m);
      map.set(m.round, list);
    }
    return [...map.entries()];
  }, [filteredMatches]);

  const shownRounds = useMemo(() => groupedByRound.map(([r]) => r), [groupedByRound]);
  const allCollapsed =
    shownRounds.length > 0 && shownRounds.every((r) => collapsed.has(r));

  const setRoundAndReveal = (value: string) => {
    onChangeRound(value);
    setCollapsed(new Set());
  };

  useEffect(() => {
    const activeChip = roundStripRef.current?.querySelector<HTMLButtonElement>('[data-active="true"]');
    activeChip?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [selectedRound]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedRound === 'all' || selectedRound === 'big') return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag && ['INPUT', 'SELECT', 'TEXTAREA'].includes(tag)) return;
      if (e.key === 'ArrowLeft') {
        setRoundAndReveal(String(Math.max(1, Number(selectedRound) - 1)));
      } else if (e.key === 'ArrowRight') {
        setRoundAndReveal(String(Math.min(30, Number(selectedRound) + 1)));
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedRound]);

  const toggleRoundCollapse = (round: number) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(round)) next.delete(round);
      else next.add(round);
      return next;
    });
  };

  const handleToggleAll = () => {
    if (allCollapsed) {
      setCollapsed(new Set());
    } else {
      setCollapsed(new Set(shownRounds));
    }
  };

  const handleReset = () => {
    onChangeRound('all');
    onChangeClub('all');
    setDayFilter('all');
    setQuery('');
    setCollapsed(new Set());
  };

  const renderMatchOption = (match: Match, compact = false) => (
    <select
      defaultValue=""
      onChange={(e) => {
        const val = e.target.value as 'xi' | 'squads' | '';
        if (!val) return;
        onOpenMatchSheet(match, val);
        e.target.value = '';
      }}
      aria-label={`Team sheet options for ${match.home} vs ${match.away}`}
      className={`custom-select cursor-pointer rounded-lg border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.82)] font-semibold text-[#d8c8ff] transition hover:border-[rgba(167,139,250,0.6)] hover:text-[#f6f2ff] focus:border-[#a78bfa] focus:outline-none ${
        compact
          ? 'w-full max-w-[168px] py-1.5 pl-2.5 pr-7 text-[10.5px]'
          : 'w-full max-w-[220px] py-1.5 pl-2.5 pr-7 text-[11px]'
      }`}
    >
      <option value="">Match options…</option>
      <option value="xi">Lineups · formation · coach</option>
      <option value="squads">Players &amp; coach</option>
    </select>
  );

  return (
    <section id="schedule" className="relative py-8 sm:py-[82px]">
      <div className="mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-7">
          <div>
            <div className="mb-3 flex flex-col items-start">
              <span className="font-[var(--font-display)] text-[clamp(34px,4.6vw,56px)] font-extrabold leading-[0.94] tracking-[-0.025em] text-[#f6f2ff]">
                MATCH
              </span>
              <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text font-[var(--font-display)] text-[clamp(34px,4.6vw,56px)] font-extrabold leading-[0.98] tracking-[-0.025em] text-transparent">
                CENTRE
              </span>
            </div>
            <h2 className="font-[var(--font-display)] text-[clamp(22px,2.4vw,28px)] font-bold leading-[1.15] text-[#d8c8ff]">
              Fixture Schedule
            </h2>
            <p className="mt-2.5 max-w-[680px] text-[14.5px] text-[#b1a3cc]">
              30 rounds · 8 matches per round. Filter by round, club, day or venue, then switch
              between match cards and a compact fixture list.
            </p>
          </div>
          <div className="text-left text-[12px] text-[#9a8bb8] sm:text-right">
            <strong className="block font-[var(--font-num)] text-[22px] tracking-[0.04em] text-[#d8c8ff]">
              13 AUG 2027 → 13 MAY 2028
            </strong>
            <div className="mt-1 flex flex-wrap items-center gap-3 sm:justify-end">
              <span>Proposed season window</span>
              <a
                href="/assets/aistudio/Botola_Pro_2027_2028_Fixture_Planner_a2af93fb.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(232,200,122,0.34)] bg-[rgba(232,200,122,0.09)] px-2.5 py-1 text-[11px] font-semibold text-[#f5dfa2] transition hover:border-[#e8c87a] hover:bg-[rgba(232,200,122,0.18)]"
              >
                <FileText className="h-3.5 w-3.5" />
                Fixture Planner PDF
              </a>
            </div>
          </div>
        </div>

        {/* Marquee Shortcut Banner for THE BIG ROUND */}
        <div className="no-print mb-5 overflow-hidden rounded-[18px] border border-[rgba(232,200,122,0.42)] bg-[linear-gradient(125deg,rgba(46,24,78,0.92)_0%,rgba(26,14,48,0.96)_48%,rgba(60,36,24,0.85)_100%)] p-4 shadow-[0_18px_46px_rgba(5,2,14,0.48),inset_0_1px_0_rgba(245,223,162,0.22)] sm:px-5 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[rgba(245,223,162,0.45)] bg-[linear-gradient(145deg,rgba(232,200,122,0.25),rgba(124,58,237,0.32))] text-[#f5dfa2] shadow-[0_0_24px_rgba(232,200,122,0.22)]">
                <Crown className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-[var(--font-display)] text-[17px] font-extrabold uppercase tracking-[0.06em] text-[#f6f2ff] sm:text-[19px]">
                    THE <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text text-transparent">BIG ROUND</span>
                  </span>
                  <span className="rounded border border-[rgba(232,200,122,0.35)] bg-[rgba(232,200,122,0.12)] px-1.5 py-0.5 font-[var(--font-num)] text-[11px] font-bold tracking-[0.08em] text-[#f5dfa2]">
                    R10 &amp; R25
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#cbbde4]">
                  Casablanca Derby · Rabat Derby · Derby du Nord · Fès–Meknès Derby · Doukkala Derby
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {([
                { round: '10', day: '05', month: 'NOV', range: '05–07 Nov 2027', leg: 'First Leg' },
                { round: '25', day: '17', month: 'MAR', range: '17–19 Mar 2028', leg: 'Return Leg' },
              ] as const).map((tile) => {
                const active = selectedRound === tile.round;
                return (
                  <button
                    key={tile.round}
                    type="button"
                    onClick={() => setRoundAndReveal(tile.round)}
                    className={`group flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-xl border pr-3.5 text-left transition ${
                      active
                        ? 'border-[#f5dfa2] bg-[linear-gradient(135deg,#f5dfa2,#d4aa52)] text-[#160a28] shadow-[0_8px_24px_rgba(232,200,122,0.34)]'
                        : 'border-[rgba(232,200,122,0.38)] bg-[#140a26] text-[#f6f2ff] hover:-translate-y-0.5 hover:border-[#f5dfa2] hover:bg-[#1e1038]'
                    }`}
                  >
                    <span
                      className={`flex min-w-[44px] flex-col items-center justify-center border-r px-2.5 py-2 ${
                        active
                          ? 'border-[rgba(22,10,40,0.16)] bg-[rgba(22,10,40,0.08)]'
                          : 'border-[rgba(232,200,122,0.22)] bg-[linear-gradient(180deg,rgba(232,200,122,0.18),rgba(124,58,237,0.18))]'
                      }`}
                    >
                      <span
                        className={`font-[var(--font-num)] text-[17px] font-extrabold leading-none ${
                          active ? 'text-[#160a28]' : 'text-[#f5dfa2]'
                        }`}
                      >
                        {tile.day}
                      </span>
                      <span
                        className={`mt-0.5 text-[9px] font-bold tracking-[0.14em] ${
                          active ? 'text-[#2c1944]' : 'text-[#d8c8ff]'
                        }`}
                      >
                        {tile.month}
                      </span>
                    </span>
                    <span className="py-1.5">
                      <span className="flex items-center gap-1 font-[var(--font-num)] text-[14px] font-extrabold leading-none tracking-[0.06em]">
                        <Crown
                          className={`h-3 w-3 ${active ? 'text-[#160a28]' : 'text-[#e8c87a]'}`}
                        />
                        ROUND {tile.round}
                      </span>
                      <span
                        className={`mt-1 block text-[10px] font-semibold leading-none ${
                          active ? 'text-[#2c1944]' : 'text-[#a998c9]'
                        }`}
                      >
                        {tile.leg} · {tile.range}
                      </span>
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setRoundAndReveal(selectedRound === 'big' ? 'all' : 'big')}
                className={`inline-flex h-[50px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-[12px] font-bold transition ${
                  selectedRound === 'big'
                    ? 'border-[#d8b4fe] bg-[linear-gradient(135deg,#8b5cf6,#5b21b6)] text-white shadow-[0_6px_18px_rgba(124,58,237,0.38)]'
                    : 'border-[rgba(196,181,253,0.28)] bg-[rgba(124,58,237,0.18)] text-[#e9d5ff] hover:border-[#c4b5fd] hover:bg-[rgba(124,58,237,0.32)]'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                {selectedRound === 'big' ? 'Showing Both' : 'View Both'}
              </button>
            </div>
          </div>
        </div>

        {/* Filter Panel */}
        <div className="no-print rounded-[18px] border border-[rgba(196,181,253,0.34)] bg-[linear-gradient(160deg,rgba(42,24,76,0.82),rgba(23,13,42,0.88))] p-4 shadow-[0_24px_60px_rgba(5,2,14,0.45)] sm:p-5">
          <div className="grid grid-cols-2 items-end gap-3 sm:gap-3.5 lg:grid-cols-[1.25fr_1.25fr_auto_1.5fr_auto]">
            <div className="col-span-2 flex min-w-0 flex-col gap-1.5 lg:col-span-1">
              <label
                htmlFor="roundSelect"
                className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b1a3cc]"
              >
                Round
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setRoundAndReveal(
                      selectedRound === 'all' || selectedRound === 'big'
                        ? '1'
                        : String(Math.max(1, Number(selectedRound) - 1))
                    )
                  }
                  aria-label="Previous round"
                  className="grid h-[44px] w-[44px] shrink-0 cursor-pointer place-items-center rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(139,92,246,0.14)] text-[#d8c8ff] transition hover:border-[#a78bfa] hover:bg-[rgba(139,92,246,0.3)] active:scale-95"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <select
                  id="roundSelect"
                  value={selectedRound}
                  onChange={(e) => setRoundAndReveal(e.target.value)}
                  className="custom-select h-[44px] w-full cursor-pointer rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.72)] pl-3 pr-8 text-[14px] font-medium text-[#f6f2ff] outline-none transition focus:border-[#a78bfa] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.18)] sm:text-[13px]"
                >
                  <option value="all">All 30 rounds</option>
                  <option value="big">★ The Big Round (R10 &amp; R25)</option>
                  {rounds.map((r) => {
                    const big = getBigRoundInfo(r);
                    return (
                      <option key={r} value={String(r)}>
                        {big ? '★ ' : ''}Round {String(r).padStart(2, '0')} · {shortDate(roundMeta[r].first)}
                        {big ? ` — THE BIG ROUND (${big.leg})` : ''}
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setRoundAndReveal(
                      selectedRound === 'all' || selectedRound === 'big'
                        ? '1'
                        : String(Math.min(30, Number(selectedRound) + 1))
                    )
                  }
                  aria-label="Next round"
                  className="grid h-[44px] w-[44px] shrink-0 cursor-pointer place-items-center rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(139,92,246,0.14)] text-[#d8c8ff] transition hover:border-[#a78bfa] hover:bg-[rgba(139,92,246,0.3)] active:scale-95"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="col-span-2 flex min-w-0 flex-col gap-1.5 lg:col-span-1">
              <label
                htmlFor="clubSelect"
                className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b1a3cc]"
              >
                Club
              </label>
              <select
                id="clubSelect"
                value={selectedClub}
                onChange={(e) => onChangeClub(e.target.value)}
                className="custom-select h-[44px] w-full cursor-pointer rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.72)] pl-3 pr-8 text-[14px] font-medium text-[#f6f2ff] outline-none transition focus:border-[#a78bfa] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.18)] sm:text-[13px]"
              >
                <option value="all">All 16 clubs</option>
                {data.teams.map((t) => (
                  <option key={t.code} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-1 flex flex-col gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b1a3cc]">
                Match day
              </span>
              <div
                role="group"
                aria-label="Filter by day"
                className="inline-flex h-[42px] gap-0.5 rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.72)] p-[3px]"
              >
                {(['all', 'Friday', 'Saturday', 'Sunday'] as const).map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setDayFilter(day)}
                    className={`flex-1 cursor-pointer whitespace-nowrap rounded-[7px] px-2.5 text-[12px] font-semibold transition sm:px-3 ${
                      dayFilter === day
                        ? 'bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] text-white shadow-[0_3px_10px_rgba(124,58,237,0.35)]'
                        : 'text-[#b1a3cc] hover:text-[#f6f2ff]'
                    }`}
                  >
                    {day === 'all' ? 'All' : day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-2 flex min-w-0 flex-col gap-1.5 lg:col-span-1">
              <label
                htmlFor="searchInput"
                className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b1a3cc]"
              >
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a8bb8]" />
                <input
                  id="searchInput"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Team, stadium, city, referee…"
                  autoComplete="off"
                  className="h-[44px] w-full rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.72)] pl-9 pr-3 text-[14px] font-medium text-[#f6f2ff] outline-none transition placeholder:text-[#9a8bb8] focus:border-[#a78bfa] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.18)] sm:text-[13px]"
                />
              </div>
            </div>

            <div className="col-span-1 flex flex-col gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b1a3cc]">
                View
              </span>
              <div
                role="group"
                aria-label="Schedule layout"
                className="inline-flex h-[42px] gap-0.5 rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.72)] p-[3px]"
              >
                {(['cards', 'table'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setView(mode)}
                    className={`flex-1 cursor-pointer whitespace-nowrap rounded-[7px] px-3 text-[12px] font-semibold transition ${
                      view === mode
                        ? 'bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] text-white shadow-[0_3px_10px_rgba(124,58,237,0.35)]'
                        : 'text-[#b1a3cc] hover:text-[#f6f2ff]'
                    }`}
                  >
                    {mode === 'cards' ? 'Cards' : 'List'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Round Strip */}
          <div className="mt-4 border-t border-[rgba(178,143,255,0.16)] pt-4">
            <div
              ref={roundStripRef}
              role="tablist"
              aria-label="Jump to round"
              className="thin-scrollbar flex items-stretch gap-[7px] overflow-x-auto pb-1.5 pt-0.5"
            >
              <button
                type="button"
                role="tab"
                data-active={selectedRound === 'all'}
                aria-selected={selectedRound === 'all'}
                onClick={() => setRoundAndReveal('all')}
                className={`flex min-w-[72px] shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded-[10px] border px-2.5 py-2 transition ${
                  selectedRound === 'all'
                    ? 'border-[#d8b4fe] bg-[linear-gradient(150deg,#8b5cf6,#5b21b6)] text-white shadow-[0_8px_20px_rgba(124,58,237,0.38)]'
                    : 'border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.6)] text-[#f6f2ff] hover:-translate-y-0.5 hover:border-[#a78bfa] hover:bg-[rgba(124,58,237,0.2)]'
                }`}
              >
                <span className="font-[var(--font-num)] text-[18px] font-bold leading-none tracking-[0.04em]">
                  ALL
                </span>
                <span
                  className={`whitespace-nowrap text-[10px] ${
                    selectedRound === 'all' ? 'text-[#ece3ff]' : 'text-[#b1a3cc]'
                  }`}
                >
                  30 rounds
                </span>
                <span className="h-[5px]" />
              </button>

              {rounds.map((r) => {
                const meta = roundMeta[r];
                const isActive = selectedRound === String(r);
                const big = isBigRound(r);
                const br =
                  r > 1
                    ? fifaWindows.find(
                        (w) => w.start >= roundMeta[r - 1].last && w.end <= meta.first
                      )
                    : undefined;

                return (
                  <div key={r} className="flex shrink-0 items-stretch gap-[7px]">
                    {br && (
                      <span
                        title={`${br.event}: ${dateRange(br.start, br.end)}`}
                        className="flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#e8c87a]/90"
                      >
                        <span className="h-6 w-px bg-[rgba(232,200,122,0.35)]" />
                        FIFA break
                        <span className="h-6 w-px bg-[rgba(232,200,122,0.35)]" />
                      </span>
                    )}
                    <button
                      type="button"
                      role="tab"
                      data-active={isActive}
                      aria-selected={isActive}
                      title={
                        big
                          ? `Round ${r} — THE BIG ROUND: ${dateRange(meta.first, meta.last)}`
                          : `Round ${r}: ${dateRange(meta.first, meta.last)}`
                      }
                      onClick={() => setRoundAndReveal(String(r))}
                      className={`relative flex shrink-0 cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[10px] border transition ${
                        big
                          ? isActive
                            ? 'min-w-[84px] border-[#f5dfa2] bg-[linear-gradient(160deg,#f5dfa2_0%,#d4aa52_100%)] text-[#160a28] shadow-[0_10px_24px_rgba(232,200,122,0.38)]'
                            : 'min-w-[84px] border-[rgba(232,200,122,0.58)] bg-[linear-gradient(170deg,#2c1552_0%,#150b2a_100%)] text-[#f5dfa2] shadow-[0_6px_18px_rgba(124,58,237,0.22)] hover:-translate-y-0.5 hover:border-[#f5dfa2]'
                          : isActive
                            ? 'min-w-[72px] border-[#d8b4fe] bg-[linear-gradient(150deg,#8b5cf6,#5b21b6)] px-2.5 py-2 text-white shadow-[0_8px_20px_rgba(124,58,237,0.38)]'
                            : 'min-w-[72px] border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.6)] px-2.5 py-2 text-[#f6f2ff] hover:-translate-y-0.5 hover:border-[#a78bfa] hover:bg-[rgba(124,58,237,0.2)]'
                      }`}
                    >
                      {big ? (
                        <>
                          <span
                            aria-hidden="true"
                            className={`h-[2px] w-full ${
                              isActive
                                ? 'bg-[#160a28]/35'
                                : 'bg-[linear-gradient(90deg,transparent,#f5dfa2,transparent)]'
                            }`}
                          />
                          <div className="flex w-full flex-col items-center px-2.5 pb-1 pt-1.5">
                            <span className="inline-flex items-center gap-1 font-[var(--font-num)] text-[18px] font-extrabold leading-none tracking-[0.04em]">
                              <Crown
                                className={`h-3 w-3 shrink-0 ${
                                  isActive ? 'text-[#160a28]' : 'text-[#e8c87a]'
                                }`}
                              />
                              {formatRoundLabel(r)}
                            </span>
                            <span
                              className={`mt-0.5 whitespace-nowrap text-[10px] font-semibold ${
                                isActive ? 'text-[#28163e]' : 'text-[#f4dfb0]'
                              }`}
                            >
                              {shortDate(meta.first)}
                            </span>
                          </div>
                          <span
                            className={`w-full border-t py-[2px] text-center font-[var(--font-num)] text-[8.5px] font-extrabold uppercase tracking-[0.14em] ${
                              isActive
                                ? 'border-[rgba(22,10,40,0.18)] bg-[rgba(22,10,40,0.12)] text-[#160a28]'
                                : 'border-[rgba(232,200,122,0.24)] bg-[rgba(232,200,122,0.12)] text-[#f5dfa2]'
                            }`}
                          >
                            Big Round
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-[var(--font-num)] text-[18px] font-bold leading-none tracking-[0.04em]">
                            {formatRoundLabel(r)}
                          </span>
                          <span
                            className={`whitespace-nowrap text-[10px] ${
                              isActive ? 'text-[#ece3ff]' : 'text-[#b1a3cc]'
                            }`}
                          >
                            {shortDate(meta.first)}
                          </span>
                          <span className="flex h-[5px] gap-[3px]">
                            {meta.caf && (
                              <i className="block h-[5px] w-[5px] rounded-full bg-[#e8c87a]" />
                            )}
                            {meta.simultaneous && (
                              <i className="block h-[5px] w-[5px] rounded-full bg-[#f0abfc]" />
                            )}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="no-print mb-3.5 mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-[13px] text-[#b1a3cc]">
            Showing <strong className="font-bold text-[#f6f2ff]">{filteredMatches.length}</strong> of{' '}
            <strong className="font-bold text-[#f6f2ff]">{data.matches.length}</strong> fixtures
            across <strong className="font-bold text-[#f6f2ff]">{shownRounds.length}</strong>{' '}
            {shownRounds.length === 1 ? 'round' : 'rounds'}
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="hidden items-center gap-1.5 text-[11px] text-[#f5dfa2] sm:inline-flex">
              <Crown className="h-3.5 w-3.5 text-[#e8c87a]" />
              The Big Round (R10 &amp; R25)
            </span>
            <span className="hidden items-center gap-1.5 text-[11px] text-[#9a8bb8] sm:inline-flex">
              <i className="inline-block h-[7px] w-[7px] rounded-full bg-[#e8c87a]" />
              CAF rest planning
            </span>
            <span className="hidden items-center gap-1.5 text-[11px] text-[#9a8bb8] sm:inline-flex">
              <i className="inline-block h-[7px] w-[7px] rounded-full bg-[#f0abfc]" />
              Simultaneous kick-off
            </span>
            {shownRounds.length > 0 && (
              <button
                type="button"
                onClick={handleToggleAll}
                className="cursor-pointer text-[12px] font-semibold text-[#a78bfa] underline underline-offset-[3px] transition hover:text-[#e8c87a]"
              >
                {allCollapsed ? 'Expand all rounds' : 'Collapse all rounds'}
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer text-[12px] font-semibold text-[#a78bfa] underline underline-offset-[3px] transition hover:text-[#e8c87a]"
            >
              Reset filters
            </button>
          </div>
        </div>

        {/* Schedule Output */}
        {groupedByRound.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[rgba(196,181,253,0.34)] px-5 py-14 text-center text-[#b1a3cc]">
            <h3 className="mb-2 font-[var(--font-display)] text-[20px] font-bold text-[#f6f2ff]">
              No fixtures match your filters
            </h3>
            <p className="text-[14px]">
              Try a different club, round or search term — or reset the filters above.
            </p>
          </div>
        ) : (
          <div className="space-y-7">
            {groupedByRound.map(([r, rMatches]) => {
              const meta = roundMeta[r];
              const isCollapsed = collapsed.has(r);

              const byDateMap = new Map<string, Match[]>();
              for (const m of rMatches) {
                const list = byDateMap.get(m.date) ?? [];
                list.push(m);
                byDateMap.set(m.date, list);
              }
              const byDate = [...byDateMap.entries()];

              const bigInfo = getBigRoundInfo(r);
              const derbyCount = bigInfo
                ? rMatches.filter((m) => Boolean(getDerbyInfo(m.homeCode, m.awayCode))).length
                : 0;

              return (
                <section
                  key={r}
                  id={`round-${r}`}
                  className={`relative overflow-hidden rounded-[20px] transition ${
                    bigInfo
                      ? 'border border-[rgba(232,200,122,0.58)] bg-[linear-gradient(165deg,rgba(46,20,82,0.88)_0%,rgba(19,10,36,0.96)_55%,rgba(38,22,18,0.88)_100%)] shadow-[0_26px_70px_rgba(5,2,14,0.65),0_0_50px_rgba(139,92,246,0.16),inset_0_1px_0_rgba(245,223,162,0.34)]'
                      : 'rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(24,14,44,0.5)]'
                  }`}
                >
                  {bigInfo ? (
                    <div className="relative overflow-hidden border-b border-[rgba(232,200,122,0.28)]">
                      {/* Top gold shimmer rule */}
                      <div
                        aria-hidden="true"
                        className="h-[3px] w-full bg-[linear-gradient(90deg,transparent_0%,#e8c87a_22%,#f5dfa2_50%,#a78bfa_78%,transparent_100%)]"
                      />
                      {/* Subtle geometric accent pattern */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-[0.14]"
                        style={{
                          backgroundImage:
                            'radial-gradient(circle at 12% 20%, rgba(232,200,122,0.6) 0%, transparent 40%), radial-gradient(circle at 88% 80%, rgba(167,139,250,0.65) 0%, transparent 42%), repeating-linear-gradient(45deg, rgba(232,200,122,0.16) 0px, rgba(232,200,122,0.16) 1px, transparent 1px, transparent 22px)',
                        }}
                      />

                      <div className="relative flex flex-col gap-5 px-5 py-6 sm:px-7 sm:py-7">
                        <div className="flex flex-wrap items-start justify-between gap-5">
                          <div className="flex min-w-0 items-start gap-4">
                            <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[rgba(245,223,162,0.55)] bg-[linear-gradient(145deg,rgba(232,200,122,0.28),rgba(91,33,182,0.58))] shadow-[0_12px_30px_rgba(232,200,122,0.22),inset_0_1px_0_rgba(255,255,255,0.25)] sm:h-16 sm:w-16">
                              <Crown className="h-7 w-7 text-[#f5dfa2] sm:h-8 sm:w-8" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded bg-gradient-to-r from-[#f5dfa2] to-[#e8c87a] px-2 py-0.5 font-[var(--font-num)] text-[12px] font-extrabold tracking-[0.14em] text-[#1a0d2e]">
                                  ROUND {r}
                                </span>
                                <span className="rounded border border-[rgba(232,200,122,0.38)] bg-[rgba(232,200,122,0.12)] px-2 py-0.5 font-[var(--font-num)] text-[12px] font-bold tracking-[0.12em] text-[#f5dfa2]">
                                  {bigInfo.leg}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#d8c8ff]">
                                  <Sparkles className="h-3.5 w-3.5 text-[#f5dfa2]" />
                                  Marquee Weekend
                                </span>
                              </div>
                              <h3 className="mt-2 font-[var(--font-display)] text-[clamp(28px,4vw,44px)] font-extrabold leading-[0.95] tracking-[-0.02em] text-[#f6f2ff]">
                                THE{' '}
                                <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text text-transparent">
                                  BIG ROUND
                                </span>
                              </h3>
                              <p className="mt-2 max-w-[600px] text-[13.5px] leading-relaxed text-[#d2c5ea]">
                                {bigInfo.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
                            <button
                              type="button"
                              onClick={() => setRoundAndReveal(String(bigInfo.pairRound))}
                              className="no-print inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(232,200,122,0.44)] bg-[rgba(14,8,28,0.72)] px-3.5 py-2.5 text-[12px] font-bold text-[#f5dfa2] transition hover:border-[#f5dfa2] hover:bg-[rgba(232,200,122,0.16)]"
                            >
                              {bigInfo.round === 10
                                ? 'View Return Leg · R25'
                                : 'View First Leg · R10'}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleRoundCollapse(r)}
                              aria-expanded={!isCollapsed}
                              aria-label={isCollapsed ? `Expand Round ${r}` : `Collapse Round ${r}`}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(196,181,253,0.3)] bg-[rgba(124,58,237,0.22)] px-3 py-2.5 text-[12px] font-semibold text-[#ede9fe] transition hover:border-[#c4b5fd] hover:bg-[rgba(124,58,237,0.36)]"
                            >
                              {isCollapsed ? 'Show Fixtures' : 'Hide'}
                              <ChevronDown
                                className={`h-4 w-4 text-[#f5dfa2] transition-transform duration-200 ${
                                  isCollapsed ? '-rotate-90' : ''
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Stats & Derby Lineup Strip */}
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[rgba(232,200,122,0.18)] pt-4 text-[12px]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#f5dfa2]">
                            <Calendar className="h-3.5 w-3.5" />
                            {dateRange(meta.first, meta.last)}
                          </span>
                          <span className="text-[#d8c8ff]">
                            <strong className="text-[#f6f2ff]">{rMatches.length}</strong> marquee
                            fixtures
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[#d8c8ff]">
                            <Flame className="h-3.5 w-3.5 text-[#f5dfa2]" />
                            <strong className="text-[#f6f2ff]">{derbyCount}</strong> derby clashes
                          </span>
                          <span className="hidden h-3.5 w-px bg-[rgba(232,200,122,0.28)] md:inline-block" />
                          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#cbbde4]">
                            Casablanca · Rabat · Nord · Fès–Meknès · Doukkala
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleRoundCollapse(r)}
                      aria-expanded={!isCollapsed}
                      className={`flex w-full cursor-pointer flex-wrap items-center gap-3 px-4 py-3.5 text-left transition hover:bg-[linear-gradient(90deg,rgba(124,58,237,0.45),rgba(58,30,100,0.35))] sm:gap-4 sm:px-5 sm:py-4 ${
                        isCollapsed
                          ? 'bg-[linear-gradient(90deg,rgba(91,33,182,0.38),rgba(45,24,82,0.28))]'
                          : 'border-b border-[rgba(178,143,255,0.16)] bg-[linear-gradient(90deg,rgba(91,33,182,0.38),rgba(45,24,82,0.28))]'
                      }`}
                    >
                      <span className="rounded-md border border-[rgba(232,200,122,0.28)] bg-[rgba(232,200,122,0.11)] px-2.5 py-1 font-[var(--font-num)] text-[13px] font-bold tracking-[0.12em] text-[#e8c87a]">
                        {formatRoundLabel(r)}
                      </span>
                      <span className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
                        Round {r}
                      </span>
                      <span className="text-[12.5px] text-[#b1a3cc]">
                        {dateRange(meta.first, meta.last)} · {rMatches.length} fixtures
                      </span>

                      <span className="flex w-full flex-wrap items-center gap-1.5 sm:ml-auto sm:w-auto">
                        {r === 1 && (
                          <span className="rounded-full border border-[rgba(167,139,250,0.32)] bg-[rgba(167,139,250,0.15)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#d8c8ff]">
                            Season opener
                          </span>
                        )}
                        {r === 30 && (
                          <span className="rounded-full border border-[rgba(167,139,250,0.32)] bg-[rgba(167,139,250,0.15)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#d8c8ff]">
                            Final matchday
                          </span>
                        )}
                        {meta.caf && (
                          <span className="rounded-full border border-[rgba(232,200,122,0.3)] bg-[rgba(232,200,122,0.13)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#e8c87a]">
                            CAF rest window
                          </span>
                        )}
                        {meta.simultaneous && (
                          <span className="rounded-full border border-[rgba(240,171,252,0.3)] bg-[rgba(240,171,252,0.13)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#f5d0fe]">
                            Simultaneous 18:00
                          </span>
                        )}
                        <ChevronDown
                          className={`ml-1 h-4 w-4 text-[#b1a3cc] transition-transform duration-200 ${
                            isCollapsed ? '-rotate-90' : ''
                          }`}
                        />
                      </span>
                    </button>
                  )}

                  {!isCollapsed && (
                    <div
                      className={`space-y-5 ${
                        bigInfo ? 'p-4 sm:px-6 sm:pb-7 sm:pt-6' : 'p-3.5 sm:px-5 sm:pb-[22px] sm:pt-[18px]'
                      }`}
                    >
                      {byDate.map(([date, dMatches]) => (
                        <div key={date}>
                          <div
                            className={`mb-3 flex items-center gap-2.5 text-[12px] font-bold tracking-[0.06em] ${
                              bigInfo ? 'text-[#f5dfa2]' : 'text-[#d8c8ff]'
                            }`}
                          >
                            <span>{longDate(date)}</span>
                            <span className="text-[11px] font-medium text-[#9a8bb8]">
                              {dMatches.length} {dMatches.length === 1 ? 'match' : 'matches'}
                            </span>
                            <span
                              className={`h-px flex-1 bg-gradient-to-r to-transparent ${
                                bigInfo
                                  ? 'from-[rgba(232,200,122,0.45)]'
                                  : 'from-[rgba(196,181,253,0.34)]'
                              }`}
                            />
                          </div>

                          {view === 'cards' ? (
                            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                              {dMatches.map((m) => {
                                const hHi = selectedClub === m.home;
                                const aHi = selectedClub === m.away;
                                const clubMatch = hHi || aHi;
                                const isCaf = isCafPlanningNote(m.cafNote);
                                const isSim = isSimultaneousNote(m.cafNote);
                                const derby = getDerbyInfo(m.homeCode, m.awayCode);
                                const isMarqueeBig = Boolean(bigInfo && derby?.tier === 'marquee');
                                const noteText = isSim
                                  ? 'All 8 matches in this round kick off simultaneously — Saturday 18:00.'
                                  : m.cafNote;

                                if (isMarqueeBig && derby) {
                                  return (
                                    <article
                                      key={`${m.round}-${m.homeCode}-${m.awayCode}`}
                                      className="group relative overflow-hidden rounded-2xl border border-[rgba(245,223,162,0.68)] bg-[linear-gradient(135deg,rgba(78,34,132,0.88)_0%,rgba(28,14,52,0.96)_52%,rgba(68,42,20,0.88)_100%)] p-5 shadow-[0_22px_54px_rgba(5,2,14,0.58),0_0_38px_rgba(232,200,122,0.16)] transition duration-200 hover:-translate-y-0.5 hover:border-[#f5dfa2] md:col-span-2 sm:p-6"
                                    >
                                      <span
                                        aria-hidden="true"
                                        className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,#a78bfa,#f5dfa2,#e8c87a,#a78bfa)]"
                                      />
                                      <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(232,200,122,0.22),transparent_70%)]"
                                      />

                                      <div className="relative mb-5 flex flex-wrap items-center justify-between gap-2.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="inline-flex items-center gap-1.5 rounded bg-gradient-to-r from-[#f5dfa2] to-[#e8c87a] px-2.5 py-1 font-[var(--font-num)] text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#1a0d2e]">
                                            <Crown className="h-3.5 w-3.5" />
                                            Headline Fixture · {derby.label}
                                          </span>
                                          <span className="rounded border border-[rgba(232,200,122,0.34)] bg-[rgba(14,8,28,0.65)] px-2 py-0.5 font-[var(--font-num)] text-[14px] font-bold tracking-[0.06em] text-[#f5dfa2]">
                                            {m.kickoff}
                                          </span>
                                          <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#d8c8ff]">
                                            {m.day}
                                          </span>
                                        </div>
                                        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f4dfb0]">
                                          {bigInfo?.leg} · Round {m.round}
                                        </span>
                                      </div>

                                      <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
                                        <div className="flex min-w-0 flex-col items-center gap-2.5 text-center sm:flex-row sm:text-left">
                                          <div className="rounded-2xl border border-[rgba(245,223,162,0.35)] bg-[rgba(14,8,28,0.5)] p-2 shadow-[0_10px_24px_rgba(5,2,14,0.45)]">
                                            <ClubBadge
                                              code={m.homeCode}
                                              team={teamByName[m.home]}
                                              size="lg"
                                            />
                                          </div>
                                          <div className="min-w-0">
                                            <span className="block truncate font-[var(--font-display)] text-[clamp(16px,2.2vw,24px)] font-extrabold leading-tight text-[#f6f2ff]">
                                              {m.home}
                                            </span>
                                            <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#f4dfb0]">
                                              Home
                                            </span>
                                          </div>
                                        </div>

                                        <span className="relative grid h-11 w-11 shrink-0 rotate-45 place-items-center rounded-lg bg-[linear-gradient(135deg,#f5dfa2,#a855f7)] shadow-[0_0_26px_rgba(232,200,122,0.45)] sm:h-12 sm:w-12">
                                          <span className="absolute inset-[2.5px] rounded-[6px] bg-[#1a0d2e]" />
                                          <span className="relative -rotate-45 font-[var(--font-num)] text-[14px] font-extrabold tracking-[0.06em] text-[#f5dfa2]">
                                            VS
                                          </span>
                                        </span>

                                        <div className="flex min-w-0 flex-col items-center gap-2.5 text-center sm:flex-row-reverse sm:text-right">
                                          <div className="rounded-2xl border border-[rgba(245,223,162,0.35)] bg-[rgba(14,8,28,0.5)] p-2 shadow-[0_10px_24px_rgba(5,2,14,0.45)]">
                                            <ClubBadge
                                              code={m.awayCode}
                                              team={teamByName[m.away]}
                                              size="lg"
                                            />
                                          </div>
                                          <div className="min-w-0">
                                            <span className="block truncate font-[var(--font-display)] text-[clamp(16px,2.2vw,24px)] font-extrabold leading-tight text-[#f6f2ff]">
                                              {m.away}
                                            </span>
                                            <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#c4b5fd]">
                                              Away
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(232,200,122,0.22)] pt-3.5 text-[12px] text-[#ded3f2]">
                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                                          <span className="inline-flex items-center gap-1.5">
                                            <MapPin className="h-3.5 w-3.5 text-[#f5dfa2]" />
                                            {m.stadium} · {m.city}
                                          </span>
                                          <span className="inline-flex items-center gap-1.5">
                                            <ShieldCheck className="h-3.5 w-3.5 text-[#c4b5fd]" />
                                            Ref: {m.referee}
                                          </span>
                                        </div>
                                        <div className="no-print">{renderMatchOption(m)}</div>
                                      </div>
                                    </article>
                                  );
                                }

                                return (
                                  <article
                                    key={`${m.round}-${m.homeCode}-${m.awayCode}`}
                                    className={`group relative overflow-hidden rounded-xl border px-4 pb-3.5 pt-[15px] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(5,2,14,0.35)] ${
                                      bigInfo
                                        ? clubMatch
                                          ? 'border-[#f5dfa2] bg-[linear-gradient(155deg,rgba(98,46,168,0.52),rgba(32,16,58,0.94))]'
                                          : derby
                                            ? 'border-[rgba(232,200,122,0.42)] bg-[linear-gradient(155deg,rgba(56,28,96,0.82),rgba(24,13,44,0.92))] hover:border-[#e8c87a]'
                                            : 'border-[rgba(196,181,253,0.3)] bg-[linear-gradient(155deg,rgba(44,24,78,0.78),rgba(22,12,42,0.9))] hover:border-[rgba(232,200,122,0.5)]'
                                        : clubMatch
                                          ? 'border-[rgba(167,139,250,0.55)] bg-[linear-gradient(160deg,rgba(88,44,160,0.38),rgba(31,17,57,0.9))] hover:border-[rgba(196,181,253,0.34)]'
                                          : 'border-[rgba(178,143,255,0.16)] bg-[linear-gradient(160deg,rgba(39,23,70,0.72),rgba(25,14,46,0.82))] hover:border-[rgba(196,181,253,0.34)]'
                                    }`}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`absolute left-0 top-0 h-[2px] ${
                                        bigInfo
                                          ? derby
                                            ? 'w-24 bg-gradient-to-r from-[#f5dfa2] via-[#a78bfa] to-transparent opacity-95'
                                            : 'w-16 bg-gradient-to-r from-[#e8c87a] to-transparent opacity-80'
                                          : clubMatch
                                            ? 'w-11 bg-gradient-to-r from-[#e8c87a] to-transparent opacity-90'
                                            : 'w-11 bg-gradient-to-r from-[#a78bfa] to-transparent opacity-55'
                                      }`}
                                    />

                                    <div className="mb-3 flex flex-wrap items-center gap-2">
                                      <span className="rounded-[5px] bg-[rgba(232,200,122,0.11)] px-2 py-0.5 font-[var(--font-num)] text-[15px] font-bold tracking-[0.05em] text-[#e8c87a]">
                                        {m.kickoff}
                                      </span>
                                      <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#b1a3cc]">
                                        {m.day.slice(0, 3)}
                                      </span>
                                      {bigInfo && derby && (
                                        <span className="inline-flex items-center gap-1 rounded border border-[rgba(232,200,122,0.38)] bg-[rgba(232,200,122,0.12)] px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#f5dfa2]">
                                          <Flame className="h-2.5 w-2.5" />
                                          {derby.label}
                                        </span>
                                      )}
                                      <span className="ml-auto flex gap-1.5">
                                        {isCaf && (
                                          <i
                                            title="CAF rest planning"
                                            className="block h-[7px] w-[7px] rounded-full bg-[#e8c87a]"
                                          />
                                        )}
                                        {isSim && (
                                          <i
                                            title="Simultaneous kick-off"
                                            className="block h-[7px] w-[7px] rounded-full bg-[#f0abfc]"
                                          />
                                        )}
                                      </span>
                                    </div>

                                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                      <div className="flex min-w-0 items-center gap-2.5">
                                        <ClubBadge
                                          code={m.homeCode}
                                          team={teamByName[m.home]}
                                          size="md"
                                        />
                                        <span
                                          title={m.home}
                                          className={`truncate font-[var(--font-display)] text-[13.5px] leading-tight ${
                                            hHi
                                              ? 'font-extrabold text-[#e9d5ff]'
                                              : 'font-semibold text-[#f6f2ff]'
                                          }`}
                                        >
                                          {m.home}
                                        </span>
                                      </div>

                                      <span className="relative grid h-[25px] w-[25px] shrink-0 rotate-45 place-items-center rounded-[5px] bg-[linear-gradient(135deg,rgba(232,200,122,0.9),rgba(139,92,246,0.65))] shadow-[0_0_14px_rgba(139,92,246,0.35)]">
                                        <span className="absolute inset-[2px] rounded-[3px] bg-[#20123c]" />
                                        <span className="relative -rotate-45 font-[var(--font-num)] text-[10px] font-extrabold tracking-[0.03em] text-[#e8c87a]">
                                          VS
                                        </span>
                                      </span>

                                      <div className="flex min-w-0 flex-row-reverse items-center gap-2.5 text-right">
                                        <ClubBadge
                                          code={m.awayCode}
                                          team={teamByName[m.away]}
                                          size="md"
                                        />
                                        <span
                                          title={m.away}
                                          className={`truncate font-[var(--font-display)] text-[13.5px] leading-tight ${
                                            aHi
                                              ? 'font-extrabold text-[#e9d5ff]'
                                              : 'font-semibold text-[#f6f2ff]'
                                          }`}
                                        >
                                          {m.away}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="mt-3 grid gap-1 border-t border-[rgba(178,143,255,0.12)] pt-2.5 text-[11.5px] text-[#b1a3cc]">
                                      <div className="flex min-w-0 items-center gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9a8bb8]" />
                                        <span className="truncate" title={`${m.stadium} · ${m.city}`}>
                                          {m.stadium} · {m.city}
                                        </span>
                                      </div>
                                      <div className="flex min-w-0 items-center gap-1.5">
                                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#9a8bb8]" />
                                        <span className="truncate">Ref: {m.referee}</span>
                                      </div>
                                    </div>

                                    {noteText && (
                                      <div
                                        className={`mt-2.5 rounded-[7px] border px-2.5 py-1.5 text-[10.5px] leading-[1.4] ${
                                          isSim
                                            ? 'border-[rgba(240,171,252,0.22)] bg-[rgba(240,171,252,0.08)] text-[#f5d0fe]'
                                            : 'border-[rgba(232,200,122,0.2)] bg-[rgba(232,200,122,0.08)] text-[#f4dfb0]'
                                        }`}
                                      >
                                        {noteText}
                                      </div>
                                    )}

                                    <div className="no-print mt-3 flex justify-end border-t border-[rgba(178,143,255,0.14)] pt-2.5">
                                      {renderMatchOption(m)}
                                    </div>
                                  </article>
                                );
                              })}
                            </div>
                          ) : (
                            <div
                              className={`thin-scrollbar overflow-x-auto rounded-[10px] border ${
                                bigInfo
                                  ? 'border-[rgba(232,200,122,0.3)]'
                                  : 'border-[rgba(178,143,255,0.16)]'
                              }`}
                            >
                              <table className="w-full min-w-[760px] border-collapse text-[12.5px]">
                                <thead>
                                  <tr className="border-b border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.55)] text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#b1a3cc]">
                                    <th className="px-3 py-2.5">Date</th>
                                    <th className="px-3 py-2.5">KO</th>
                                    <th className="px-3 py-2.5">Home</th>
                                    <th className="px-3 py-2.5">Away</th>
                                    {bigInfo && <th className="px-3 py-2.5">Billing</th>}
                                    <th className="px-3 py-2.5">Stadium / City</th>
                                    <th className="px-3 py-2.5">Referee (proposed)</th>
                                    <th className="no-print px-3 py-2.5">Team sheets</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {dMatches.map((m) => {
                                    const hHi = selectedClub === m.home;
                                    const aHi = selectedClub === m.away;
                                    const clubMatch = hHi || aHi;
                                    const isCaf = isCafPlanningNote(m.cafNote);
                                    const isSim = isSimultaneousNote(m.cafNote);
                                    const derby = getDerbyInfo(m.homeCode, m.awayCode);

                                    return (
                                      <tr
                                        key={`${m.round}-${m.homeCode}-${m.awayCode}`}
                                        className={`border-b border-[rgba(178,143,255,0.09)] text-[#b1a3cc] last:border-b-0 hover:bg-[rgba(139,92,246,0.1)] ${
                                          bigInfo && derby?.tier === 'marquee'
                                            ? 'bg-[linear-gradient(90deg,rgba(232,200,122,0.12),rgba(139,92,246,0.14))]'
                                            : clubMatch
                                              ? 'bg-[rgba(139,92,246,0.12)]'
                                              : ''
                                        }`}
                                      >
                                        <td className="whitespace-nowrap px-3 py-2.5">
                                          {shortDate(m.date)}{' '}
                                          <span className="text-[#9a8bb8]">{m.day.slice(0, 3)}</span>
                                        </td>
                                        <td className="px-3 py-2.5 font-[var(--font-num)] text-[15px] font-bold text-[#e8c87a]">
                                          {m.kickoff}
                                        </td>
                                        <td className="px-3 py-2.5">
                                          <div className="flex items-center gap-2 whitespace-nowrap">
                                            <ClubBadge
                                              code={m.homeCode}
                                              team={teamByName[m.home]}
                                              size="sm"
                                            />
                                            <span
                                              className={`font-semibold ${
                                                hHi ? 'text-[#e9d5ff]' : 'text-[#f6f2ff]'
                                              }`}
                                            >
                                              {m.home}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                          <div className="flex items-center gap-2 whitespace-nowrap">
                                            <ClubBadge
                                              code={m.awayCode}
                                              team={teamByName[m.away]}
                                              size="sm"
                                            />
                                            <span
                                              className={`font-semibold ${
                                                aHi ? 'text-[#e9d5ff]' : 'text-[#f6f2ff]'
                                              }`}
                                            >
                                              {m.away}
                                            </span>
                                          </div>
                                        </td>
                                        {bigInfo && (
                                          <td className="whitespace-nowrap px-3 py-2.5">
                                            {derby ? (
                                              <span
                                                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${
                                                  derby.tier === 'marquee'
                                                    ? 'bg-gradient-to-r from-[#f5dfa2] to-[#e8c87a] text-[#1a0d2e]'
                                                    : 'border border-[rgba(232,200,122,0.35)] bg-[rgba(232,200,122,0.12)] text-[#f5dfa2]'
                                                }`}
                                              >
                                                {derby.tier === 'marquee' && (
                                                  <Crown className="h-2.5 w-2.5" />
                                                )}
                                                {derby.label}
                                              </span>
                                            ) : (
                                              <span className="text-[11px] text-[#9a8bb8]">
                                                Big Round
                                              </span>
                                            )}
                                          </td>
                                        )}
                                        <td className="px-3 py-2.5">
                                          {m.stadium}{' '}
                                          <span className="text-[#9a8bb8]">· {m.city}</span>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-2.5">
                                          {m.referee}
                                          {isCaf && (
                                            <i
                                              title="CAF rest planning"
                                              className="ml-1.5 inline-block h-[7px] w-[7px] rounded-full bg-[#e8c87a]"
                                            />
                                          )}
                                          {isSim && (
                                            <i
                                              title="Simultaneous kick-off"
                                              className="ml-1.5 inline-block h-[7px] w-[7px] rounded-full bg-[#f0abfc]"
                                            />
                                          )}
                                        </td>
                                        <td className="no-print px-3 py-2.5">
                                          {renderMatchOption(m, true)}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
