import { FormEvent, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Home,
  Plane,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  BotolaData,
  ClassementTab,
  FormResult,
  MatchEventsMap,
  MatchGoalEvent,
  ResultsMap,
  RoundMeta,
  SquadsData,
  StandingSortKey,
  Team,
} from '../types/botola';
import {
  computePlayerLeaderboard,
  computeStandings,
  getMatchResultKey,
  shortDate,
} from '../utils/format';
import { BotolaCrest, ClubBadge } from './BrandAssets';

const EVENTS_KEY = 'botola_2027_28_match_events_v1';

interface ClassementSectionProps {
  data: BotolaData;
  squads: SquadsData | null;
  rounds: number[];
  roundMeta: Record<number, RoundMeta>;
  teamByName: Record<string, Team>;
  teamByCode: Record<string, Team>;
  savedResults: ResultsMap;
  onUpdateScore: (key: string, homeGoals: string, awayGoals: string) => void;
  onClearResults: () => void;
}

const COLUMNS: Array<{ key: StandingSortKey; label: string; alignLeft?: boolean; isPts?: boolean }> =
  [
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
  W: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
  D: 'border-[#e8c87a]/50 bg-[#e8c87a]/18 text-[#f5dfa2]',
  L: 'border-rose-400/45 bg-rose-500/20 text-rose-200',
};

function loadSavedEvents(): MatchEventsMap {
  try {
    const raw = window.localStorage.getItem(EVENTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as MatchEventsMap) : {};
  } catch {
    return {};
  }
}

function saveEvents(map: MatchEventsMap): void {
  try {
    window.localStorage.setItem(EVENTS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function ClassementSection({
  data,
  squads,
  rounds,
  roundMeta,
  teamByName,
  teamByCode,
  savedResults,
  onUpdateScore,
  onClearResults,
}: ClassementSectionProps) {
  const [activeTab, setActiveTab] = useState<ClassementTab>('overall');
  const [sortKey, setSortKey] = useState<StandingSortKey>('pts');
  const [sortDir, setSortDir] = useState<1 | -1>(-1);
  const [resultRound, setResultRound] = useState<number>(1);
  const [draftScores, setDraftScores] = useState<Record<string, [string, string]>>({});
  const [matchEvents, setMatchEvents] = useState<MatchEventsMap>(loadSavedEvents);
  const [expandedMatchKey, setExpandedMatchKey] = useState<string | null>(null);

  // Quick add goal/assist form inside sidebar match row
  const [eventTeamCode, setEventTeamCode] = useState<string>('');
  const [eventScorer, setEventScorer] = useState<string>('');
  const [eventAssist, setEventAssist] = useState<string>('');
  const [eventMinute, setEventMinute] = useState<string>('');

  // Quick add goal/assist form inside Top Scorers / Top Assists tab
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickClubCode, setQuickClubCode] = useState<string>(data.teams[0]?.code ?? 'WAC');
  const [quickRound, setQuickRound] = useState<number>(1);
  const [quickScorer, setQuickScorer] = useState<string>('');
  const [quickAssist, setQuickAssist] = useState<string>('');
  const [quickMinute, setQuickMinute] = useState<string>('');
  const [quickClubFilter, setQuickClubFilter] = useState<string>('all');

  const playedCount = useMemo(
    () =>
      Object.values(savedResults).filter(
        (v) => Array.isArray(v) && v.length === 2 && Number.isInteger(v[0]) && Number.isInteger(v[1])
      ).length,
    [savedResults]
  );

  const totalGoalsFromScores = useMemo(
    () =>
      Object.values(savedResults).reduce((sum, v) => {
        if (Array.isArray(v) && v.length === 2 && Number.isInteger(v[0]) && Number.isInteger(v[1])) {
          return sum + Math.max(0, v[0]) + Math.max(0, v[1]);
        }
        return sum;
      }, 0),
    [savedResults]
  );

  const isTableTab =
    activeTab === 'overall' || activeTab === 'home' || activeTab === 'away' || activeTab === 'form';

  const standingsScope = isTableTab ? activeTab : 'overall';

  const sortedStandings = useMemo(() => {
    const rows = computeStandings(data.teams, data.matches, savedResults, standingsScope);
    return rows.sort((a, b) => {
      if (sortKey === 'name') {
        return a.team.name.localeCompare(b.team.name, 'fr') * sortDir;
      }
      if (a[sortKey] !== b[sortKey]) {
        return (a[sortKey] - b[sortKey]) * sortDir;
      }
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return a.team.name.localeCompare(b.team.name, 'fr');
    });
  }, [data.teams, data.matches, savedResults, standingsScope, sortKey, sortDir]);

  const playerLeaderboard = useMemo(() => computePlayerLeaderboard(matchEvents), [matchEvents]);

  const filteredScorers = useMemo(() => {
    return playerLeaderboard
      .filter((p) => p.goals > 0 && (quickClubFilter === 'all' || p.teamCode === quickClubFilter))
      .sort((a, b) => {
        if (b.goals !== a.goals) return b.goals - a.goals;
        if (b.assists !== a.assists) return b.assists - a.assists;
        return a.player.localeCompare(b.player);
      });
  }, [playerLeaderboard, quickClubFilter]);

  const filteredAssists = useMemo(() => {
    return playerLeaderboard
      .filter((p) => p.assists > 0 && (quickClubFilter === 'all' || p.teamCode === quickClubFilter))
      .sort((a, b) => {
        if (b.assists !== a.assists) return b.assists - a.assists;
        if (b.goals !== a.goals) return b.goals - a.goals;
        return a.player.localeCompare(b.player);
      });
  }, [playerLeaderboard, quickClubFilter]);

  const loggedGoalsCount = useMemo(
    () =>
      Object.values(matchEvents).reduce(
        (sum, list) => sum + (Array.isArray(list) ? list.filter((e) => e.scorer.trim()).length : 0),
        0
      ),
    [matchEvents]
  );

  const loggedAssistsCount = useMemo(
    () =>
      Object.values(matchEvents).reduce(
        (sum, list) => sum + (Array.isArray(list) ? list.filter((e) => e.assist?.trim()).length : 0),
        0
      ),
    [matchEvents]
  );

  const roundMatches = useMemo(
    () => data.matches.filter((m) => m.round === resultRound),
    [data.matches, resultRound]
  );

  const getSquadPlayers = (clubCode: string) => {
    return squads?.teams[clubCode]?.players ?? [];
  };

  const handleSort = (key: StandingSortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === -1 ? 1 : -1));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 1 : -1);
    }
  };

  const handleSwitchTab = (tab: ClassementTab) => {
    setActiveTab(tab);
    setSortKey('pts');
    setSortDir(-1);
  };

  const getDraft = (key: string): [string, string] => {
    if (draftScores[key]) return draftScores[key];
    const saved = savedResults[key];
    if (saved) return [String(saved[0]), String(saved[1])];
    return ['', ''];
  };

  const handleInputChange = (key: string, side: 0 | 1, rawValue: string) => {
    const sanitized = rawValue.replace(/[^\d]/g, '').slice(0, 2);
    const current = getDraft(key);
    const next: [string, string] = side === 0 ? [sanitized, current[1]] : [current[0], sanitized];
    setDraftScores((prev) => ({ ...prev, [key]: next }));
    onUpdateScore(key, next[0], next[1]);
  };

  const appendEvent = (matchKey: string, event: Omit<MatchGoalEvent, 'id'>) => {
    setMatchEvents((prev) => {
      const existing = prev[matchKey] ?? [];
      const entry: MatchGoalEvent = {
        ...event,
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      };
      const next: MatchEventsMap = {
        ...prev,
        [matchKey]: [...existing, entry],
      };
      saveEvents(next);
      return next;
    });
  };

  const removeEvent = (matchKey: string, eventId: string) => {
    setMatchEvents((prev) => {
      const existing = prev[matchKey] ?? [];
      const filtered = existing.filter((e) => e.id !== eventId);
      const next = { ...prev };
      if (filtered.length === 0) {
        delete next[matchKey];
      } else {
        next[matchKey] = filtered;
      }
      saveEvents(next);
      return next;
    });
  };

  const handleToggleMatchEvents = (matchKey: string, homeCode: string) => {
    if (expandedMatchKey === matchKey) {
      setExpandedMatchKey(null);
      return;
    }
    setExpandedMatchKey(matchKey);
    setEventTeamCode(homeCode);
    setEventScorer('');
    setEventAssist('');
    setEventMinute('');
  };

  const handleAddMatchEvent = (e: FormEvent, matchKey: string, fallbackTeamCode: string) => {
    e.preventDefault();
    const teamCode = eventTeamCode || fallbackTeamCode;
    const scorer = eventScorer.trim();
    const assist = eventAssist.trim();
    if (!scorer && !assist) return;
    const playerObj = getSquadPlayers(teamCode).find((p) => p.name === scorer);
    appendEvent(matchKey, {
      teamCode,
      scorer,
      scorerRole: playerObj?.role,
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
    const playerObj = getSquadPlayers(quickClubCode).find((p) => p.name === scorer);
    const key = `manual-r${quickRound}-${quickClubCode}`;
    appendEvent(key, {
      teamCode: quickClubCode,
      scorer,
      scorerRole: playerObj?.role,
      assist: assist || undefined,
      minute: quickMinute.trim() || undefined,
    });
    setQuickScorer('');
    setQuickAssist('');
    setQuickMinute('');
  };

  const handleClearAll = () => {
    setDraftScores({});
    setMatchEvents({});
    setExpandedMatchKey(null);
    saveEvents({});
    onClearResults();
  };

  const tableTitleMap: Record<ClassementTab, string> = {
    overall: 'Botola Pro Standings',
    home: 'Home Classement',
    away: 'Away Classement',
    form: 'Form Classement (Last 5 Matches)',
    scorers: 'Top Scorers',
    assists: 'Top Assists',
  };

  const tableBadgeMap: Record<ClassementTab, string> = {
    overall: playedCount === 0 ? 'Pre-season table' : `${playedCount} result${playedCount === 1 ? '' : 's'}`,
    home: 'Home fixtures only',
    away: 'Away fixtures only',
    form: 'Last 5 matches',
    scorers: `${loggedGoalsCount} goal${loggedGoalsCount === 1 ? '' : 's'} logged`,
    assists: `${loggedAssistsCount} assist${loggedAssistsCount === 1 ? '' : 's'} logged`,
  };

  const renderFormPills = (form: FormResult[] = [], maxShow = 5) => {
    const shown = form.slice(-maxShow);
    if (shown.length === 0) {
      return <span className="text-[11px] text-[#7f6fa0]">—</span>;
    }
    return (
      <div className="inline-flex items-center justify-center gap-1">
        {shown.map((res, idx) => (
          <span
            key={`${res}-${idx}`}
            title={res === 'W' ? 'Win' : res === 'D' ? 'Draw' : 'Loss'}
            className={`inline-grid h-[20px] w-[20px] place-items-center rounded-[5px] border font-[var(--font-num)] text-[11px] font-extrabold leading-none ${FORM_STYLE[res]}`}
          >
            {res}
          </span>
        ))}
      </div>
    );
  };

  const renderPlayerLeaderboard = (mode: 'scorers' | 'assists') => {
    const rows = mode === 'scorers' ? filteredScorers : filteredAssists;
    const isScorers = mode === 'scorers';
    const quickPlayers = getSquadPlayers(quickClubCode);

    return (
      <div className="space-y-4">
        {/* Controls strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <select
            value={quickClubFilter}
            onChange={(e) => setQuickClubFilter(e.target.value)}
            aria-label="Filter leaderboard by club"
            className="custom-select h-[38px] cursor-pointer rounded-[10px] border border-[rgba(178,143,255,0.2)] bg-[rgba(14,8,28,0.75)] pl-3 pr-8 text-[12.5px] font-medium text-[#f6f2ff] outline-none transition focus:border-[#a78bfa]"
          >
            <option value="all">All 16 clubs</option>
            {data.teams.map((t) => (
              <option key={t.code} value={t.code}>
                {t.name} ({t.code})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowQuickAdd((prev) => !prev)}
            className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#e8c87a]/55 bg-[rgba(232,200,122,0.12)] px-3.5 text-[12px] font-bold text-[#f5dfa2] transition hover:border-[#f5dfa2] hover:bg-[rgba(232,200,122,0.22)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showQuickAdd ? 'Close Logger' : 'Log Goal / Assist'}</span>
          </button>
        </div>

        {/* Inline quick goal/assist logger backed by real 2027/28 squads */}
        {showQuickAdd && (
          <form
            onSubmit={handleQuickAddEvent}
            className="grid grid-cols-1 gap-2.5 rounded-[12px] border border-[rgba(196,181,253,0.25)] bg-[rgba(15,8,30,0.85)] p-3.5 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.65fr_1.2fr_1.2fr_0.5fr_auto]"
          >
            <select
              value={quickClubCode}
              onChange={(e) => {
                setQuickClubCode(e.target.value);
                setQuickScorer('');
                setQuickAssist('');
              }}
              aria-label="Club"
              className="custom-select h-[38px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2.5 text-[12px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
            >
              {data.teams.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.name}
                </option>
              ))}
            </select>

            <select
              value={String(quickRound)}
              onChange={(e) => setQuickRound(Number(e.target.value))}
              aria-label="Round"
              className="custom-select h-[38px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2.5 text-[12px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
            >
              {rounds.map((r) => (
                <option key={r} value={String(r)}>
                  R{String(r).padStart(2, '0')}
                </option>
              ))}
            </select>

            {quickPlayers.length > 0 ? (
              <select
                value={quickScorer}
                onChange={(e) => setQuickScorer(e.target.value)}
                aria-label="Scorer"
                className="custom-select h-[38px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2.5 text-[12px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
              >
                <option value="">Scorer (optional)</option>
                {quickPlayers.map((p) => (
                  <option key={`${p.no}-${p.name}`} value={p.name}>
                    #{p.no || '–'} {p.name} ({p.pos || p.role})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={quickScorer}
                onChange={(e) => setQuickScorer(e.target.value)}
                placeholder="Scorer name"
                className="h-[38px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2.5 text-[12px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
              />
            )}

            {quickPlayers.length > 0 ? (
              <select
                value={quickAssist}
                onChange={(e) => setQuickAssist(e.target.value)}
                aria-label="Assist"
                className="custom-select h-[38px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2.5 text-[12px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
              >
                <option value="">Assist (optional)</option>
                {quickPlayers.map((p) => (
                  <option key={`a-${p.no}-${p.name}`} value={p.name}>
                    #{p.no || '–'} {p.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={quickAssist}
                onChange={(e) => setQuickAssist(e.target.value)}
                placeholder="Assist name"
                className="h-[38px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2.5 text-[12px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
              />
            )}

            <input
              type="text"
              value={quickMinute}
              onChange={(e) => setQuickMinute(e.target.value.replace(/[^\d+']/g, '').slice(0, 5))}
              placeholder="Min"
              aria-label="Minute"
              className="h-[38px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2.5 text-center text-[12px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
            />

            <button
              type="submit"
              className="h-[38px] cursor-pointer rounded-[9px] bg-gradient-to-r from-[#7c3aed] to-[#a855f7] px-3.5 text-[12px] font-bold text-white transition hover:brightness-110"
            >
              Add
            </button>
          </form>
        )}

        {rows.length === 0 ? (
          <div className="rounded-[12px] border border-dashed border-[rgba(196,181,253,0.26)] bg-[rgba(14,8,28,0.48)] px-5 py-12 text-center">
            <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl border border-[rgba(167,139,250,0.3)] bg-[rgba(124,58,237,0.16)] text-[#c4b5fd]">
              {isScorers ? <Target className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
            </div>
            <h4 className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
              {isScorers ? 'No goal scorers recorded yet' : 'No assists recorded yet'}
            </h4>
            <p className="mx-auto mt-1.5 max-w-[460px] text-[13px] leading-relaxed text-[#a89bc2]">
              No sample or fake stats are pre-filled for the 2027/28 season. Enter match scores on
              the right and open <strong>Scorers &amp; Assists</strong>, or click{' '}
              <strong>Log Goal / Assist</strong> above to assign real players from the 16 club
              squads.
            </p>
          </div>
        ) : (
          <div className="thin-scrollbar overflow-x-auto rounded-[10px] border border-[rgba(178,143,255,0.16)]">
            <table className="w-full min-w-[560px] border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-[rgba(178,143,255,0.16)] bg-[#110822] text-[10px] font-bold uppercase tracking-[0.1em] text-[#b1a3cc]">
                  <th className="w-10 px-2.5 py-2.5 text-center">#</th>
                  <th className="px-2.5 py-2.5 text-left">Player</th>
                  <th className="px-2.5 py-2.5 text-left">Club</th>
                  <th className="px-2.5 py-2.5 text-center">MP</th>
                  <th
                    className={`px-2.5 py-2.5 text-center ${
                      !isScorers ? 'text-[#b1a3cc]' : 'text-[#e8c87a]'
                    }`}
                  >
                    Goals
                  </th>
                  <th
                    className={`px-2.5 py-2.5 text-center ${
                      isScorers ? 'text-[#b1a3cc]' : 'text-[#e8c87a]'
                    }`}
                  >
                    Assists
                  </th>
                  <th className="px-2.5 py-2.5 text-center">G+A</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => {
                  const pos = idx + 1;
                  const team = teamByCode[row.teamCode];
                  const barShadow =
                    pos === 1
                      ? 'shadow-[inset_3px_0_0_#e8c87a]'
                      : pos <= 3
                        ? 'shadow-[inset_3px_0_0_#a78bfa]'
                        : '';
                  return (
                    <tr
                      key={row.key}
                      className="border-b border-[rgba(178,143,255,0.09)] text-[#b1a3cc] tabular-nums last:border-b-0 hover:bg-[rgba(139,92,246,0.1)]"
                    >
                      <td className={`bg-[#1b1032] px-2.5 py-2.5 text-center ${barShadow}`}>
                        <span
                          className={`font-[var(--font-num)] text-[16px] font-bold ${
                            pos === 1 ? 'text-[#e8c87a]' : 'text-[#d8c8ff]'
                          }`}
                        >
                          {pos}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5">
                        <div className="font-semibold text-[#f6f2ff]">{row.player}</div>
                        {row.role && (
                          <span className="text-[10.5px] text-[#9a8bb8]">{row.role}</span>
                        )}
                      </td>
                      <td className="px-2.5 py-2.5">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <ClubBadge code={row.teamCode} team={team} size="xs" />
                          <span className="text-[12px] text-[#d8c8ff]">
                            {team?.name ?? row.teamCode}
                          </span>
                        </div>
                      </td>
                      <td className="px-2.5 py-2.5 text-center">{row.matches}</td>
                      <td className="px-2.5 py-2.5 text-center">
                        <strong
                          className={`font-[var(--font-num)] text-[17px] font-extrabold ${
                            isScorers ? 'text-[#e8c87a]' : 'text-[#d8c8ff]'
                          }`}
                        >
                          {row.goals}
                        </strong>
                      </td>
                      <td className="px-2.5 py-2.5 text-center">
                        <strong
                          className={`font-[var(--font-num)] text-[17px] font-extrabold ${
                            !isScorers ? 'text-[#e8c87a]' : 'text-[#d8c8ff]'
                          }`}
                        >
                          {row.assists}
                        </strong>
                      </td>
                      <td className="px-2.5 py-2.5 text-center font-[var(--font-num)] text-[15px] font-bold text-[#c4b5fd]">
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
    <section
      id="classement"
      className="relative border-t border-[rgba(178,143,255,0.16)] py-8 sm:py-[82px]"
    >
      <div className="mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-7">
          <div className="flex items-center gap-3 sm:gap-4">
            <BotolaCrest className="h-12 w-10 shrink-0 drop-shadow-[0_4px_12px_rgba(139,92,246,0.45)] sm:h-16 sm:w-14" />
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10.5px] font-bold tracking-[0.2em] text-[#a78bfa]">
                <span className="text-[11px] text-[#e8c87a]">✦</span>
                <span>LEAGUE TABLE &amp; STATS · 16 CLUBS</span>
              </div>
              <h2 className="font-[var(--font-display)] text-[clamp(30px,3.6vw,44px)] font-bold leading-[1.12] text-[#f6f2ff]">
                Classement
              </h2>
              <p className="mt-2 max-w-[680px] text-[14.5px] text-[#b1a3cc]">
                Switch between Overall, Top Scorers, Top Assists, Home, Away, and Form tables. All
                standings and player leaders update live from your locally entered results.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="text-left text-[12px] text-[#9a8bb8] sm:text-right">
              <strong className="block font-[var(--font-num)] text-[22px] tracking-[0.04em] text-[#e8c87a]">
                {totalGoalsFromScores}
              </strong>
              Total goals
            </div>
            <div className="text-left text-[12px] text-[#9a8bb8] sm:text-right">
              <strong className="block font-[var(--font-num)] text-[22px] tracking-[0.04em] text-[#d8c8ff]">
                {playedCount} / {data.matches.length}
              </strong>
              Results entered
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Classement views"
          className="thin-scrollbar mb-5 flex items-center gap-2 overflow-x-auto pb-1"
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
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-[12.5px] font-bold transition ${
                  active
                    ? 'border-[#f5dfa2] bg-[linear-gradient(135deg,#f5dfa2,#d4aa52)] text-[#160a28] shadow-[0_6px_18px_rgba(232,200,122,0.24)]'
                    : 'border-[rgba(196,181,253,0.2)] bg-[rgba(28,15,52,0.68)] text-[#cbbde4] hover:border-[rgba(232,200,122,0.48)] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 items-start gap-[18px] lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.8fr)]">
          {/* Left Main Table / Leaderboard Card */}
          <div className="rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] p-4 backdrop-blur-md sm:p-[22px]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
                {tableTitleMap[activeTab]}
              </h3>
              <span className="rounded-full border border-[rgba(178,143,255,0.16)] bg-[rgba(139,92,246,0.12)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.05em] text-[#d8c8ff]">
                {tableBadgeMap[activeTab]}
              </span>
            </div>

            {isTableTab ? (
              <>
                <div className="thin-scrollbar overflow-x-auto rounded-[10px] border border-[rgba(178,143,255,0.16)]">
                  <table className="w-full min-w-[680px] border-collapse text-[12.5px]">
                    <thead>
                      <tr className="border-b border-[rgba(178,143,255,0.16)] bg-[#110822] text-[10px] font-bold uppercase tracking-[0.1em] text-[#b1a3cc]">
                        <th className="sticky left-0 z-10 w-10 bg-[#110822] px-2 py-2.5 text-center">
                          #
                        </th>
                        {COLUMNS.map((col) => {
                          const active = col.key === sortKey;
                          const isClub = col.key === 'name';
                          return (
                            <th
                              key={col.key}
                              onClick={() => handleSort(col.key)}
                              className={`cursor-pointer select-none whitespace-nowrap px-2 py-2.5 transition hover:text-[#f6f2ff] ${
                                col.alignLeft ? 'text-left' : 'text-center'
                              } ${
                                isClub
                                  ? 'sticky left-10 z-10 bg-[#110822] shadow-[2px_0_8px_rgba(0,0,0,0.28)]'
                                  : ''
                              } ${active ? 'text-[#e8c87a]' : ''}`}
                            >
                              {col.label}{' '}
                              <i
                                className={`ml-0.5 not-italic ${
                                  active ? 'opacity-100' : 'opacity-35'
                                }`}
                              >
                                {active ? (sortDir === -1 ? '↓' : '↑') : '↕'}
                              </i>
                            </th>
                          );
                        })}
                        <th className="whitespace-nowrap px-2.5 py-2.5 text-center">Form</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedStandings.map((row, index) => {
                        const pos = index + 1;
                        const zoneShadow =
                          activeTab === 'overall'
                            ? pos <= 2
                              ? 'shadow-[inset_3px_0_0_#e8c87a]'
                              : pos <= 4
                                ? 'shadow-[inset_3px_0_0_#c4b5fd]'
                                : pos === 13 || pos === 14
                                  ? 'shadow-[inset_3px_0_0_#f59e0b]'
                                  : pos >= 15
                                    ? 'shadow-[inset_3px_0_0_#f472b6]'
                                    : ''
                            : pos <= 3
                              ? 'shadow-[inset_3px_0_0_#a78bfa]'
                              : '';
                        const gdText = row.gd > 0 ? `+${row.gd}` : String(row.gd);

                        return (
                          <tr
                            key={row.team.code}
                            className="border-b border-[rgba(178,143,255,0.09)] text-[#b1a3cc] tabular-nums last:border-b-0 hover:bg-[rgba(139,92,246,0.1)]"
                          >
                            <td
                              className={`sticky left-0 z-10 bg-[#1b1032] px-2 py-2.5 text-center ${zoneShadow}`}
                            >
                              <span className="font-[var(--font-num)] text-[16px] font-bold text-[#d8c8ff]">
                                {pos}
                              </span>
                            </td>
                            <td className="sticky left-10 z-10 bg-[#1b1032] px-2 py-2.5 text-left shadow-[2px_0_8px_rgba(0,0,0,0.28)]">
                              <div className="flex items-center gap-2 whitespace-nowrap sm:gap-2.5">
                                <ClubBadge code={row.team.code} team={row.team} size="sm" />
                                <span className="max-w-[120px] truncate text-[12px] font-semibold text-[#f6f2ff] sm:max-w-none sm:text-[12.5px]">
                                  {row.team.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-2 py-2.5 text-center">{row.p}</td>
                            <td className="px-2 py-2.5 text-center">{row.w}</td>
                            <td className="px-2 py-2.5 text-center">{row.d}</td>
                            <td className="px-2 py-2.5 text-center">{row.l}</td>
                            <td className="px-2 py-2.5 text-center">{row.gf}</td>
                            <td className="px-2 py-2.5 text-center">{row.ga}</td>
                            <td
                              className={`px-2 py-2.5 text-center ${
                                row.gd > 0
                                  ? 'text-[#d9f99d]'
                                  : row.gd < 0
                                    ? 'text-[#fda4af]'
                                    : ''
                              }`}
                            >
                              {gdText}
                            </td>
                            <td className="px-2 py-2.5 text-center">
                              <strong className="font-[var(--font-num)] text-[17px] font-extrabold text-[#e8c87a]">
                                {row.pts}
                              </strong>
                            </td>
                            <td className="whitespace-nowrap px-2.5 py-2.5 text-center">
                              {renderFormPills(row.form)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {activeTab === 'overall' ? (
                  <div className="mt-4 flex flex-wrap gap-3.5 text-[11px] text-[#9a8bb8]">
                    <span className="inline-flex items-center gap-1.5">
                      <i className="inline-block h-[13px] w-[3px] rounded-[2px] bg-[#e8c87a]" />
                      Champions League places (1–2, illustrative)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <i className="inline-block h-[13px] w-[3px] rounded-[2px] bg-[#c4b5fd]" />
                      Confederation Cup places (3–4, illustrative)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <i className="inline-block h-[13px] w-[3px] rounded-[2px] bg-[#f472b6]" />
                      Relegation (15–16, illustrative)
                    </span>
                  </div>
                ) : (
                  <p className="mt-4 text-[11.5px] text-[#9a8bb8]">
                    {activeTab === 'home' &&
                      'Counts only matches played at each club’s home ground.'}
                    {activeTab === 'away' &&
                      'Counts only matches played away from each club’s home ground.'}
                    {activeTab === 'form' &&
                      'Ranks clubs strictly by their last 5 entered results (oldest → latest).'}
                  </p>
                )}

                <p className="mt-4 border-t border-[rgba(178,143,255,0.16)] pt-3.5 text-[12px] text-[#9a8bb8]">
                  3 points for a win, 1 for a draw. Continental and relegation zones are
                  illustrative only — no official 2027/28 rules or results are assumed.
                </p>
              </>
            ) : (
              renderPlayerLeaderboard(activeTab)
            )}
          </div>

          {/* Right Sidebar: Score Entry Panel + Per-Match Scorers & Assists */}
          <div className="no-print rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] p-4 backdrop-blur-md sm:p-[22px]">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
                Enter Match Results
              </h3>
              <span className="font-[var(--font-num)] text-[15px] tracking-[0.06em] text-[#b1a3cc]">
                {playedCount} / {data.matches.length}
              </span>
            </div>

            <div className="mb-4">
              <label
                htmlFor="resultsRoundSelect"
                className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#b1a3cc]"
              >
                Round
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setResultRound((r) => Math.max(1, r - 1))}
                  aria-label="Previous result round"
                  className="grid h-[42px] w-[42px] shrink-0 cursor-pointer place-items-center rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(139,92,246,0.14)] text-[#d8c8ff] transition hover:border-[#a78bfa] hover:bg-[rgba(139,92,246,0.3)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <select
                  id="resultsRoundSelect"
                  value={String(resultRound)}
                  onChange={(e) => setResultRound(Number(e.target.value))}
                  className="custom-select h-[42px] w-full cursor-pointer rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.72)] pl-3 pr-8 text-[13px] font-medium text-[#f6f2ff] outline-none transition focus:border-[#a78bfa]"
                >
                  {rounds.map((r) => (
                    <option key={r} value={String(r)}>
                      Round {String(r).padStart(2, '0')} · {shortDate(roundMeta[r].first)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setResultRound((r) => Math.min(30, r + 1))}
                  aria-label="Next result round"
                  className="grid h-[42px] w-[42px] shrink-0 cursor-pointer place-items-center rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(139,92,246,0.14)] text-[#d8c8ff] transition hover:border-[#a78bfa] hover:bg-[rgba(139,92,246,0.3)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid gap-2">
              {roundMatches.map((m) => {
                const key = getMatchResultKey(m);
                const saved = savedResults[key];
                const isEntered = Boolean(saved);
                const [homeVal, awayVal] = getDraft(key);
                const events = matchEvents[key] ?? [];
                const isExpanded = expandedMatchKey === key;
                const activeTeamCode = eventTeamCode || m.homeCode;
                const squadList = getSquadPlayers(activeTeamCode);

                return (
                  <div
                    key={key}
                    className={`rounded-[10px] border transition ${
                      isEntered
                        ? 'border-[rgba(167,139,250,0.48)] bg-[rgba(91,33,182,0.18)]'
                        : 'border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.5)]'
                    }`}
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-2.5 py-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <ClubBadge code={m.homeCode} team={teamByName[m.home]} size="xs" />
                        <span
                          title={m.home}
                          className="truncate text-[11.5px] font-semibold text-[#f6f2ff]"
                        >
                          {m.home}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={99}
                          inputMode="numeric"
                          placeholder="–"
                          value={homeVal}
                          aria-label={`${m.home} goals`}
                          onChange={(e) => handleInputChange(key, 0, e.target.value)}
                          className="no-spin h-[40px] w-[40px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.85)] text-center font-[var(--font-num)] text-[18px] font-bold text-[#e8c87a] outline-none transition focus:border-[#a78bfa] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.2)] sm:h-[34px] sm:w-[34px] sm:text-[16px]"
                        />
                        <em className="not-italic text-[11px] text-[#9a8bb8]">:</em>
                        <input
                          type="number"
                          min={0}
                          max={99}
                          inputMode="numeric"
                          placeholder="–"
                          value={awayVal}
                          aria-label={`${m.away} goals`}
                          onChange={(e) => handleInputChange(key, 1, e.target.value)}
                          className="no-spin h-[40px] w-[40px] rounded-[9px] border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.85)] text-center font-[var(--font-num)] text-[18px] font-bold text-[#e8c87a] outline-none transition focus:border-[#a78bfa] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.2)] sm:h-[34px] sm:w-[34px] sm:text-[16px]"
                        />
                      </div>

                      <div className="flex min-w-0 flex-row-reverse items-center gap-1.5 text-right">
                        <ClubBadge code={m.awayCode} team={teamByName[m.away]} size="xs" />
                        <span
                          title={m.away}
                          className="truncate text-[11.5px] font-semibold text-[#f6f2ff]"
                        >
                          {m.away}
                        </span>
                      </div>
                    </div>

                    {(isEntered || events.length > 0) && (
                      <div className="border-t border-[rgba(178,143,255,0.12)] px-2.5 py-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleMatchEvents(key, m.homeCode)}
                          className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold text-[#c4b5fd] transition hover:text-[#f5dfa2]"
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
                                    className="flex items-center justify-between gap-2 rounded-lg bg-[rgba(10,5,22,0.72)] px-2 py-1 text-[11px] text-[#e2d6f5]"
                                  >
                                    <div className="flex min-w-0 items-center gap-1.5">
                                      <ClubBadge
                                        code={ev.teamCode}
                                        team={teamByCode[ev.teamCode]}
                                        size="xs"
                                      />
                                      <span className="truncate">
                                        {ev.scorer || '—'}
                                        {ev.assist ? ` (A: ${ev.assist})` : ''}
                                        {ev.minute ? ` ${ev.minute}'` : ''}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeEvent(key, ev.id)}
                                      aria-label="Remove goal event"
                                      className="cursor-pointer text-[#9a8bb8] hover:text-rose-300"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}

                            <form
                              onSubmit={(e) => handleAddMatchEvent(e, key, m.homeCode)}
                              className="space-y-1.5"
                            >
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEventTeamCode(m.homeCode);
                                    setEventScorer('');
                                    setEventAssist('');
                                  }}
                                  className={`cursor-pointer truncate rounded-md border px-2 py-1 text-[10.5px] font-bold transition ${
                                    activeTeamCode === m.homeCode
                                      ? 'border-[#a78bfa] bg-[rgba(139,92,246,0.3)] text-white'
                                      : 'border-white/10 text-[#9a8bb8] hover:text-white'
                                  }`}
                                >
                                  {m.homeCode}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEventTeamCode(m.awayCode);
                                    setEventScorer('');
                                    setEventAssist('');
                                  }}
                                  className={`cursor-pointer truncate rounded-md border px-2 py-1 text-[10.5px] font-bold transition ${
                                    activeTeamCode === m.awayCode
                                      ? 'border-[#a78bfa] bg-[rgba(139,92,246,0.3)] text-white'
                                      : 'border-white/10 text-[#9a8bb8] hover:text-white'
                                  }`}
                                >
                                  {m.awayCode}
                                </button>
                              </div>

                              {squadList.length > 0 ? (
                                <>
                                  <select
                                    value={eventScorer}
                                    onChange={(e) => setEventScorer(e.target.value)}
                                    aria-label="Goal scorer"
                                    className="custom-select h-[32px] w-full rounded-md border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2 text-[11px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
                                  >
                                    <option value="">Select scorer…</option>
                                    {squadList.map((p) => (
                                      <option key={`${p.no}-${p.name}`} value={p.name}>
                                        #{p.no || '–'} {p.name}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    value={eventAssist}
                                    onChange={(e) => setEventAssist(e.target.value)}
                                    aria-label="Assist provider"
                                    className="custom-select h-[32px] w-full rounded-md border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2 text-[11px] text-[#f6f2ff] outline-none focus:border-[#a78bfa]"
                                  >
                                    <option value="">Assist (optional)…</option>
                                    {squadList.map((p) => (
                                      <option key={`as-${p.no}-${p.name}`} value={p.name}>
                                        #{p.no || '–'} {p.name}
                                      </option>
                                    ))}
                                  </select>
                                </>
                              ) : (
                                <div className="grid grid-cols-2 gap-1.5">
                                  <input
                                    type="text"
                                    value={eventScorer}
                                    onChange={(e) => setEventScorer(e.target.value)}
                                    placeholder="Scorer"
                                    className="h-[32px] rounded-md border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2 text-[11px] text-[#f6f2ff] outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={eventAssist}
                                    onChange={(e) => setEventAssist(e.target.value)}
                                    placeholder="Assist"
                                    className="h-[32px] rounded-md border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2 text-[11px] text-[#f6f2ff] outline-none"
                                  />
                                </div>
                              )}

                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={eventMinute}
                                  onChange={(e) =>
                                    setEventMinute(e.target.value.replace(/[^\d+']/g, '').slice(0, 5))
                                  }
                                  placeholder="Min"
                                  aria-label="Goal minute"
                                  className="h-[30px] w-16 rounded-md border border-[rgba(178,143,255,0.2)] bg-[rgba(10,5,22,0.9)] px-2 text-center text-[11px] text-[#f6f2ff] outline-none"
                                />
                                <button
                                  type="submit"
                                  className="flex-1 cursor-pointer rounded-md bg-gradient-to-r from-[#7c3aed] to-[#a855f7] px-2.5 text-[11px] font-bold text-white transition hover:brightness-110"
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

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[rgba(178,143,255,0.16)] pt-3.5">
              <button
                type="button"
                onClick={handleClearAll}
                className="cursor-pointer text-[12px] font-semibold text-[#a78bfa] underline underline-offset-[3px] transition hover:text-[#e8c87a]"
              >
                Clear all results
              </button>
              <span className="h-[5px] max-w-[120px] flex-1 overflow-hidden rounded-full bg-[rgba(139,92,246,0.15)]">
                <i
                  className="block h-full rounded-full bg-gradient-to-r from-[#a78bfa] to-[#e8c87a] transition-all duration-300"
                  style={{ width: `${(playedCount / data.matches.length) * 100}%` }}
                />
              </span>
            </div>

            <p className="mt-4 border-t border-[rgba(178,143,255,0.16)] pt-3.5 text-[12px] text-[#9a8bb8]">
              Scores, scorers, and assists are saved locally in your browser only. Enter both sides
              of a fixture to include it in Overall, Home, Away, and Form standings.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
