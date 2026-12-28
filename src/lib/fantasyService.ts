import {
  FantasyLeagueDoc,
  FantasySettings,
  FantasyTeamDoc,
  LeagueMemberDoc,
  MatchStatusOverride,
  PlayerOverride,
  PlayerStats,
  ScoringRules,
} from '../types/fantasy';
import { DEFAULT_FANTASY_SETTINGS, DEFAULT_SCORING_RULES } from '../data/fantasyConfig';

export interface LocalManager {
  uid: string;
  displayName: string;
}

const KEYS = {
  manager: 'botola_fantasy_manager_v1',
  config: 'botola_fantasy_config_v1',
  overrides: 'botola_fantasy_overrides_v1',
  teams: 'botola_fantasy_teams_v1',
  leagues: 'botola_fantasy_leagues_v1',
  members: 'botola_fantasy_league_members_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getLocalManager(): LocalManager {
  const stored = readJson<LocalManager | null>(KEYS.manager, null);
  if (stored && stored.uid) return stored;
  const created: LocalManager = {
    uid: 'local_manager',
    displayName: 'Local Manager',
  };
  writeJson(KEYS.manager, created);
  return created;
}

export function saveLocalManagerName(name: string): LocalManager {
  const current = getLocalManager();
  const updated: LocalManager = {
    ...current,
    displayName: name.trim().slice(0, 60) || 'Local Manager',
  };
  writeJson(KEYS.manager, updated);
  return updated;
}

export async function loadFantasyConfig(): Promise<{
  scoring: ScoringRules;
  settings: FantasySettings;
}> {
  const stored = readJson<{
    scoring?: Partial<ScoringRules>;
    settings?: Partial<FantasySettings>;
  }>(KEYS.config, {});
  return {
    scoring: { ...DEFAULT_SCORING_RULES, ...(stored.scoring ?? {}) },
    settings: { ...DEFAULT_FANTASY_SETTINGS, ...(stored.settings ?? {}) },
  };
}

export async function saveScoringRules(scoring: ScoringRules, _adminUid: string): Promise<void> {
  const current = await loadFantasyConfig();
  writeJson(KEYS.config, { ...current, scoring });
}

export async function saveFantasySettings(settings: FantasySettings, _adminUid: string): Promise<void> {
  const current = await loadFantasyConfig();
  writeJson(KEYS.config, { ...current, settings });
}

interface StoredOverrides {
  overrides: Record<string, PlayerOverride>;
  stats: Record<string, PlayerStats>;
  matchStatuses: Record<string, MatchStatusOverride>;
}

export async function loadOverridesAndStats(): Promise<StoredOverrides> {
  return readJson<StoredOverrides>(KEYS.overrides, {
    overrides: {},
    stats: {},
    matchStatuses: {},
  });
}

export async function savePlayerOverride(ov: PlayerOverride): Promise<void> {
  const current = await loadOverridesAndStats();
  const safeId = ov.playerId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
  current.overrides[safeId] = {
    playerId: safeId,
    name: ov.name.slice(0, 80),
    clubCode: ov.clubCode.slice(0, 12),
    position: ov.position,
    shirtNo: (ov.shirtNo || '—').slice(0, 8),
    price: Number(ov.price),
    verified: Boolean(ov.verified),
  };
  writeJson(KEYS.overrides, current);
}

export async function savePlayerStat(stat: PlayerStats): Promise<void> {
  const current = await loadOverridesAndStats();
  const safeId = stat.playerId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
  current.stats[safeId] = {
    ...stat,
    playerId: safeId,
    updatedAt: new Date().toISOString(),
  };
  writeJson(KEYS.overrides, current);
}

export async function bulkImportPlayersAndStats(
  items: Array<{ override: PlayerOverride; stats: PlayerStats }>,
): Promise<number> {
  const current = await loadOverridesAndStats();
  const now = new Date().toISOString();
  for (const { override, stats } of items) {
    const safeId = override.playerId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
    current.overrides[safeId] = { ...override, playerId: safeId };
    current.stats[safeId] = { ...stats, playerId: safeId, updatedAt: now };
  }
  writeJson(KEYS.overrides, current);
  return items.length;
}

export async function saveMatchStatusOverride(ms: MatchStatusOverride): Promise<void> {
  const current = await loadOverridesAndStats();
  const safeId = ms.matchKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
  current.matchStatuses[safeId] = {
    matchKey: safeId,
    round: ms.round,
    status: ms.status,
    homeGoals: ms.homeGoals ?? 0,
    awayGoals: ms.awayGoals ?? 0,
  };
  writeJson(KEYS.overrides, current);
}

function readTeamsMap(): Record<string, FantasyTeamDoc> {
  return readJson<Record<string, FantasyTeamDoc>>(KEYS.teams, {});
}

export async function loadMyFantasyTeam(uid: string): Promise<FantasyTeamDoc | null> {
  const map = readTeamsMap();
  return map[uid] ?? null;
}

export async function saveFantasyTeam(
  manager: LocalManager,
  team: Omit<FantasyTeamDoc, 'ownerId' | 'createdAt' | 'updatedAt' | 'suspended'>,
  _isNew: boolean,
): Promise<void> {
  const map = readTeamsMap();
  const existing = map[manager.uid];
  const now = new Date().toISOString();
  map[manager.uid] = {
    ...team,
    ownerId: manager.uid,
    managerName: (team.managerName || manager.displayName || 'Local Manager').slice(0, 80),
    teamName: (team.teamName || 'My Botola XI').slice(0, 60),
    budgetRemaining: Number(team.budgetRemaining.toFixed(1)),
    teamValue: Number(team.teamValue.toFixed(1)),
    suspended: existing?.suspended ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  writeJson(KEYS.teams, map);
}

export async function loadLeaderboardTeams(includeSuspended = false): Promise<FantasyTeamDoc[]> {
  const list = Object.values(readTeamsMap());
  return list
    .filter((t) => includeSuspended || !t.suspended)
    .sort((a, b) => b.totalPoints - a.totalPoints);
}

export async function adminSetTeamSuspended(uid: string, suspended: boolean): Promise<void> {
  const map = readTeamsMap();
  if (!map[uid]) return;
  map[uid] = { ...map[uid], suspended, updatedAt: new Date().toISOString() };
  writeJson(KEYS.teams, map);
}

export async function adminUpdateTeamPoints(
  uid: string,
  totalPoints: number,
  lastGwPoints: number,
): Promise<void> {
  const map = readTeamsMap();
  if (!map[uid]) return;
  map[uid] = {
    ...map[uid],
    totalPoints,
    lastGwPoints,
    updatedAt: new Date().toISOString(),
  };
  writeJson(KEYS.teams, map);
}

export async function adminDeleteTeam(uid: string): Promise<void> {
  const map = readTeamsMap();
  delete map[uid];
  writeJson(KEYS.teams, map);
}

export async function adminResetTeamChips(uid: string): Promise<void> {
  const map = readTeamsMap();
  if (!map[uid]) return;
  map[uid] = {
    ...map[uid],
    activeChip: '',
    chipsUsed: [],
    freeHitBackup: undefined,
    updatedAt: new Date().toISOString(),
  };
  writeJson(KEYS.teams, map);
}

export async function adminRecalculateAllTeams(
  computeTotals: (team: FantasyTeamDoc) => { totalPoints: number; lastGwPoints: number },
): Promise<number> {
  const map = readTeamsMap();
  const now = new Date().toISOString();
  let count = 0;
  for (const uid of Object.keys(map)) {
    const t = map[uid];
    const next = computeTotals(t);
    map[uid] = {
      ...t,
      totalPoints: next.totalPoints,
      lastGwPoints: next.lastGwPoints,
      updatedAt: now,
    };
    count++;
  }
  writeJson(KEYS.teams, map);
  return count;
}

function readMembersMap(): Record<string, LeagueMemberDoc[]> {
  return readJson<Record<string, LeagueMemberDoc[]>>(KEYS.members, {});
}

export async function loadLeagues(): Promise<FantasyLeagueDoc[]> {
  return readJson<FantasyLeagueDoc[]>(KEYS.leagues, []);
}

export async function createFantasyLeague(
  manager: LocalManager,
  name: string,
  code: string,
  type: 'public' | 'private',
  myTeam: Pick<FantasyTeamDoc, 'teamName' | 'favoriteClubCode' | 'totalPoints' | 'lastGwPoints'>,
): Promise<FantasyLeagueDoc> {
  const id = `lg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();
  const league: FantasyLeagueDoc = {
    id,
    name: name.trim().slice(0, 60),
    code: code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12),
    type,
    ownerId: manager.uid,
    ownerName: (manager.displayName || 'Local Manager').slice(0, 80),
    memberCount: 1,
    createdAt: now,
    updatedAt: now,
  };
  const leagues = await loadLeagues();
  writeJson(KEYS.leagues, [league, ...leagues]);

  const membersMap = readMembersMap();
  membersMap[id] = [
    {
      memberId: manager.uid,
      managerName: manager.displayName || 'Local Manager',
      teamName: myTeam.teamName.slice(0, 60),
      favoriteClubCode: myTeam.favoriteClubCode.slice(0, 12),
      totalPoints: myTeam.totalPoints,
      lastGwPoints: myTeam.lastGwPoints,
      joinedAt: now,
    },
  ];
  writeJson(KEYS.members, membersMap);
  return league;
}

export async function joinLeagueByCode(
  manager: LocalManager,
  code: string,
  myTeam: Pick<FantasyTeamDoc, 'teamName' | 'favoriteClubCode' | 'totalPoints' | 'lastGwPoints'>,
): Promise<FantasyLeagueDoc | null> {
  const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!cleanCode) return null;
  const leagues = await loadLeagues();
  const idx = leagues.findIndex((l) => l.code === cleanCode);
  if (idx < 0) return null;

  const lg = leagues[idx];
  const membersMap = readMembersMap();
  const list = membersMap[lg.id] ?? [];
  const exists = list.some((m) => m.memberId === manager.uid);
  if (!exists) {
    list.push({
      memberId: manager.uid,
      managerName: manager.displayName || 'Local Manager',
      teamName: myTeam.teamName.slice(0, 60),
      favoriteClubCode: myTeam.favoriteClubCode.slice(0, 12),
      totalPoints: myTeam.totalPoints,
      lastGwPoints: myTeam.lastGwPoints,
      joinedAt: new Date().toISOString(),
    });
    membersMap[lg.id] = list;
    writeJson(KEYS.members, membersMap);
    leagues[idx] = { ...lg, memberCount: list.length, updatedAt: new Date().toISOString() };
    writeJson(KEYS.leagues, leagues);
  }
  return leagues[idx];
}

export async function loadLeagueMembers(leagueId: string): Promise<LeagueMemberDoc[]> {
  const membersMap = readMembersMap();
  return [...(membersMap[leagueId] ?? [])].sort((a, b) => b.totalPoints - a.totalPoints);
}
