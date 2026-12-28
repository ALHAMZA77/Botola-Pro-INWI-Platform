import {
  FormResult,
  Match,
  MatchEventsMap,
  RoundMeta,
  ResultsMap,
  StandingRow,
  Team,
  XiPlayer,
} from '../types/botola';

export function parseIsoDate(iso: string): Date {
  return new Date(`${iso}T12:00:00`);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-GB', opts).format(parseIsoDate(iso));
}

export function shortDate(iso: string): string {
  return formatDate(iso, { day: 'numeric', month: 'short' });
}

export function longDate(iso: string): string {
  return formatDate(iso, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function monthYear(iso: string): string {
  return formatDate(iso, { month: 'short', year: 'numeric' });
}

export function formatRoundLabel(round: number): string {
  return `R${String(round).padStart(2, '0')}`;
}

export function dateRange(start: string, end: string): string {
  if (start === end) {
    return formatDate(start, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const da = parseIsoDate(start);
  const db = parseIsoDate(end);
  if (da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear()) {
    return `${da.getDate()}–${db.getDate()} ${formatDate(end, { month: 'long', year: 'numeric' })}`;
  }
  return `${formatDate(start, { day: 'numeric', month: 'short', year: 'numeric' })} – ${formatDate(end, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

export function getMatchResultKey(match: Match): string {
  return `${match.round}-${match.home}|${match.away}`;
}

export function isCafPlanningNote(note: string | null): boolean {
  return Boolean(note && note.startsWith('Botola placed'));
}

export function isSimultaneousNote(note: string | null): boolean {
  return Boolean(note && note.startsWith('All 8 matches'));
}

export function computeRoundMeta(matches: Match[]): Record<number, RoundMeta> {
  const meta: Record<number, RoundMeta> = {};
  const byRound = new Map<number, Match[]>();

  for (const m of matches) {
    const list = byRound.get(m.round) ?? [];
    list.push(m);
    byRound.set(m.round, list);
  }

  for (const [round, list] of byRound) {
    const dates = [...new Set(list.map((m) => m.date))];
    meta[round] = {
      round,
      first: list[0].date,
      last: list[list.length - 1].date,
      dates,
      caf: list.some((m) => isCafPlanningNote(m.cafNote)),
      simultaneous: list.every((m) => m.kickoff === '18:00' && m.date === list[0].date),
    };
  }

  return meta;
}

export type StandingScope = 'overall' | 'home' | 'away' | 'form';

interface TeamMatchLog {
  round: number;
  date: string;
  kickoff: string;
  gf: number;
  ga: number;
  result: FormResult;
}

export function computeStandings(
  teams: Team[],
  matches: Match[],
  savedResults: ResultsMap,
  scope: StandingScope = 'overall'
): StandingRow[] {
  const map = new Map<string, StandingRow>();
  const logs = new Map<string, TeamMatchLog[]>();

  for (const team of teams) {
    map.set(team.name, {
      team,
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
    logs.set(team.name, []);
  }

  const orderedMatches = [...matches].sort((a, b) => {
    if (a.round !== b.round) return a.round - b.round;
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.kickoff.localeCompare(b.kickoff);
  });

  for (const m of orderedMatches) {
    const score = savedResults[getMatchResultKey(m)];
    if (!score || score.length !== 2) continue;
    const [hg, ag] = score;
    if (!Number.isInteger(hg) || !Number.isInteger(ag) || hg < 0 || ag < 0) continue;

    const homeRow = map.get(m.home);
    const awayRow = map.get(m.away);
    if (!homeRow || !awayRow) continue;

    const homeRes: FormResult = hg > ag ? 'W' : hg < ag ? 'L' : 'D';
    const awayRes: FormResult = ag > hg ? 'W' : ag < hg ? 'L' : 'D';

    logs.get(m.home)?.push({
      round: m.round,
      date: m.date,
      kickoff: m.kickoff,
      gf: hg,
      ga: ag,
      result: homeRes,
    });
    logs.get(m.away)?.push({
      round: m.round,
      date: m.date,
      kickoff: m.kickoff,
      gf: ag,
      ga: hg,
      result: awayRes,
    });

    if (scope === 'form') continue;

    if (scope === 'overall' || scope === 'home') {
      homeRow.p += 1;
      homeRow.gf += hg;
      homeRow.ga += ag;
      if (homeRes === 'W') {
        homeRow.w += 1;
        homeRow.pts += 3;
      } else if (homeRes === 'D') {
        homeRow.d += 1;
        homeRow.pts += 1;
      } else {
        homeRow.l += 1;
      }
      homeRow.form?.push(homeRes);
    }

    if (scope === 'overall' || scope === 'away') {
      awayRow.p += 1;
      awayRow.gf += ag;
      awayRow.ga += hg;
      if (awayRes === 'W') {
        awayRow.w += 1;
        awayRow.pts += 3;
      } else if (awayRes === 'D') {
        awayRow.d += 1;
        awayRow.pts += 1;
      } else {
        awayRow.l += 1;
      }
      awayRow.form?.push(awayRes);
    }
  }

  const rows = [...map.values()];
  for (const r of rows) {
    const teamLogs = logs.get(r.team.name) ?? [];
    if (scope === 'form') {
      const lastFive = teamLogs.slice(-5);
      r.p = lastFive.length;
      for (const entry of lastFive) {
        r.gf += entry.gf;
        r.ga += entry.ga;
        if (entry.result === 'W') {
          r.w += 1;
          r.pts += 3;
        } else if (entry.result === 'D') {
          r.d += 1;
          r.pts += 1;
        } else {
          r.l += 1;
        }
      }
      r.form = lastFive.map((entry) => entry.result);
    } else if (r.form && r.form.length > 5) {
      r.form = r.form.slice(-5);
    }
    r.gd = r.gf - r.ga;
  }
  return rows;
}

export interface PlayerStatRow {
  key: string;
  player: string;
  teamCode: string;
  role?: string;
  goals: number;
  assists: number;
  matches: number;
}

export function computePlayerLeaderboard(
  eventsMap: MatchEventsMap
): PlayerStatRow[] {
  const stats = new Map<string, PlayerStatRow & { matchSet: Set<string> }>();

  const ensure = (teamCode: string, rawName: string, role?: string) => {
    const player = rawName.trim();
    const key = `${teamCode}|${player.toLowerCase()}`;
    let entry = stats.get(key);
    if (!entry) {
      entry = {
        key,
        player,
        teamCode,
        role,
        goals: 0,
        assists: 0,
        matches: 0,
        matchSet: new Set<string>(),
      };
      stats.set(key, entry);
    } else if (!entry.role && role) {
      entry.role = role;
    }
    return entry;
  };

  for (const [matchKey, events] of Object.entries(eventsMap)) {
    if (!Array.isArray(events)) continue;
    for (const ev of events) {
      if (ev.scorer?.trim()) {
        const s = ensure(ev.teamCode, ev.scorer, ev.scorerRole);
        s.goals += 1;
        s.matchSet.add(matchKey);
      }
      if (ev.assist?.trim()) {
        const a = ensure(ev.teamCode, ev.assist);
        a.assists += 1;
        a.matchSet.add(matchKey);
      }
    }
  }

  return [...stats.values()].map(({ matchSet, ...rest }) => ({
    ...rest,
    matches: matchSet.size,
  }));
}

export function shortPlayerName(name: string): string {
  const parts = String(name || '').trim().split(/\s+/);
  return parts.length > 1 ? parts[parts.length - 1] : String(name || '');
}

/**
 * Ensures projected XI markers never overlap on the tactical pitch diagram
 * (e.g., IRT's squad workbook has two off-role players reusing FWD coordinates).
 */
export function resolvePitchCoordinates(xi: XiPlayer[]): Array<XiPlayer & { px: number; py: number }> {
  const occupied = new Map<string, number>();
  return xi.map((player) => {
    const key = `${player.x}:${player.y}`;
    const count = occupied.get(key) ?? 0;
    occupied.set(key, count + 1);

    if (count === 0) {
      return { ...player, px: player.x, py: player.y };
    }

    // Place overlapping off-role/spare players neatly in midfield space
    const fallbackSpots = [
      { px: 46, py: 72 },
      { px: 52, py: 88 },
      { px: 62, py: 50 },
      { px: 34, py: 50 },
    ];
    const spot = fallbackSpots[(count - 1) % fallbackSpots.length];
    return { ...player, px: spot.px, py: spot.py };
  });
}

export function parseSourceUrl(details: string): { label: string; url: string } {
  const idx = details.indexOf('https://');
  if (idx === -1) return { label: details, url: details };
  const label = details.slice(0, idx).replace(/:\s*$/, '').trim();
  const url = details.slice(idx).trim();
  return { label: label || url, url };
}

export function isBigRound(round: number): boolean {
  return round === 10 || round === 25;
}

export interface BigRoundInfo {
  round: number;
  leg: 'FIRST LEG' | 'RETURN LEG';
  shortTag: string;
  subtitle: string;
  pairRound: number;
}

export function getBigRoundInfo(round: number): BigRoundInfo | null {
  if (round === 10) {
    return {
      round: 10,
      leg: 'FIRST LEG',
      shortTag: 'R10 · BIG',
      subtitle: 'All headline Moroccan derbies staged across one marquee weekend',
      pairRound: 25,
    };
  }
  if (round === 25) {
    return {
      round: 25,
      leg: 'RETURN LEG',
      shortTag: 'R25 · BIG',
      subtitle: 'Return fixtures to Round 10 — the second marquee derby weekend',
      pairRound: 10,
    };
  }
  return null;
}

export interface DerbyInfo {
  label: string;
  tier: 'marquee' | 'major' | 'regional';
  region: string;
}

const DERBY_PAIRS: Array<{ a: string; b: string; info: DerbyInfo }> = [
  {
    a: 'RCA',
    b: 'WAC',
    info: { label: 'Casablanca Derby', tier: 'marquee', region: 'Casablanca' },
  },
  {
    a: 'AS FAR',
    b: 'FUS',
    info: { label: 'Rabat Derby', tier: 'major', region: 'Rabat' },
  },
  {
    a: 'IRT',
    b: 'MAT',
    info: { label: 'Derby du Nord', tier: 'major', region: 'Tangier–Tétouan' },
  },
  {
    a: 'MAS',
    b: 'CODM',
    info: { label: 'Fès–Meknès Derby', tier: 'major', region: 'Saïss' },
  },
  {
    a: 'DHJ',
    b: 'RCAZ',
    info: { label: 'Doukkala Derby', tier: 'regional', region: 'Doukkala' },
  },
  {
    a: 'KACM',
    b: 'HUSA',
    info: { label: 'Marrakech–Souss Clash', tier: 'regional', region: 'South' },
  },
];

export function getDerbyInfo(homeCode: string, awayCode: string): DerbyInfo | null {
  for (const entry of DERBY_PAIRS) {
    if (
      (entry.a === homeCode && entry.b === awayCode) ||
      (entry.a === awayCode && entry.b === homeCode)
    ) {
      return entry.info;
    }
  }
  return null;
}

