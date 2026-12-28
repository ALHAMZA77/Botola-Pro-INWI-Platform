import React, { FormEvent, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Home,
  Plane,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  bp2Data,
  getMatchesForRound,
  shortClubName,
} from '../../data/botolaPro2Data';
import type { Bp2Club } from '../../types/botola2';
import type {
  ClassementTab,
  FormResult,
  MatchEventsMap,
  MatchGoalEvent,
} from '../../types/botola';
import { computePlayerLeaderboard } from '../../utils/format';
import { ClubMonogram } from './Bp2Primitives';

const RESULTS_KEY = 'botola_pro_2_2027_28_results_v1';
const EVENTS_KEY = 'botola_pro_2_2027_28_match_events_v1';

export type Bp2ResultsMap = Record<string, [number, number]>;

type SortKey = 'name' | 'p' | 'w' | 'd' | 'l' | 'gf' | 'ga' | 'gd' | 'pts';

interface StandingRow {
  club: Bp2Club;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  form: FormResult[];
}

interface TeamMatchLog {
  round: number;
  date: string;
  kickoff: string;
  gf: number;
  ga: number;
  result: FormResult;
}

const loadResults = (): Bp2ResultsMap => {
  try {
    const raw = window.localStorage.getItem(RESULTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Bp2ResultsMap) : {};
  } catch {
    return {};
  }
};

const saveResults = (results: Bp2ResultsMap) => {
  try {
    if (Object.keys(results).length === 0) {
      window.localStorage.removeItem(RESULTS_KEY);
    } else {
      window.localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
    }
  } catch {
    // Ignore storage quota errors
  }
};

const loadEvents = (): MatchEventsMap => {
  try {
    const raw = window.localStorage.getItem(EVENTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as MatchEventsMap) : {};
  } catch {
    return {};
  }
};

const saveEvents = (events: MatchEventsMap) => {
  try {
    if (Object.keys(events).length === 0) {
      window.localStorage.removeItem(EVENTS_KEY);
    } else {
      window.localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    }
  } catch {
    // Ignore storage quota errors
  }
};

interface Bp2ClassementProps {
  onNavigate: (hash: string) => void;
}

const COLUMNS: Array<{ key: SortKey; label: string; alignLeft?: boolean; isPts?: boolean }> = [
  { key: 'name', label: 'Club', alignLeft: true },
  { key: 'p', label: 'P' },
  { key: 'w', label: 'W' },
  { key: 'd', label: 'D' },
  { key: 'l', label: 'L' },
  { key: 'gf', label: 'GF' },
  { key: 'ga', label: 'GA' },
  { key: 'gd', label: 'GD' },
  { key: 'pts', label: 'Pts', isPts: true },
];

const TABS: Array<{ id: ClassementTab; label: string; icon: typeof Trophy }> = [
  { id: 'overall', label: 'Overall', icon: Trophy },
  { id: 'scorers', label: 'Top Scorers', icon: Target },
  { id: 'assists', label: 'Top Assists', icon: Sparkles },
  { id: 'home', label: 'Home', icon: Home },
  { id: 'away', label: 'Away', icon: Plane },
  { id: 'form', label: 'Form', icon: Flame },
];

const FORM_STYLE: Record<FormResult, string> = {
  W: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  D: 'border-violet-300 bg-violet-50 text-violet-700',
  L: 'border-rose-300 bg-rose-50 text-rose-700',
};

export const Bp2Classement: React.FC<Bp2ClassementProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<ClassementTab>('overall');
  const [results, setResults] = useState<Bp2ResultsMap>(loadResults);
  const [matchEvents, setMatchEvents] = useState<MatchEventsMap>(loadEvents);
  const [drafts, setDrafts] = useState<Record<string, [string, string]>>({});
  const [entryRound, setEntryRound] = useState<number>(1);
  const [sortKey, setSortKey] = useState<SortKey>('pts');
  const [sortDir, setSortDir] = useState<1 | -1>(-1);
  const [confirmClear, setConfirmClear] = useState(false);

  // Per-match scorer/assist editor state
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);
  const [eventTeamCode, setEventTeamCode] = useState<string>('');
  const [eventScorer, setEventScorer] = useState<string>('');
  const [eventAssist, setEventAssist] = useState<string>('');
  const [eventMinute, setEventMinute] = useState<string>('');

  // Quick-add form inside Top Scorers / Top Assists tab
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickClubCode, setQuickClubCode] = useState<string>(bp2Data.clubs[0]?.code ?? '');
  const [quickRound, setQuickRound] = useState<number>(1);
  const [quickScorer, setQuickScorer] = useState<string>('');
  const [quickAssist, setQuickAssist] = useState<string>('');
  const [quickMinute, setQuickMinute] = useState<string>('');
  const [clubFilter, setClubFilter] = useState<string>('all');

  const clubByCode = useMemo<Record<string, Bp2Club>>(
    () => Object.fromEntries(bp2Data.clubs.map((c) => [c.code, c])),
    [],
  );

  const isTableTab =
    activeTab === 'overall' || activeTab === 'home' || activeTab === 'away' || activeTab === 'form';
  const scope = isTableTab ? activeTab : 'overall';

  const standings = useMemo<StandingRow[]>(() => {
    const map = new Map<string, StandingRow>();
    const logs = new Map<string, TeamMatchLog[]>();

    for (const club of bp2Data.clubs) {
      map.set(club.code, {
        club,
        p: 0,
        w: 0,
        d: 0,
        l: 0,
        gf: 0,
        ga: 0,
        gd: 0,
        pts: 0,
        form: [],
      });
      logs.set(club.code, []);
    }

    const orderedMatches = [...bp2Data.matches].sort((a, b) => {
      if (a.round !== b.round) return a.round - b.round;
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.kickoff.localeCompare(b.kickoff);
    });

    for (const m of orderedMatches) {
      const score = results[m.id];
      if (!score) continue;
      const [hg, ag] = score;
      if (!Number.isInteger(hg) || !Number.isInteger(ag) || hg < 0 || ag < 0) continue;

      const home = map.get(m.homeCode);
      const away = map.get(m.awayCode);
      if (!home || !away) continue;

      const homeRes: FormResult = hg > ag ? 'W' : hg < ag ? 'L' : 'D';
      const awayRes: FormResult = ag > hg ? 'W' : ag < hg ? 'L' : 'D';

      logs.get(m.homeCode)?.push({
        round: m.round,
        date: m.date,
        kickoff: m.kickoff,
        gf: hg,
        ga: ag,
        result: homeRes,
      });
      logs.get(m.awayCode)?.push({
        round: m.round,
        date: m.date,
        kickoff: m.kickoff,
        gf: ag,
        ga: hg,
        result: awayRes,
      });

      if (scope === 'form') continue;

      if (scope === 'overall' || scope === 'home') {
        home.p += 1;
        home.gf += hg;
        home.ga += ag;
        if (homeRes === 'W') {
          home.w += 1;
          home.pts += 3;
        } else if (homeRes === 'D') {
          home.d += 1;
          home.pts += 1;
        } else {
          home.l += 1;
        }
        home.form.push(homeRes);
      }

      if (scope === 'overall' || scope === 'away') {
        away.p += 1;
        away.gf += ag;
        away.ga += hg;
        if (awayRes === 'W') {
          away.w += 1;
          away.pts += 3;
        } else if (awayRes === 'D') {
          away.d += 1;
          away.pts += 1;
        } else {
          away.l += 1;
        }
        away.form.push(awayRes);
      }
    }

    const rows = Array.from(map.values()).map((r) => {
      const teamLogs = logs.get(r.club.code) ?? [];
      if (scope === 'form') {
        const lastFive = teamLogs.slice(-5);
        let p = 0;
        let w = 0;
        let d = 0;
        let l = 0;
        let gf = 0;
        let ga = 0;
        let pts = 0;
        for (const entry of lastFive) {
          p += 1;
          gf += entry.gf;
          ga += entry.ga;
          if (entry.result === 'W') {
            w += 1;
            pts += 3;
          } else if (entry.result === 'D') {
            d += 1;
            pts += 1;
          } else {
            l += 1;
          }
        }
        return {
          ...r,
          p,
          w,
          d,
          l,
          gf,
          ga,
          gd: gf - ga,
          pts,
          form: lastFive.map((e) => e.result),
        };
      }
      return {
        ...r,
        gd: r.gf - r.ga,
        form: r.form.slice(-5),
      };
    });

    rows.sort((a, b) => {
      if (sortKey === 'name') {
        return sortDir * shortClubName(a.club.name).localeCompare(shortClubName(b.club.name));
      }
      const diff = a[sortKey] - b[sortKey];
      if (diff !== 0) return sortDir * diff;
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return shortClubName(a.club.name).localeCompare(shortClubName(b.club.name));
    });

    return rows;
  }, [results, scope, sortKey, sortDir]);

  const playerLeaderboard = useMemo(() => computePlayerLeaderboard(matchEvents), [matchEvents]);

  const filteredScorers = useMemo(
    () =>
      playerLeaderboard
        .filter((p) => p.goals > 0 && (clubFilter === 'all' || p.teamCode === clubFilter))
        .sort((a, b) => {
          if (b.goals !== a.goals) return b.goals - a.goals;
          if (b.assists !== a.assists) return b.assists - a.assists;
          return a.player.localeCompare(b.player);
        }),
    [playerLeaderboard, clubFilter],
  );

  const filteredAssists = useMemo(
    () =>
      playerLeaderboard
        .filter((p) => p.assists > 0 && (clubFilter === 'all' || p.teamCode === clubFilter))
        .sort((a, b) => {
          if (b.assists !== a.assists) return b.assists - a.assists;
          if (b.goals !== a.goals) return b.goals - a.goals;
          return a.player.localeCompare(b.player);
        }),
    [playerLeaderboard, clubFilter],
  );

  const loggedGoalsCount = useMemo(
    () =>
      Object.values(matchEvents).reduce(
        (sum, list) => sum + (Array.isArray(list) ? list.filter((e) => e.scorer.trim()).length : 0),
        0,
      ),
    [matchEvents],
  );

  const loggedAssistsCount = useMemo(
    () =>
      Object.values(matchEvents).reduce(
        (sum, list) =>
          sum + (Array.isArray(list) ? list.filter((e) => e.assist?.trim()).length : 0),
        0,
      ),
    [matchEvents],
  );

  const playedCount = useMemo(
    () => bp2Data.matches.filter((m) => Boolean(results[m.id])).length,
    [results],
  );

  const totalGoals = useMemo(
    () =>
      bp2Data.matches.reduce((sum, m) => {
        const sc = results[m.id];
        return sc ? sum + sc[0] + sc[1] : sum;
      }, 0),
    [results],
  );

  const roundMatches = useMemo(() => getMatchesForRound(entryRound), [entryRound]);
  const roundCalendar = useMemo(
    () => bp2Data.calendar.find((c) => c.round === entryRound) ?? null,
    [entryRound],
  );

  const handleSwitchTab = (tab: ClassementTab) => {
    setActiveTab(tab);
    setSortKey('pts');
    setSortDir(-1);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === -1 ? 1 : -1));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 1 : -1);
    }
  };

  const getScoreInputs = (matchId: string): [string, string] => {
    if (drafts[matchId]) return drafts[matchId];
    const saved = results[matchId];
    if (saved) return [String(saved[0]), String(saved[1])];
    return ['', ''];
  };

  const handleScoreChange = (matchId: string, side: 0 | 1, rawValue: string) => {
    const clean = rawValue.replace(/[^\d]/g, '').slice(0, 2);
    const current = getScoreInputs(matchId);
    const nextPair: [string, string] =
      side === 0 ? [clean, current[1]] : [current[0], clean];

    setDrafts((prev) => ({ ...prev, [matchId]: nextPair }));

    setResults((prev) => {
      const next = { ...prev };
      if (nextPair[0] === '' && nextPair[1] === '') {
        delete next[matchId];
        saveResults(next);
        return next;
      }
      if (nextPair[0] !== '' && nextPair[1] !== '') {
        const hg = parseInt(nextPair[0], 10);
        const ag = parseInt(nextPair[1], 10);
        if (!Number.isNaN(hg) && !Number.isNaN(ag)) {
          next[matchId] = [hg, ag];
          saveResults(next);
        }
      }
      return next;
    });
  };

  const clearMatchScore = (matchId: string) => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[matchId];
      return next;
    });
    setResults((prev) => {
      const next = { ...prev };
      delete next[matchId];
      saveResults(next);
      return next;
    });
  };

  const appendEvent = (matchKey: string, event: Omit<MatchGoalEvent, 'id'>) => {
    setMatchEvents((prev) => {
      const existing = prev[matchKey] ?? [];
      const entry: MatchGoalEvent = {
        ...event,
        id: `bp2_ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      };
      const next: MatchEventsMap = { ...prev, [matchKey]: [...existing, entry] };
      saveEvents(next);
      return next;
    });
  };

  const removeEvent = (matchKey: string, eventId: string) => {
    setMatchEvents((prev) => {
      const existing = prev[matchKey] ?? [];
      const filtered = existing.filter((e) => e.id !== eventId);
      const next = { ...prev };
      if (filtered.length === 0) delete next[matchKey];
      else next[matchKey] = filtered;
      saveEvents(next);
      return next;
    });
  };

  const handleToggleMatchEvents = (matchId: string, homeCode: string) => {
    if (expandedMatchId === matchId) {
      setExpandedMatchId(null);
      return;
    }
    setExpandedMatchId(matchId);
    setEventTeamCode(homeCode);
    setEventScorer('');
    setEventAssist('');
    setEventMinute('');
  };

  const handleAddMatchEvent = (e: FormEvent, matchId: string, fallbackTeamCode: string) => {
    e.preventDefault();
    const teamCode = eventTeamCode || fallbackTeamCode;
    const scorer = eventScorer.trim();
    const assist = eventAssist.trim();
    if (!scorer && !assist) return;
    appendEvent(matchId, {
      teamCode,
      scorer,
      assist: assist || undefined,
      minute: eventMinute.trim() || undefined,
    });
    setEventScorer('');
    setEventAssist('');
    setEventMinute('');
  };

  const handleQuickAddEvent = (e: FormEvent) => {
    e.preventDefault();
    const scorer = quickScorer.trim();
    const assist = quickAssist.trim();
    if (!scorer && !assist) return;
    const key = `bp2-manual-r${quickRound}-${quickClubCode}`;
    appendEvent(key, {
      teamCode: quickClubCode,
      scorer,
      assist: assist || undefined,
      minute: quickMinute.trim() || undefined,
    });
    setQuickScorer('');
    setQuickAssist('');
    setQuickMinute('');
  };

  const handleClearAll = () => {
    setDrafts({});
    setResults({});
    setMatchEvents({});
    setExpandedMatchId(null);
    saveResults({});
    saveEvents({});
    setConfirmClear(false);
  };

  const tableTitleMap: Record<ClassementTab, string> = {
    overall: 'Botola Pro 2 Table',
    home: 'Home Classement',
    away: 'Away Classement',
    form: 'Form Classement (Last 5 Matches)',
    scorers: 'Top Scorers',
    assists: 'Top Assists',
  };

  const tableHintMap: Record<ClassementTab, string> = {
    overall: 'Click any column header to sort · Win = 3 pts, Draw = 1 pt',
    home: 'Home fixtures only · Click any column header to sort',
    away: 'Away fixtures only · Click any column header to sort',
    form: 'Last 5 entered results per club (oldest → latest)',
    scorers: `${loggedGoalsCount} goal${loggedGoalsCount === 1 ? '' : 's'} logged locally`,
    assists: `${loggedAssistsCount} assist${loggedAssistsCount === 1 ? '' : 's'} logged locally`,
  };

  const renderFormPills = (form: FormResult[]) => {
    if (form.length === 0) {
      return <span className="font-mono text-xs text-bp-subtle">—</span>;
    }
    return (
      <div className="inline-flex items-center justify-center gap-1">
        {form.slice(-5).map((res, i) => (
          <span
            key={`${res}-${i}`}
            title={res === 'W' ? 'Win' : res === 'D' ? 'Draw' : 'Loss'}
            className={`inline-grid h-5 w-5 place-items-center rounded border font-mono text-[10px] font-extrabold leading-none ${FORM_STYLE[res]}`}
          >
            {res}
          </span>
        ))}
      </div>
    );
  };

  const renderLeaderboard = (mode: 'scorers' | 'assists') => {
    const isScorers = mode === 'scorers';
    const rows = isScorers ? filteredScorers : filteredAssists;

    return (
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <select
            value={clubFilter}
            onChange={(e) => setClubFilter(e.target.value)}
            aria-label="Filter leaderboard by club"
            className="rounded-xl border border-bp-border bg-white px-3 py-2 text-xs font-semibold text-bp-ink outline-none focus:border-bp-violet"
          >
            <option value="all">All 16 clubs</option>
            {bp2Data.clubs.map((c) => (
              <option key={c.code} value={c.code}>
                {shortClubName(c.name)} ({c.code})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowQuickAdd((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showQuickAdd ? 'Close Logger' : 'Log Goal / Assist'}</span>
          </button>
        </div>

        {showQuickAdd && (
          <form
            onSubmit={handleQuickAddEvent}
            className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#DDD6FE] bg-[#F8F5FF] p-3.5 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.65fr_1.15fr_1.15fr_0.5fr_auto]"
          >
            <select
              value={quickClubCode}
              onChange={(e) => setQuickClubCode(e.target.value)}
              aria-label="Club"
              className="h-9 rounded-lg border border-bp-border bg-white px-2.5 text-xs font-medium text-bp-ink outline-none focus:border-bp-violet"
            >
              {bp2Data.clubs.map((c) => (
                <option key={c.code} value={c.code}>
                  {shortClubName(c.name)} ({c.code})
                </option>
              ))}
            </select>

            <select
              value={String(quickRound)}
              onChange={(e) => setQuickRound(Number(e.target.value))}
              aria-label="Round"
              className="h-9 rounded-lg border border-bp-border bg-white px-2.5 font-mono text-xs font-semibold text-bp-ink outline-none focus:border-bp-violet"
            >
              {bp2Data.calendar.map((c) => (
                <option key={c.round} value={String(c.round)}>
                  R{String(c.round).padStart(2, '0')}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={quickScorer}
              onChange={(e) => setQuickScorer(e.target.value)}
              placeholder="Scorer name (optional)"
              className="h-9 rounded-lg border border-bp-border bg-white px-2.5 text-xs text-bp-ink outline-none focus:border-bp-violet"
            />
            <input
              type="text"
              value={quickAssist}
              onChange={(e) => setQuickAssist(e.target.value)}
              placeholder="Assist name (optional)"
              className="h-9 rounded-lg border border-bp-border bg-white px-2.5 text-xs text-bp-ink outline-none focus:border-bp-violet"
            />
            <input
              type="text"
              value={quickMinute}
              onChange={(e) => setQuickMinute(e.target.value.replace(/[^\d+']/g, '').slice(0, 5))}
              placeholder="Min"
              className="h-9 rounded-lg border border-bp-border bg-white px-2 text-center font-mono text-xs text-bp-ink outline-none focus:border-bp-violet"
            />
            <button
              type="submit"
              className="h-9 cursor-pointer rounded-lg bg-[#4C1D95] px-4 text-xs font-bold text-white transition hover:bg-[#5B21B6]"
            >
              Add
            </button>
          </form>
        )}

        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#C4B5FD] bg-[#F8F5FF]/70 px-5 py-12 text-center">
            <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-[#EDE9FE] text-[#6D28D9]">
              {isScorers ? <Target className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
            </div>
            <h3 className="font-display text-xl font-extrabold uppercase text-bp-ink">
              {isScorers ? 'No goal scorers recorded yet' : 'No assists recorded yet'}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-bp-muted">
              No player stats are pre-filled from the Botola Pro 2 PDF. Use{' '}
              <strong>Log Goal / Assist</strong> above or open <strong>Scorers &amp; Assists</strong>{' '}
              on any entered match below to build your live leaderboard.
            </p>
          </div>
        ) : (
          <div className="bp-scrollbar overflow-x-auto rounded-xl border border-bp-border">
            <table className="w-full min-w-[540px] border-collapse text-sm">
              <thead>
                <tr className="bg-[#4C1D95] text-[11px] font-bold uppercase tracking-wider text-white">
                  <th className="w-12 px-3 py-3 text-center">Pos</th>
                  <th className="px-3 py-3 text-left">Player</th>
                  <th className="px-3 py-3 text-left">Club</th>
                  <th className="px-3 py-3 text-center">MP</th>
                  <th className={`px-3 py-3 text-center ${isScorers ? 'text-[#F5DFA2]' : ''}`}>
                    Goals
                  </th>
                  <th className={`px-3 py-3 text-center ${!isScorers ? 'text-[#F5DFA2]' : ''}`}>
                    Assists
                  </th>
                  <th className="bg-[#3B157A] px-3 py-3 text-center">G+A</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bp-border/70">
                {rows.map((row, idx) => {
                  const pos = idx + 1;
                  const club = clubByCode[row.teamCode];
                  return (
                    <tr key={row.key} className="bg-white transition-colors hover:bg-bp-soft">
                      <td className="px-3 py-3 text-center font-mono text-xs font-extrabold tabular-nums text-[#4C1D95]">
                        {pos}
                      </td>
                      <td className="px-3 py-3 font-bold text-bp-ink">{row.player}</td>
                      <td className="px-3 py-3">
                        <div className="inline-flex items-center gap-2">
                          <ClubMonogram code={row.teamCode} size="xs" />
                          <span className="text-xs font-semibold text-bp-muted">
                            {club ? shortClubName(club.name) : row.teamCode}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center font-mono text-xs tabular-nums text-bp-muted">
                        {row.matches}
                      </td>
                      <td
                        className={`px-3 py-3 text-center font-mono text-sm tabular-nums ${
                          isScorers ? 'font-extrabold text-[#4C1D95]' : 'font-semibold text-bp-muted'
                        }`}
                      >
                        {row.goals}
                      </td>
                      <td
                        className={`px-3 py-3 text-center font-mono text-sm tabular-nums ${
                          !isScorers ? 'font-extrabold text-[#4C1D95]' : 'font-semibold text-bp-muted'
                        }`}
                      >
                        {row.assists}
                      </td>
                      <td className="bg-bp-soft/60 px-3 py-3 text-center font-mono text-sm font-extrabold tabular-nums text-[#4C1D95]">
                        {row.goals + row.assists}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-bp-border pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-bp-violet">
            Live Standings &amp; Stats · Season 2027/2028
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-wide text-bp-ink sm:text-5xl">
            Classement
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-bp-muted">
            Switch between Overall, Top Scorers, Top Assists, Home, Away, and Form tables. All 16
            clubs start at zero for live entry and update automatically in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-bp-border bg-white px-4 py-2 text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-bp-subtle">
              Matches Logged
            </div>
            <div className="font-mono text-base font-bold tabular-nums text-[#4C1D95]">
              {playedCount} / {bp2Data.matches.length}
            </div>
          </div>
          <div className="rounded-xl border border-bp-border bg-white px-4 py-2 text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-bp-subtle">
              Total Goals
            </div>
            <div className="font-mono text-base font-bold tabular-nums text-[#4C1D95]">
              {totalGoals}
            </div>
          </div>

          {(playedCount > 0 || loggedGoalsCount > 0 || loggedAssistsCount > 0) && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Scores
            </button>
          )}

          {confirmClear && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs">
              <span className="font-semibold text-rose-900">Clear all?</span>
              <button
                type="button"
                onClick={handleClearAll}
                className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg bg-white px-2.5 py-1 font-semibold text-bp-ink hover:bg-bp-soft"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Botola Pro 2 Classement views"
        className="bp-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSwitchTab(tab.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide transition ${
                active
                  ? 'border-[#4C1D95] bg-gradient-to-r from-[#4C1D95] via-[#6D28D9] to-[#7C3AED] text-white shadow-[0_8px_20px_-6px_rgba(76,29,149,0.45)]'
                  : 'border-bp-border bg-white text-bp-muted hover:border-[#A78BFA] hover:bg-[#F8F5FF] hover:text-[#4C1D95]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Card (Standings or Player Leaderboard) */}
      <section className="bp-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bp-border bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
              alt="Botola Pro 2 Inwi logo"
              className="h-8 w-7 shrink-0 object-contain"
            />
            <h2 className="font-display text-xl font-extrabold uppercase tracking-wide text-bp-ink">
              {tableTitleMap[activeTab]}
            </h2>
          </div>
          <span className="text-xs text-bp-subtle">{tableHintMap[activeTab]}</span>
        </div>

        {isTableTab ? (
          <>
            <div className="bp-scrollbar overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-sm">
                <thead>
                  <tr className="bg-[#4C1D95] text-[11px] font-bold uppercase tracking-wider text-white">
                    <th className="sticky left-0 z-10 w-12 bg-[#4C1D95] px-2.5 py-3 text-center sm:w-14 sm:px-4">
                      Pos
                    </th>
                    {COLUMNS.map((col) => {
                      const active = sortKey === col.key;
                      const isClub = col.key === 'name';
                      return (
                        <th
                          key={col.key}
                          className={`px-3 py-3 ${col.alignLeft ? 'text-left' : 'text-center'} ${
                            isClub
                              ? 'sticky left-12 z-10 bg-[#4C1D95] shadow-[2px_0_8px_rgba(46,16,101,0.18)] sm:left-14'
                              : ''
                          } ${col.isPts ? 'w-20 bg-[#3B157A]' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSort(col.key)}
                            className={`inline-flex cursor-pointer items-center gap-1 uppercase tracking-wider hover:text-[#DDD6FE] ${
                              active ? 'text-[#F5DFA2]' : 'text-white'
                            }`}
                          >
                            {col.label}
                            {active &&
                              (sortDir === -1 ? (
                                <ArrowDown className="h-3 w-3" />
                              ) : (
                                <ArrowUp className="h-3 w-3" />
                              ))}
                          </button>
                        </th>
                      );
                    })}
                    <th className="px-3 py-3 text-center">Form</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bp-border/70">
                  {standings.map((row, idx) => {
                    const pos = idx + 1;
                    const isPromotion = activeTab === 'overall' && pos <= 2;
                    const isRelegation = activeTab === 'overall' && pos >= 15;
                    return (
                      <tr
                        key={row.club.code}
                        className={`transition-colors hover:bg-bp-soft ${
                          isPromotion
                            ? 'bg-emerald-50/45'
                            : isRelegation
                            ? 'bg-rose-50/40'
                            : 'bg-white'
                        }`}
                      >
                        <td
                          className={`sticky left-0 z-10 px-2.5 py-3 text-center sm:px-4 ${
                            isPromotion
                              ? 'bg-[#f1fcf6]'
                              : isRelegation
                              ? 'bg-[#fff4f6]'
                              : 'bg-white'
                          }`}
                        >
                          <div className="inline-flex items-center justify-center gap-1 font-mono text-xs font-bold tabular-nums text-bp-ink sm:gap-1.5">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isPromotion
                                  ? 'bg-emerald-500'
                                  : isRelegation
                                  ? 'bg-rose-500'
                                  : 'bg-transparent'
                              }`}
                              aria-hidden="true"
                            />
                            {pos}
                          </div>
                        </td>
                        <td
                          className={`sticky left-12 z-10 px-2.5 py-3 shadow-[2px_0_8px_rgba(76,29,149,0.08)] sm:left-14 sm:px-3 ${
                            isPromotion
                              ? 'bg-[#f1fcf6]'
                              : isRelegation
                              ? 'bg-[#fff4f6]'
                              : 'bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onNavigate(`#/pro2/clubs/${row.club.code}`)}
                            className="group inline-flex cursor-pointer items-center gap-2 text-left sm:gap-3"
                          >
                            <ClubMonogram code={row.club.code} size="sm" />
                            <div className="min-w-0">
                              <div className="max-w-[116px] truncate text-xs font-bold text-bp-ink group-hover:text-bp-violet sm:max-w-none sm:text-sm">
                                {shortClubName(row.club.name)}
                              </div>
                              <div className="font-mono text-[10px] text-bp-subtle">
                                {row.club.code}
                                <span className="hidden sm:inline"> · {row.club.city}</span>
                              </div>
                            </div>
                          </button>
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs font-semibold tabular-nums text-bp-ink">
                          {row.p}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs tabular-nums text-bp-muted">
                          {row.w}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs tabular-nums text-bp-muted">
                          {row.d}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs tabular-nums text-bp-muted">
                          {row.l}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs tabular-nums text-bp-muted">
                          {row.gf}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs tabular-nums text-bp-muted">
                          {row.ga}
                        </td>
                        <td
                          className={`px-3 py-3 text-center font-mono text-xs font-semibold tabular-nums ${
                            row.gd > 0
                              ? 'text-emerald-700'
                              : row.gd < 0
                              ? 'text-rose-700'
                              : 'text-bp-subtle'
                          }`}
                        >
                          {row.gd > 0 ? `+${row.gd}` : row.gd}
                        </td>
                        <td className="bg-bp-soft/60 px-3 py-3 text-center font-mono text-sm font-extrabold tabular-nums text-[#4C1D95]">
                          {row.pts}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-center">
                          {renderFormPills(row.form)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-bp-border bg-bp-soft/50 px-5 py-3 text-xs text-bp-muted">
              {activeTab === 'overall' ? (
                <div className="flex flex-wrap items-center gap-5">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Promotion to Botola Pro Inwi (1–2)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    Relegation zone (15–16)
                  </span>
                </div>
              ) : (
                <span>
                  {activeTab === 'home' && 'Shows results from home fixtures only.'}
                  {activeTab === 'away' && 'Shows results from away fixtures only.'}
                  {activeTab === 'form' &&
                    'Ranked strictly by each club’s last 5 entered results (oldest → latest).'}
                </span>
              )}
              <span className="text-[11px] text-bp-subtle">
                Tie-breakers: Points → Goal Difference → Goals For → Club Name
              </span>
            </div>
          </>
        ) : (
          renderLeaderboard(activeTab)
        )}
      </section>

      {/* Round-by-Round Live Score Entry */}
      <section className="bp-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-bp-border pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-bp-violet">
              Live Score Entry
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-extrabold uppercase tracking-wide text-bp-ink">
              Round {String(entryRound).padStart(2, '0')} Results
            </h2>
            {roundCalendar && (
              <p className="mt-0.5 font-mono text-xs text-bp-subtle">
                {roundCalendar.startDate === roundCalendar.endDate
                  ? roundCalendar.startDate
                  : `${roundCalendar.startDate} – ${roundCalendar.endDate}`}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEntryRound((r) => Math.max(1, r - 1))}
              disabled={entryRound === 1}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-bp-border bg-white text-bp-ink hover:border-bp-violet hover:text-bp-violet disabled:opacity-40"
              aria-label="Previous round"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <select
              value={entryRound}
              onChange={(e) => setEntryRound(Number(e.target.value))}
              className="rounded-lg border border-bp-border bg-bp-soft px-3 py-2 font-mono text-xs font-bold text-bp-ink outline-none focus:border-bp-violet focus:bg-white"
              aria-label="Select round for score entry"
            >
              {bp2Data.calendar.map((c) => (
                <option key={c.round} value={c.round}>
                  {c.matchweek} · Round {String(c.round).padStart(2, '0')}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setEntryRound((r) => Math.min(30, r + 1))}
              disabled={entryRound === 30}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-bp-border bg-white text-bp-ink hover:border-bp-violet hover:text-bp-violet disabled:opacity-40"
              aria-label="Next round"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {roundMatches.map((m) => {
            const [hg, ag] = getScoreInputs(m.id);
            const hasSaved = Boolean(results[m.id]);
            const events = matchEvents[m.id] ?? [];
            const isExpanded = expandedMatchId === m.id;
            const activeTeamCode = eventTeamCode || m.homeCode;

            return (
              <div
                key={m.id}
                className={`rounded-xl border transition-colors ${
                  hasSaved ? 'border-[#C4B5FD] bg-[#F8F7FC]' : 'border-bp-border bg-white'
                }`}
              >
                <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-bp-subtle">
                      <span>{m.id}</span>
                      <span>·</span>
                      <span>{m.date}</span>
                      <span>·</span>
                      <span>{m.kickoff}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-xs font-bold text-bp-ink">
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <ClubMonogram code={m.homeCode} size="xs" />
                        <span className="truncate">{shortClubName(m.home)}</span>
                      </span>
                      <span className="shrink-0 px-1 text-[10px] text-bp-subtle">vs</span>
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-right">{shortClubName(m.away)}</span>
                        <ClubMonogram code={m.awayCode} size="xs" />
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-1.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={hg}
                      onChange={(e) => handleScoreChange(m.id, 0, e.target.value)}
                      placeholder="–"
                      aria-label={`${shortClubName(m.home)} goals`}
                      className="h-11 w-12 rounded-xl border border-bp-border bg-white text-center font-mono text-base font-bold tabular-nums text-[#4C1D95] outline-none focus:border-bp-violet focus:ring-2 focus:ring-bp-violet/20 sm:h-9 sm:w-11 sm:rounded-lg sm:text-sm"
                    />
                    <span className="font-mono text-xs font-bold text-bp-subtle">:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={ag}
                      onChange={(e) => handleScoreChange(m.id, 1, e.target.value)}
                      placeholder="–"
                      aria-label={`${shortClubName(m.away)} goals`}
                      className="h-11 w-12 rounded-xl border border-bp-border bg-white text-center font-mono text-base font-bold tabular-nums text-[#4C1D95] outline-none focus:border-bp-violet focus:ring-2 focus:ring-bp-violet/20 sm:h-9 sm:w-11 sm:rounded-lg sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => clearMatchScore(m.id)}
                      disabled={!hasSaved && hg === '' && ag === ''}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-bp-subtle transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-25 sm:h-9 sm:w-7 sm:rounded-lg"
                      aria-label={`Clear score for ${m.id}`}
                      title="Clear score"
                    >
                      <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    </button>
                  </div>
                </div>

                {(hasSaved || events.length > 0) && (
                  <div className="border-t border-bp-border/70 px-3.5 py-2">
                    <button
                      type="button"
                      onClick={() => handleToggleMatchEvents(m.id, m.homeCode)}
                      className="flex w-full cursor-pointer items-center justify-between text-[11px] font-bold text-[#6D28D9] transition hover:text-[#4C1D95]"
                    >
                      <span>
                        Scorers &amp; Assists{events.length > 0 ? ` (${events.length})` : ''}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-2 space-y-2 pb-1">
                        {events.length > 0 && (
                          <ul className="space-y-1">
                            {events.map((ev) => (
                              <li
                                key={ev.id}
                                className="flex items-center justify-between gap-2 rounded-lg border border-[#DDD6FE] bg-white px-2.5 py-1.5 text-[11px] text-bp-ink"
                              >
                                <div className="flex min-w-0 items-center gap-1.5">
                                  <ClubMonogram code={ev.teamCode} size="xs" />
                                  <span className="truncate font-medium">
                                    {ev.scorer || '—'}
                                    {ev.assist ? ` (A: ${ev.assist})` : ''}
                                    {ev.minute ? ` ${ev.minute}'` : ''}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeEvent(m.id, ev.id)}
                                  aria-label="Remove goal event"
                                  className="cursor-pointer text-bp-subtle hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}

                        <form
                          onSubmit={(e) => handleAddMatchEvent(e, m.id, m.homeCode)}
                          className="space-y-1.5"
                        >
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEventTeamCode(m.homeCode)}
                              className={`cursor-pointer rounded-md border px-2 py-1 text-[10.5px] font-bold transition ${
                                activeTeamCode === m.homeCode
                                  ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                                  : 'border-bp-border bg-white text-bp-muted hover:text-[#4C1D95]'
                              }`}
                            >
                              {m.homeCode}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEventTeamCode(m.awayCode)}
                              className={`cursor-pointer rounded-md border px-2 py-1 text-[10.5px] font-bold transition ${
                                activeTeamCode === m.awayCode
                                  ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                                  : 'border-bp-border bg-white text-bp-muted hover:text-[#4C1D95]'
                              }`}
                            >
                              {m.awayCode}
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              value={eventScorer}
                              onChange={(e) => setEventScorer(e.target.value)}
                              placeholder="Scorer name"
                              className="h-8 rounded-md border border-bp-border bg-white px-2 text-[11px] text-bp-ink outline-none focus:border-bp-violet"
                            />
                            <input
                              type="text"
                              value={eventAssist}
                              onChange={(e) => setEventAssist(e.target.value)}
                              placeholder="Assist (optional)"
                              className="h-8 rounded-md border border-bp-border bg-white px-2 text-[11px] text-bp-ink outline-none focus:border-bp-violet"
                            />
                          </div>

                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={eventMinute}
                              onChange={(e) =>
                                setEventMinute(e.target.value.replace(/[^\d+']/g, '').slice(0, 5))
                              }
                              placeholder="Min"
                              className="h-8 w-16 rounded-md border border-bp-border bg-white px-2 text-center font-mono text-[11px] text-bp-ink outline-none focus:border-bp-violet"
                            />
                            <button
                              type="submit"
                              className="flex-1 cursor-pointer rounded-md bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-3 text-[11px] font-bold text-white transition hover:brightness-110"
                            >
                              + Save Goal / Assist
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
