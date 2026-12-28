import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  bp2Data,
  shortClubName,
  uniqueCities,
  uniqueStadiums,
} from '../../data/botolaPro2Data';
import { ClubMonogram, MatchCard } from './Bp2Primitives';

interface FixturesProps {
  initialRound?: number;
  initialClub?: string;
  initialCity?: string;
  initialStadium?: string;
  onNavigate: (hash: string) => void;
}

export const Bp2Fixtures: React.FC<FixturesProps> = ({
  initialRound,
  initialClub,
  initialCity,
  initialStadium,
  onNavigate,
}) => {
  const [selectedRound, setSelectedRound] = useState<number | 'ALL'>(
    initialRound && initialRound >= 1 && initialRound <= 30 ? initialRound : 1,
  );
  const [clubFilter, setClubFilter] = useState<string>(initialClub || 'ALL');
  const [cityFilter, setCityFilter] = useState<string>(initialCity || 'ALL');
  const [stadiumFilter, setStadiumFilter] = useState<string>(initialStadium || 'ALL');
  const [venueSide, setVenueSide] = useState<'ALL' | 'HOME' | 'AWAY'>('ALL');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [roundJump, setRoundJump] = useState('');

  useEffect(() => {
    if (initialRound && initialRound >= 1 && initialRound <= 30) {
      setSelectedRound(initialRound);
    }
  }, [initialRound]);

  useEffect(() => {
    if (initialClub) {
      setClubFilter(initialClub);
      setSelectedRound('ALL');
    }
  }, [initialClub]);

  useEffect(() => {
    if (initialCity) {
      setCityFilter(initialCity);
      setSelectedRound('ALL');
    }
  }, [initialCity]);

  useEffect(() => {
    if (initialStadium) {
      setStadiumFilter(initialStadium);
      setSelectedRound('ALL');
    }
  }, [initialStadium]);

  const activeCalendarRound = useMemo(() => {
    if (selectedRound === 'ALL') return null;
    return bp2Data.calendar.find((c) => c.round === selectedRound) ?? null;
  }, [selectedRound]);

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bp2Data.matches.filter((m) => {
      if (selectedRound !== 'ALL' && m.round !== selectedRound) return false;
      if (clubFilter !== 'ALL') {
        const isHome = m.homeCode === clubFilter;
        const isAway = m.awayCode === clubFilter;
        if (!isHome && !isAway) return false;
        if (venueSide === 'HOME' && !isHome) return false;
        if (venueSide === 'AWAY' && !isAway) return false;
      }
      if (cityFilter !== 'ALL' && m.city !== cityFilter) return false;
      if (stadiumFilter !== 'ALL' && m.stadium !== stadiumFilter) return false;
      if (!q) return true;
      return (
        m.id.toLowerCase().includes(q) ||
        m.home.toLowerCase().includes(q) ||
        m.away.toLowerCase().includes(q) ||
        m.homeCode.toLowerCase().includes(q) ||
        m.awayCode.toLowerCase().includes(q) ||
        m.stadium.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q) ||
        m.date.toLowerCase().includes(q) ||
        m.matchweek.toLowerCase() === q
      );
    });
  }, [selectedRound, clubFilter, venueSide, cityFilter, stadiumFilter, query]);

  const hasFilters =
    clubFilter !== 'ALL' ||
    cityFilter !== 'ALL' ||
    stadiumFilter !== 'ALL' ||
    venueSide !== 'ALL' ||
    query.trim().length > 0;

  const resetFilters = () => {
    setClubFilter('ALL');
    setCityFilter('ALL');
    setStadiumFilter('ALL');
    setVenueSide('ALL');
    setQuery('');
  };

  const handlePrevRound = () => {
    if (selectedRound === 'ALL') setSelectedRound(1);
    else setSelectedRound(Math.max(1, selectedRound - 1));
  };

  const handleNextRound = () => {
    if (selectedRound === 'ALL') setSelectedRound(1);
    else setSelectedRound(Math.min(30, selectedRound + 1));
  };

  const handleRoundJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(roundJump.replace(/[^\d]/g, ''), 10);
    if (num >= 1 && num <= 30) {
      setSelectedRound(num);
      setRoundJump('');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-bp-border pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-bp-violet">
            Fixtures Control · Proposed 2027/2028
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-wide text-bp-ink sm:text-5xl">
            All 240 Matches
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-bp-muted">
            30 rounds, 8 fixtures per round, balanced home-and-away system. Goal fields remain blank
            for live entry and referees are marked TBC pending FRMF designation.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-xl border border-bp-border bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                viewMode === 'cards' ? 'bg-[#4C1D95] text-white' : 'text-bp-muted hover:text-bp-ink'
              }`}
              aria-label="Card view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                viewMode === 'table' ? 'bg-[#4C1D95] text-white' : 'text-bp-muted hover:text-bp-ink'
              }`}
              aria-label="Table view"
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Round Selector R01–R30 */}
      <section className="bp-card rounded-2xl p-4 sm:p-5" aria-label="Round navigation">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevRound}
              disabled={selectedRound === 1}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-bp-border bg-white text-bp-ink transition-colors hover:border-bp-violet hover:text-bp-violet active:scale-95 disabled:opacity-40 sm:h-8 sm:w-8 sm:rounded-lg"
              aria-label="Previous round"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-bp-deep">
              {selectedRound === 'ALL'
                ? 'All 30 Rounds (240 Matches)'
                : `Round ${String(selectedRound).padStart(2, '0')} · ${
                    activeCalendarRound?.startDate === activeCalendarRound?.endDate
                      ? activeCalendarRound?.startDate
                      : `${activeCalendarRound?.startDate} – ${activeCalendarRound?.endDate}`
                  }`}
            </span>
            <button
              type="button"
              onClick={handleNextRound}
              disabled={selectedRound === 30}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-bp-border bg-white text-bp-ink transition-colors hover:border-bp-violet hover:text-bp-violet active:scale-95 disabled:opacity-40 sm:h-8 sm:w-8 sm:rounded-lg"
              aria-label="Next round"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedRound('ALL')}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                selectedRound === 'ALL'
                  ? 'bg-[#4C1D95] text-white'
                  : 'border border-bp-border bg-bp-soft text-bp-ink hover:border-bp-violet'
              }`}
            >
              ALL 30
            </button>
            <form onSubmit={handleRoundJumpSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                inputMode="numeric"
                value={roundJump}
                onChange={(e) => setRoundJump(e.target.value)}
                placeholder="Go to R#"
                className="w-20 rounded-lg border border-bp-border bg-bp-soft px-2.5 py-1.5 font-mono text-xs text-bp-ink outline-none focus:border-bp-violet focus:bg-white"
                aria-label="Jump to round number"
              />
              <button
                type="submit"
                className="rounded-lg bg-bp-tint px-2.5 py-1.5 text-xs font-bold text-bp-deep hover:bg-bp-violet hover:text-white"
              >
                Go
              </button>
            </form>
          </div>
        </div>

        <div className="bp-scrollbar flex gap-1.5 overflow-x-auto pb-1.5">
          {bp2Data.calendar.map((cal) => {
            const active = selectedRound === cal.round;
            const isSync = cal.round === 29 || cal.round === 30;
            return (
              <button
                key={cal.round}
                type="button"
                onClick={() => setSelectedRound(cal.round)}
                className={`min-h-[40px] shrink-0 rounded-xl px-3 py-2 font-mono text-xs font-bold transition active:scale-95 sm:min-h-0 sm:rounded-lg sm:px-2.5 ${
                  active
                    ? 'bg-gradient-to-br from-[#4C1D95] to-[#7C3AED] text-white shadow-sm'
                    : isSync
                    ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                    : 'border border-bp-border bg-bp-soft text-bp-ink hover:border-bp-violet hover:bg-white'
                }`}
                title={`${cal.matchweek}: ${cal.startDate} – ${cal.endDate}`}
              >
                {cal.matchweek}
              </button>
            );
          })}
        </div>

        {activeCalendarRound && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-bp-border/70 pt-3 text-xs text-bp-muted">
            <span>
              <strong className="text-bp-ink">{activeCalendarRound.format}:</strong>{' '}
              {activeCalendarRound.kickoffPlan}
            </span>
            <span className="font-medium text-bp-deep">{activeCalendarRound.notes}</span>
          </div>
        )}
      </section>

      {/* Filters Bar */}
      <section className="bp-card rounded-2xl p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bp-subtle" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, club, city..."
              className="h-11 w-full rounded-xl border border-bp-border bg-bp-soft pl-9 pr-3 text-sm text-bp-ink outline-none focus:border-bp-violet focus:bg-white sm:h-auto sm:py-2 sm:text-xs"
            />
          </div>

          <select
            value={clubFilter}
            onChange={(e) => {
              setClubFilter(e.target.value);
              if (e.target.value !== 'ALL') setSelectedRound('ALL');
            }}
            className="h-11 rounded-xl border border-bp-border bg-bp-soft px-3 text-sm font-medium text-bp-ink outline-none focus:border-bp-violet focus:bg-white sm:h-auto sm:py-2 sm:text-xs"
            aria-label="Filter by club"
          >
            <option value="ALL">All clubs (16)</option>
            {bp2Data.clubs.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {shortClubName(c.name)}
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="h-11 rounded-xl border border-bp-border bg-bp-soft px-3 text-sm font-medium text-bp-ink outline-none focus:border-bp-violet focus:bg-white sm:h-auto sm:py-2 sm:text-xs"
            aria-label="Filter by city"
          >
            <option value="ALL">All cities ({uniqueCities.length})</option>
            {uniqueCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <select
            value={stadiumFilter}
            onChange={(e) => setStadiumFilter(e.target.value)}
            className="h-11 rounded-xl border border-bp-border bg-bp-soft px-3 text-sm font-medium text-bp-ink outline-none focus:border-bp-violet focus:bg-white sm:h-auto sm:py-2 sm:text-xs"
            aria-label="Filter by stadium"
          >
            <option value="ALL">All stadiums ({uniqueStadiums.length})</option>
            {uniqueStadiums.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              value={venueSide}
              onChange={(e) => setVenueSide(e.target.value as 'ALL' | 'HOME' | 'AWAY')}
              disabled={clubFilter === 'ALL'}
              className="h-11 flex-1 rounded-xl border border-bp-border bg-bp-soft px-3 text-sm font-medium text-bp-ink outline-none focus:border-bp-violet focus:bg-white disabled:opacity-50 sm:h-auto sm:py-2 sm:text-xs"
              aria-label="Filter home or away"
            >
              <option value="ALL">Home & Away</option>
              <option value="HOME">Home only</option>
              <option value="AWAY">Away only</option>
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-bp-border bg-white text-bp-muted hover:border-bp-violet hover:text-bp-violet"
                title="Reset filters"
                aria-label="Reset filters"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-bp-subtle">
          <span>
            Showing <strong className="font-mono text-bp-ink">{filteredMatches.length}</strong>{' '}
            {filteredMatches.length === 1 ? 'match' : 'matches'}
          </span>
          <span>Morocco Local Time · Blank goal fields</span>
        </div>
      </section>

      {/* Results: Cards or Compact Data Table */}
      {filteredMatches.length === 0 ? (
        <div className="bp-card rounded-2xl p-12 text-center">
          <p className="text-sm font-bold text-bp-ink">No fixtures match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              resetFilters();
              setSelectedRound('ALL');
            }}
            className="mt-3 rounded-lg bg-bp-violet px-4 py-2 text-xs font-semibold text-white hover:bg-bp-violet-hover"
          >
            Show All 240 Matches
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {filteredMatches.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              highlightClubCode={clubFilter !== 'ALL' ? clubFilter : undefined}
              onSelectClub={(code) => onNavigate(`#/clubs/${code}`)}
              onSelectRound={(r) => setSelectedRound(r)}
            />
          ))}
        </div>
      ) : (
        <div className="bp-card overflow-hidden rounded-2xl">
          <div className="bp-scrollbar overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-bp-border bg-[#4C1D95] text-[11px] font-bold uppercase tracking-wider text-white">
                  <th className="px-3.5 py-3">Match ID</th>
                  <th className="px-3 py-3">Rd</th>
                  <th className="px-3 py-3">Date & Day</th>
                  <th className="px-3 py-3">KO</th>
                  <th className="px-3 py-3">Home Club</th>
                  <th className="px-2 py-3 text-center">Score</th>
                  <th className="px-3 py-3">Away Club</th>
                  <th className="px-3 py-3">Stadium</th>
                  <th className="px-3 py-3">City</th>
                  <th className="px-3 py-3">Referee</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bp-border/70">
                {filteredMatches.map((m) => (
                  <tr key={m.id} className="transition-colors hover:bg-bp-soft">
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-bp-deep whitespace-nowrap">
                      {m.id}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-bp-muted">{m.matchweek}</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-bp-ink whitespace-nowrap">
                      {m.date}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold tabular-nums text-bp-violet">
                      {m.kickoff}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigate(`#/clubs/${m.homeCode}`)}
                        className="inline-flex items-center gap-2 font-semibold text-bp-ink hover:text-bp-violet"
                      >
                        <ClubMonogram code={m.homeCode} size="xs" />
                        <span className="whitespace-nowrap">{shortClubName(m.home)}</span>
                      </button>
                    </td>
                    <td className="px-2 py-2.5 text-center font-mono text-bp-subtle whitespace-nowrap">
                      – : –
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigate(`#/clubs/${m.awayCode}`)}
                        className="inline-flex items-center gap-2 font-semibold text-bp-ink hover:text-bp-violet"
                      >
                        <ClubMonogram code={m.awayCode} size="xs" />
                        <span className="whitespace-nowrap">{shortClubName(m.away)}</span>
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-bp-muted whitespace-nowrap">{m.stadium}</td>
                    <td className="px-3 py-2.5 text-bp-muted whitespace-nowrap">{m.city}</td>
                    <td className="px-3 py-2.5 text-[11px] text-bp-subtle whitespace-nowrap">
                      TBC
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-bp-muted whitespace-nowrap">
                      {m.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
