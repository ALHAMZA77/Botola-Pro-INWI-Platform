export type FantasyPosition = 'GK' | 'DEF' | 'MID' | 'FWD';

export type FantasyFormation =
  | '3-4-3'
  | '3-5-2'
  | '4-3-3'
  | '4-4-2'
  | '4-5-1'
  | '5-3-2'
  | '5-4-1';

export type FantasyChipId = 'wildcard' | 'triple_captain' | 'bench_boost' | 'free_hit' | '';

export interface ScoringRules {
  appearance: number;
  assist: number;
  yellowCard: number;
  redCard: number;
  ownGoal: number;
  gkGoal: number;
  defGoal: number;
  midGoal: number;
  fwdGoal: number;
  gkCleanSheet: number;
  defCleanSheet: number;
  midCleanSheet: number;
  gkSavesPerPoint: number;
  gkPenaltySave: number;
}

export interface FantasySettings {
  currentGameweek: number;
  initialBudget: number;
  maxPerClub: number;
  freeTransfersPerGw: number;
  transferHitCost: number;
  chipsEnabled: boolean;
  gameweekDeadlineIso: string; // Editable deadline for active gameweek
  demoDataNotice: boolean;
}

export interface PlayerStats {
  playerId: string;
  appearances: number;
  minutes: number;
  goals: number;
  assists: number;
  cleanSheets: number;
  saves: number;
  penSaves: number;
  yellowCards: number;
  redCards: number;
  ownGoals: number;
  lastGwPoints: number;
  isDemo: boolean;
  updatedAt?: string;
}

export interface PlayerOverride {
  playerId: string;
  name: string;
  clubCode: string;
  position: FantasyPosition;
  shirtNo: string;
  price: number;
  verified: boolean;
}

export interface FantasyPlayer {
  id: string;
  name: string;
  clubCode: string;
  clubName: string;
  position: FantasyPosition;
  detailedPos: string;
  shirtNo: string;
  price: number; // fictional fantasy credits in millions (e.g. 7.5 = 7.5M)
  verified: boolean;
  isDemoPrice: boolean;
  stats: PlayerStats;
  totalPoints: number;
  lastGwPoints: number;
  ownershipPct: number; // demo popularity metric unless calculated from real teams
}

export interface TransferLogEntry {
  id: string;
  gameweek: number;
  outId: string;
  outName: string;
  inId: string;
  inName: string;
  inPrice: number;
  costPts: number;
  at: string;
}

export interface GameweekHistoryEntry {
  gameweek: number;
  points: number;
  chipUsed: FantasyChipId;
  captainName: string;
  savedAt: string;
}

export interface FantasyTeamDoc {
  ownerId: string;
  managerName: string;
  teamName: string;
  favoriteClubCode: string;
  formation: FantasyFormation;
  squadIds: string[]; // 15
  startingIds: string[]; // 11
  benchIds: string[]; // 4
  captainId: string;
  viceCaptainId: string;
  budgetRemaining: number;
  teamValue: number;
  totalPoints: number;
  lastGwPoints: number;
  freeTransfers: number;
  transferPenalty: number;
  activeChip: FantasyChipId;
  chipsUsed: string[];
  freeHitBackup?: string[];
  transferHistory?: TransferLogEntry[];
  gameweekHistory?: GameweekHistoryEntry[];
  currentGameweek: number;
  suspended: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FantasyLeagueDoc {
  id: string;
  name: string;
  code: string;
  type: 'public' | 'private';
  ownerId: string;
  ownerName: string;
  memberCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeagueMemberDoc {
  memberId: string;
  managerName: string;
  teamName: string;
  favoriteClubCode: string;
  totalPoints: number;
  lastGwPoints: number;
  joinedAt?: unknown;
}

export interface MatchStatusOverride {
  matchKey: string;
  round: number;
  status: 'Scheduled' | 'Live' | 'Finished' | 'Postponed';
  homeGoals?: number;
  awayGoals?: number;
}

export interface FormationSlotDef {
  gk: number;
  def: number;
  mid: number;
  fwd: number;
}

export interface AutoSubEvent {
  outId: string;
  outName: string;
  inId: string;
  inName: string;
}

export interface TeamScoreBreakdown {
  startingTotal: number;
  benchTotal: number;
  captainBonus: number;
  viceCaptainActivated: boolean;
  benchBoostActive: boolean;
  tripleCaptainActive: boolean;
  transferPenalty: number;
  autoSubs: AutoSubEvent[];
  netTotal: number;
  playerPoints: Record<string, { raw: number; applied: number; note?: string }>;
}

export interface SquadValidationResult {
  valid: boolean;
  errors: string[];
  counts: Record<FantasyPosition, number>;
  clubCounts: Record<string, number>;
  totalCost: number;
}
