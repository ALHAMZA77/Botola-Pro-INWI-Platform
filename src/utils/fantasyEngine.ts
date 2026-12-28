import {
  AutoSubEvent,
  FantasyChipId,
  FantasyFormation,
  FantasyPlayer,
  FantasyPosition,
  FantasySettings,
  PlayerOverride,
  PlayerStats,
  ScoringRules,
  SquadValidationResult,
  TeamScoreBreakdown,
} from '../types/fantasy';
import {
  CLUB_PRICE_TIER,
  DEFAULT_FANTASY_SETTINGS,
  DEFAULT_SCORING_RULES,
  FORMATIONS,
  SQUAD_QUOTAS,
} from '../data/fantasyConfig';
import { SquadsData, Team } from '../types/botola';

export function mapSquadRoleToPosition(role: string): FantasyPosition {
  const r = role.toLowerCase();
  if (r.includes('goal')) return 'GK';
  if (r.includes('def')) return 'DEF';
  if (r.includes('mid')) return 'MID';
  return 'FWD';
}

export function slugifyPlayerId(clubCode: string, shirtNo: string, name: string): string {
  const clean = `${clubCode}-${shirtNo}-${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean.slice(0, 96);
}

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function computeDemoPrice(position: FantasyPosition, clubCode: string, seedStr: string): number {
  const baseByPos: Record<FantasyPosition, number> = {
    GK: 4.5,
    DEF: 4.5,
    MID: 5.5,
    FWD: 6.0,
  };
  const tier = CLUB_PRICE_TIER[clubCode] ?? 0.4;
  const h = deterministicHash(seedStr);
  const spread = (h % 9) * 0.5; // 0.0 to 4.0 step 0.5
  const raw = baseByPos[position] + tier + (position === 'GK' ? spread * 0.4 : spread * 0.65);
  return Math.round(Math.min(10.5, Math.max(4.0, raw)) * 2) / 2;
}

export function computeDemoStats(
  playerId: string,
  position: FantasyPosition,
  clubCode: string,
): PlayerStats {
  const h = deterministicHash(playerId);
  const tier = CLUB_PRICE_TIER[clubCode] ?? 0.4;
  const strongBoost = tier >= 1.0 ? 2 : 0;
  const appearances = Math.max(0, Math.min(12, (h % 11) + (h % 3 === 0 ? 0 : 2)));
  const minutes = appearances * (55 + (h % 35));
  const goals =
    appearances === 0
      ? 0
      : position === 'FWD'
        ? Math.max(0, (h % 6) + strongBoost - 1)
        : position === 'MID'
          ? Math.max(0, (h % 5) + (strongBoost > 0 ? 1 : 0) - 1)
          : position === 'DEF'
            ? h % 3 === 0
              ? 1
              : 0
            : 0;
  const assists =
    appearances === 0
      ? 0
      : position === 'MID' || position === 'FWD'
        ? h % 4
        : position === 'DEF'
          ? h % 2
          : 0;
  const cleanSheets =
    appearances === 0
      ? 0
      : position === 'GK' || position === 'DEF'
        ? Math.min(appearances, (h % 5) + (tier >= 1.0 ? 1 : 0))
        : position === 'MID'
          ? Math.min(appearances, h % 4)
          : 0;
  const saves = position === 'GK' && appearances > 0 ? appearances * 2 + (h % 10) : 0;
  const penSaves = position === 'GK' && h % 7 === 0 && appearances > 0 ? 1 : 0;
  const yellowCards = appearances > 0 ? h % 3 : 0;
  const redCards = appearances > 2 && h % 19 === 0 ? 1 : 0;
  const ownGoals = appearances > 2 && h % 23 === 0 ? 1 : 0;

  return {
    playerId,
    appearances,
    minutes,
    goals,
    assists,
    cleanSheets,
    saves,
    penSaves,
    yellowCards,
    redCards,
    ownGoals,
    lastGwPoints: 0,
    isDemo: true,
  };
}

export function calculatePlayerPoints(
  position: FantasyPosition,
  stats: PlayerStats,
  rules: ScoringRules = DEFAULT_SCORING_RULES,
): number {
  let pts = 0;
  pts += stats.appearances * rules.appearance;
  pts += stats.assists * rules.assist;
  pts += stats.yellowCards * rules.yellowCard;
  pts += stats.redCards * rules.redCard;
  pts += stats.ownGoals * rules.ownGoal;

  if (position === 'GK') {
    pts += stats.goals * rules.gkGoal;
    pts += stats.cleanSheets * rules.gkCleanSheet;
    if (rules.gkSavesPerPoint > 0) {
      pts += Math.floor(stats.saves / rules.gkSavesPerPoint);
    }
    pts += stats.penSaves * rules.gkPenaltySave;
  } else if (position === 'DEF') {
    pts += stats.goals * rules.defGoal;
    pts += stats.cleanSheets * rules.defCleanSheet;
  } else if (position === 'MID') {
    pts += stats.goals * rules.midGoal;
    pts += stats.cleanSheets * rules.midCleanSheet;
  } else {
    pts += stats.goals * rules.fwdGoal;
  }

  return pts;
}

export function buildFantasyPlayerCatalog(
  teams: Team[],
  squads: SquadsData | null,
  overrides: Record<string, PlayerOverride>,
  statsMap: Record<string, PlayerStats>,
  rules: ScoringRules = DEFAULT_SCORING_RULES,
): FantasyPlayer[] {
  const teamByCode = Object.fromEntries(teams.map((t) => [t.code, t]));
  const result: FantasyPlayer[] = [];
  const seen = new Set<string>();

  if (squads) {
    for (const [clubCode, teamSquad] of Object.entries(squads.teams)) {
      const clubMeta = teamByCode[clubCode];
      const clubName = clubMeta?.name ?? teamSquad.club;
      for (const p of teamSquad.players) {
        const id = slugifyPlayerId(clubCode, p.no || '0', p.name);
        if (seen.has(id)) continue;
        seen.add(id);

        const override = overrides[id];
        const position = override?.position ?? mapSquadRoleToPosition(p.role);
        const price = override?.price ?? computeDemoPrice(position, clubCode, id);
        const rawStats = statsMap[id] ?? computeDemoStats(id, position, clubCode);
        const totalPoints = calculatePlayerPoints(position, rawStats, rules);
        const lastGwPoints =
          rawStats.lastGwPoints !== 0 || !rawStats.isDemo
            ? rawStats.lastGwPoints
            : rawStats.appearances > 0
              ? Math.max(-2, Math.min(18, Math.round(totalPoints / Math.max(1, rawStats.appearances))))
              : 0;

        const ownershipPct = Number(
          Math.min(
            48,
            Math.max(1.2, ((deterministicHash(id + 'own') % 180) / 10) + (CLUB_PRICE_TIER[clubCode] ?? 0.3) * 11),
          ).toFixed(1),
        );

        result.push({
          id,
          name: override?.name ?? p.name,
          clubCode: override?.clubCode ?? clubCode,
          clubName: teamByCode[override?.clubCode ?? clubCode]?.name ?? clubName,
          position,
          detailedPos: p.pos && p.pos !== 'TBD' ? p.pos : position,
          shirtNo: override?.shirtNo ?? p.no ?? '—',
          price,
          verified: override?.verified ?? p.verified,
          isDemoPrice: !override,
          stats: { ...rawStats, lastGwPoints },
          totalPoints,
          lastGwPoints,
          ownershipPct,
        });
      }
    }
  }

  // Include admin-imported custom players not present in squads snapshot
  for (const ov of Object.values(overrides)) {
    if (seen.has(ov.playerId)) continue;
    seen.add(ov.playerId);
    const rawStats = statsMap[ov.playerId] ?? {
      playerId: ov.playerId,
      appearances: 0,
      minutes: 0,
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      saves: 0,
      penSaves: 0,
      yellowCards: 0,
      redCards: 0,
      ownGoals: 0,
      lastGwPoints: 0,
      isDemo: false,
    };
    const totalPoints = calculatePlayerPoints(ov.position, rawStats, rules);
    result.push({
      id: ov.playerId,
      name: ov.name,
      clubCode: ov.clubCode,
      clubName: teamByCode[ov.clubCode]?.name ?? ov.clubCode,
      position: ov.position,
      detailedPos: ov.position,
      shirtNo: ov.shirtNo || '—',
      price: ov.price,
      verified: ov.verified,
      isDemoPrice: false,
      stats: rawStats,
      totalPoints,
      lastGwPoints: rawStats.lastGwPoints,
      ownershipPct: 1.0,
    });
  }

  return result.sort((a, b) => b.totalPoints - a.totalPoints || b.price - a.price || a.name.localeCompare(b.name));
}

export function validateSquad(
  squadIds: string[],
  playerById: Record<string, FantasyPlayer>,
  settings: FantasySettings = DEFAULT_FANTASY_SETTINGS,
): SquadValidationResult {
  const counts: Record<FantasyPosition, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
  const clubCounts: Record<string, number> = {};
  const errors: string[] = [];
  let totalCost = 0;

  const unique = new Set(squadIds);
  if (unique.size !== squadIds.length) {
    errors.push('Duplicate players detected in squad.');
  }

  for (const id of unique) {
    const p = playerById[id];
    if (!p) continue;
    counts[p.position] += 1;
    clubCounts[p.clubCode] = (clubCounts[p.clubCode] ?? 0) + 1;
    totalCost += p.price;
  }

  totalCost = Math.round(totalCost * 10) / 10;

  if (squadIds.length !== SQUAD_QUOTAS.TOTAL) {
    errors.push(`Squad must have ${SQUAD_QUOTAS.TOTAL} players (currently ${squadIds.length}).`);
  }
  if (counts.GK !== SQUAD_QUOTAS.GK) errors.push(`Need ${SQUAD_QUOTAS.GK} Goalkeepers (have ${counts.GK}).`);
  if (counts.DEF !== SQUAD_QUOTAS.DEF) errors.push(`Need ${SQUAD_QUOTAS.DEF} Defenders (have ${counts.DEF}).`);
  if (counts.MID !== SQUAD_QUOTAS.MID) errors.push(`Need ${SQUAD_QUOTAS.MID} Midfielders (have ${counts.MID}).`);
  if (counts.FWD !== SQUAD_QUOTAS.FWD) errors.push(`Need ${SQUAD_QUOTAS.FWD} Forwards (have ${counts.FWD}).`);

  for (const [club, count] of Object.entries(clubCounts)) {
    if (count > settings.maxPerClub) {
      errors.push(`Max ${settings.maxPerClub} players from ${club} (currently ${count}).`);
    }
  }

  if (totalCost > settings.initialBudget + 0.001) {
    errors.push(`Budget exceeded: ${totalCost.toFixed(1)}M / ${settings.initialBudget.toFixed(1)}M.`);
  }

  return { valid: errors.length === 0, errors, counts, clubCounts, totalCost };
}

export function pickStartingXIForFormation(
  squadIds: string[],
  formation: FantasyFormation,
  playerById: Record<string, FantasyPlayer>,
): { startingIds: string[]; benchIds: string[] } {
  const req = FORMATIONS[formation];
  const byPos: Record<FantasyPosition, FantasyPlayer[]> = { GK: [], DEF: [], MID: [], FWD: [] };
  for (const id of squadIds) {
    const p = playerById[id];
    if (p) byPos[p.position].push(p);
  }
  (['GK', 'DEF', 'MID', 'FWD'] as FantasyPosition[]).forEach((pos) => {
    byPos[pos].sort((a, b) => b.totalPoints - a.totalPoints || b.price - a.price);
  });

  const startingIds = [
    ...byPos.GK.slice(0, req.gk).map((p) => p.id),
    ...byPos.DEF.slice(0, req.def).map((p) => p.id),
    ...byPos.MID.slice(0, req.mid).map((p) => p.id),
    ...byPos.FWD.slice(0, req.fwd).map((p) => p.id),
  ];
  const startingSet = new Set(startingIds);
  const benchIds = squadIds.filter((id) => !startingSet.has(id));
  // Put bench GK first so slot 0 is bench goalkeeper
  benchIds.sort((a, b) => {
    const pa = playerById[a]?.position === 'GK' ? 0 : 1;
    const pb = playerById[b]?.position === 'GK' ? 0 : 1;
    return pa - pb;
  });
  return { startingIds, benchIds };
}

export function generateBalancedAutoSquad(
  catalog: FantasyPlayer[],
  settings: FantasySettings = DEFAULT_FANTASY_SETTINGS,
  formation: FantasyFormation = '4-3-3',
): {
  squadIds: string[];
  startingIds: string[];
  benchIds: string[];
  captainId: string;
  viceCaptainId: string;
  budgetRemaining: number;
  teamValue: number;
} {
  const chosen: FantasyPlayer[] = [];
  const clubCounts: Record<string, number> = {};
  let spent = 0;

  // Sort candidates by value (points/price) blended with randomness avoided for deterministic starter
  const pickPos = (pos: FantasyPosition, need: number, avgReserve: number) => {
    const pool = catalog
      .filter((p) => p.position === pos && (clubCounts[p.clubCode] ?? 0) < settings.maxPerClub)
      .sort((a, b) => b.price / Math.max(1, need) - a.price / Math.max(1, need));

    // Pick balanced mix: affordable reliable players staying strictly within budget
    const sortedValue = [...pool].sort((a, b) => a.price - b.price);
    for (let i = 0; i < need; i++) {
      const remainingTotal = SQUAD_QUOTAS.TOTAL - chosen.length - 1;
      const maxAllowed = settings.initialBudget - spent - remainingTotal * avgReserve;
      const preferred = pool
        .filter(
          (p) =>
            !chosen.some((c) => c.id === p.id) &&
            (clubCounts[p.clubCode] ?? 0) < settings.maxPerClub &&
            p.price <= maxAllowed,
        )
        .sort((a, b) => b.totalPoints - a.totalPoints || a.price - b.price);

      const fallback = sortedValue.find(
        (p) =>
          !chosen.some((c) => c.id === p.id) &&
          (clubCounts[p.clubCode] ?? 0) < settings.maxPerClub,
      );
      const picked = preferred[0] ?? fallback;
      if (!picked) break;
      chosen.push(picked);
      clubCounts[picked.clubCode] = (clubCounts[picked.clubCode] ?? 0) + 1;
      spent = Math.round((spent + picked.price) * 10) / 10;
    }
  };

  pickPos('GK', SQUAD_QUOTAS.GK, 4.5);
  pickPos('DEF', SQUAD_QUOTAS.DEF, 5.0);
  pickPos('MID', SQUAD_QUOTAS.MID, 5.5);
  pickPos('FWD', SQUAD_QUOTAS.FWD, 5.5);

  const playerById = Object.fromEntries(catalog.map((p) => [p.id, p]));
  const squadIds = chosen.map((p) => p.id);
  const { startingIds, benchIds } = pickStartingXIForFormation(squadIds, formation, playerById);
  const sortedStarters = startingIds
    .map((id) => playerById[id])
    .filter(Boolean)
    .sort((a, b) => b.totalPoints - a.totalPoints);

  return {
    squadIds,
    startingIds,
    benchIds,
    captainId: sortedStarters[0]?.id ?? startingIds[0] ?? '',
    viceCaptainId: sortedStarters[1]?.id ?? startingIds[1] ?? '',
    budgetRemaining: Math.round((settings.initialBudget - spent) * 10) / 10,
    teamValue: spent,
  };
}

export function calculateTeamScore(
  startingIds: string[],
  benchIds: string[],
  captainId: string,
  viceCaptainId: string,
  activeChip: FantasyChipId,
  transferPenalty: number,
  playerById: Record<string, FantasyPlayer>,
  mode: 'total' | 'lastGw' = 'total',
): TeamScoreBreakdown {
  const getPts = (p: FantasyPlayer) => (mode === 'lastGw' ? p.lastGwPoints : p.totalPoints);
  const hasPlayed = (p: FantasyPlayer) =>
    mode === 'lastGw' ? p.stats.appearances > 0 : p.stats.minutes > 0 || p.stats.appearances > 0;

  const activeXI = [...startingIds];
  const remainingBench = [...benchIds];
  const autoSubs: AutoSubEvent[] = [];

  // Automatic substitutions if starting player did not participate (not needed when Bench Boost active)
  if (activeChip !== 'bench_boost') {
    for (let i = 0; i < activeXI.length; i++) {
      const starter = playerById[activeXI[i]];
      if (!starter || hasPlayed(starter)) continue;

      if (starter.position === 'GK') {
        const subGkIdx = remainingBench.findIndex((bid) => {
          const bp = playerById[bid];
          return bp && bp.position === 'GK' && hasPlayed(bp);
        });
        if (subGkIdx >= 0) {
          const subId = remainingBench.splice(subGkIdx, 1)[0];
          activeXI[i] = subId;
          autoSubs.push({
            outId: starter.id,
            outName: starter.name,
            inId: subId,
            inName: playerById[subId].name,
          });
        }
      } else {
        const subIdx = remainingBench.findIndex((bid) => {
          const bp = playerById[bid];
          if (!bp || bp.position === 'GK' || !hasPlayed(bp)) return false;
          // Ensure formation minimum (3 DEF, 2 MID, 1 FWD) stays valid
          const nextCounts: Record<FantasyPosition, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
          activeXI.forEach((xiId, j) => {
            const p = j === i ? bp : playerById[xiId];
            if (p) nextCounts[p.position]++;
          });
          return nextCounts.DEF >= 3 && nextCounts.MID >= 2 && nextCounts.FWD >= 1;
        });
        if (subIdx >= 0) {
          const subId = remainingBench.splice(subIdx, 1)[0];
          activeXI[i] = subId;
          autoSubs.push({
            outId: starter.id,
            outName: starter.name,
            inId: subId,
            inName: playerById[subId].name,
          });
        }
      }
    }
  }

  const playerPoints: Record<string, { raw: number; applied: number; note?: string }> = {};
  const capPlayer = playerById[captainId];
  const vcActivated = Boolean(capPlayer && !hasPlayed(capPlayer) && activeXI.includes(viceCaptainId));
  const multiplier = activeChip === 'triple_captain' ? 3 : 2;

  let startingTotal = 0;
  let captainBonus = 0;

  for (const id of activeXI) {
    const p = playerById[id];
    if (!p) continue;
    const raw = getPts(p);
    let applied = raw;
    let note: string | undefined;

    if ((!vcActivated && id === captainId) || (vcActivated && id === viceCaptainId)) {
      applied = raw * multiplier;
      captainBonus = raw * (multiplier - 1);
      note = vcActivated
        ? `VC ${multiplier}× (C DNP)`
        : activeChip === 'triple_captain'
          ? 'Triple Captain 3×'
          : 'Captain 2×';
    }
    playerPoints[id] = { raw, applied, note };
    startingTotal += applied;
  }

  let benchTotal = 0;
  for (const id of remainingBench) {
    const p = playerById[id];
    if (!p) continue;
    const raw = getPts(p);
    const applied = activeChip === 'bench_boost' ? raw : 0;
    playerPoints[id] = {
      raw,
      applied,
      note: activeChip === 'bench_boost' ? 'Bench Boost' : 'Bench',
    };
    if (activeChip === 'bench_boost') benchTotal += raw;
  }

  const effectivePenalty = activeChip === 'wildcard' || activeChip === 'free_hit' ? 0 : transferPenalty;
  const netTotal = startingTotal + benchTotal - effectivePenalty;

  return {
    startingTotal,
    benchTotal,
    captainBonus,
    viceCaptainActivated: vcActivated,
    benchBoostActive: activeChip === 'bench_boost',
    tripleCaptainActive: activeChip === 'triple_captain',
    transferPenalty: effectivePenalty,
    autoSubs,
    netTotal,
    playerPoints,
  };
}

export function generateLeagueCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function exportPlayersToCsv(players: FantasyPlayer[]): string {
  const header = [
    'playerId',
    'name',
    'clubCode',
    'position',
    'shirtNo',
    'price',
    'verified',
    'appearances',
    'minutes',
    'goals',
    'assists',
    'cleanSheets',
    'saves',
    'penSaves',
    'yellowCards',
    'redCards',
    'ownGoals',
    'lastGwPoints',
    'isDemo',
  ].join(',');

  const rows = players.map((p) =>
    [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      p.clubCode,
      p.position,
      p.shirtNo,
      p.price.toFixed(1),
      p.verified,
      p.stats.appearances,
      p.stats.minutes,
      p.stats.goals,
      p.stats.assists,
      p.stats.cleanSheets,
      p.stats.saves,
      p.stats.penSaves,
      p.stats.yellowCards,
      p.stats.redCards,
      p.stats.ownGoals,
      p.lastGwPoints,
      p.stats.isDemo,
    ].join(','),
  );
  return [header, ...rows].join('\n');
}

export function parsePlayersCsv(csvText: string): Array<{
  override: PlayerOverride;
  stats: PlayerStats;
}> {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitLine = (line: string) => {
    const out: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
  const idx = (key: string) => headers.indexOf(key.toLowerCase());
  const out: Array<{ override: PlayerOverride; stats: PlayerStats }> = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitLine(lines[i]);
    const name = cols[idx('name')] || '';
    const clubCode = cols[idx('clubcode')] || '';
    if (!name || !clubCode) continue;
    const rawPos = (cols[idx('position')] || 'MID').toUpperCase();
    const position: FantasyPosition =
      rawPos === 'GK' || rawPos === 'DEF' || rawPos === 'MID' || rawPos === 'FWD' ? rawPos : 'MID';
    const shirtNo = cols[idx('shirtno')] || '—';
    const playerId = (cols[idx('playerId')] || slugifyPlayerId(clubCode, shirtNo, name))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 96);
    const num = (key: string, fallback = 0) => {
      const k = idx(key);
      if (k < 0) return fallback;
      const v = Number(cols[k]);
      return Number.isFinite(v) ? v : fallback;
    };

    out.push({
      override: {
        playerId,
        name,
        clubCode,
        position,
        shirtNo,
        price: Math.max(4, Math.min(15, num('price', 5.5))),
        verified: (cols[idx('verified')] || '').toLowerCase() === 'true',
      },
      stats: {
        playerId,
        appearances: Math.max(0, Math.round(num('appearances'))),
        minutes: Math.max(0, Math.round(num('minutes'))),
        goals: Math.max(0, Math.round(num('goals'))),
        assists: Math.max(0, Math.round(num('assists'))),
        cleanSheets: Math.max(0, Math.round(num('cleansheets'))),
        saves: Math.max(0, Math.round(num('saves'))),
        penSaves: Math.max(0, Math.round(num('pensaves'))),
        yellowCards: Math.max(0, Math.round(num('yellowcards'))),
        redCards: Math.max(0, Math.round(num('redcards'))),
        ownGoals: Math.max(0, Math.round(num('owngoals'))),
        lastGwPoints: Math.round(num('lastgwpoints')),
        isDemo: (cols[idx('isdemo')] || '').toLowerCase() === 'true',
      },
    });
  }
  return out;
}
