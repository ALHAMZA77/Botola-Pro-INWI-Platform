import {
  FantasyChipId,
  FantasyFormation,
  FantasySettings,
  FormationSlotDef,
  ScoringRules,
} from '../types/fantasy';

export const DEFAULT_SCORING_RULES: ScoringRules = {
  appearance: 2,
  assist: 3,
  yellowCard: -1,
  redCard: -3,
  ownGoal: -2,
  gkGoal: 10,
  defGoal: 6,
  midGoal: 5,
  fwdGoal: 4,
  gkCleanSheet: 4,
  defCleanSheet: 4,
  midCleanSheet: 1,
  gkSavesPerPoint: 3,
  gkPenaltySave: 5,
};

export const DEFAULT_FANTASY_SETTINGS: FantasySettings = {
  currentGameweek: 1,
  initialBudget: 100,
  maxPerClub: 3,
  freeTransfersPerGw: 1,
  transferHitCost: 4,
  chipsEnabled: true,
  gameweekDeadlineIso: '2027-08-13T18:30:00Z',
  demoDataNotice: true,
};

export const SQUAD_QUOTAS = {
  GK: 2,
  DEF: 5,
  MID: 5,
  FWD: 3,
  TOTAL: 15,
} as const;

export const FORMATIONS: Record<FantasyFormation, FormationSlotDef> = {
  '3-4-3': { gk: 1, def: 3, mid: 4, fwd: 3 },
  '3-5-2': { gk: 1, def: 3, mid: 5, fwd: 2 },
  '4-3-3': { gk: 1, def: 4, mid: 3, fwd: 3 },
  '4-4-2': { gk: 1, def: 4, mid: 4, fwd: 2 },
  '4-5-1': { gk: 1, def: 4, mid: 5, fwd: 1 },
  '5-3-2': { gk: 1, def: 5, mid: 3, fwd: 2 },
  '5-4-1': { gk: 1, def: 5, mid: 4, fwd: 1 },
};

export const FORMATION_LIST: FantasyFormation[] = [
  '4-3-3',
  '4-4-2',
  '3-4-3',
  '3-5-2',
  '4-5-1',
  '5-3-2',
  '5-4-1',
];

export const CHIP_META: Record<
  Exclude<FantasyChipId, ''>,
  { label: string; short: string; description: string }
> = {
  wildcard: {
    label: 'Wildcard',
    short: 'WC',
    description: 'Unlimited free transfers for one gameweek with zero point penalties.',
  },
  triple_captain: {
    label: 'Triple Captain',
    short: 'TC',
    description: 'Your captain earns 3× points instead of 2× this gameweek.',
  },
  bench_boost: {
    label: 'Bench Boost',
    short: 'BB',
    description: 'Points scored by all 4 bench players count toward your gameweek total.',
  },
  free_hit: {
    label: 'Free Hit',
    short: 'FH',
    description: 'Make temporary transfers for one gameweek; your original squad restores after.',
  },
};

export const BIG_ROUND_FIXTURES = [
  'Raja CA vs Wydad AC',
  'IR Tanger vs MA Tétouan',
  'AS FAR vs FUS Rabat',
  'MAS Fès vs COD Meknès',
  'KAC Marrakech vs Hassania Agadir',
];

// Deterministic fictional club pricing tier for demo valuations (never alters real player stats)
export const CLUB_PRICE_TIER: Record<string, number> = {
  WAC: 1.4,
  RCA: 1.3,
  'AS FAR': 1.3,
  RSB: 1.1,
  MAS: 1.0,
  FUS: 0.9,
  IRT: 0.6,
  MAT: 0.6,
  HUSA: 0.6,
  KACM: 0.5,
  DHJ: 0.5,
  CODM: 0.5,
  UTS: 0.4,
  RCAZ: 0.3,
  USAT: 0.2,
  WST: 0.2,
};
