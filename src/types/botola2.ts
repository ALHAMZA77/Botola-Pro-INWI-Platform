export interface Bp2Overview {
  competition: string;
  season: string;
  subtitle: string;
  statusLabel: string;
  sourcePdfPath: string;
  sourcePdfName: string;
  dateRange: string;
  seasonOpening: string;
  seasonClosing: string;
  timezoneNote: string;
  clubsCount: number;
  roundsCount: number;
  matchesCount: number;
  matchesPerRound: number;
  firstLegRounds: number;
  returnLegRounds: number;
  officialFifaWindowsCount: number;
  proposedDomesticPausesCount: number;
  format: string;
  refereeAppointments: string;
  finalRounds: string;
  synchronizedFinalRounds: Array<{
    round: number;
    matchweek: string;
    date: string;
    kickoff: string;
    matches: number;
  }>;
  calendarControl: Array<{
    item: string;
    status: string;
  }>;
  keyPlanningNotes: string[];
}

export interface Bp2Club {
  code: string;
  name: string;
  city: string;
  stadium: string;
  verification: string;
  venueNotes: string;
  sourceUrl: string;
}

export interface Bp2Match {
  id: string;
  round: number;
  matchNumber: number;
  matchweek: string;
  date: string;
  day: string;
  kickoff: string;
  home: string;
  away: string;
  homeCode: string;
  awayCode: string;
  stadium: string;
  city: string;
  referee: string;
  assistant1: string;
  assistant2: string;
  fourthOfficial: string;
  homeGoals: number | null;
  awayGoals: number | null;
  status: string;
}

export interface Bp2CalendarRound {
  round: number;
  matchweek: string;
  startDate: string;
  endDate: string;
  matches: number;
  kickoffPlan: string;
  format: string;
  notes: string;
}

export interface Bp2BreakWindow {
  type: string;
  startDate: string;
  endDate: string;
  displayWindow: string;
  schedulingAction: string;
  classification: string;
  isOfficialFifa: boolean;
  sourceUrl: string;
}

export interface Bp2Note {
  topic: string;
  rule: string;
  sourceStatus: string;
  referenceUrl: string;
}

export interface Bp2ConsistencyFlag {
  severity: 'info' | 'warning';
  title: string;
  detail: string;
}

export interface Bp2Validation {
  clubsCount: number;
  roundsCount: number;
  matchesCount: number;
  uniqueMatchIds: number;
  allRoundsHaveEightMatches: boolean;
  balancedHomeAway15x15: boolean;
  uniqueOrderedPairings: number;
  doubleRoundRobinComplete: boolean;
  firstAndSecondLegsMirrored: boolean;
  zeroScoresInvented: boolean;
  calendarVsFixturesMismatches: Array<{
    round: number;
    matchweek: string;
    calendarStart: string;
    calendarEnd: string;
    fixturesStart: string;
    fixturesEnd: string;
  }>;
  breakOverlaps: Array<{
    breakType: string;
    window: string;
    count: number;
    sampleIds: string[];
    rounds: number[];
  }>;
  officialFifaWindows: number;
  proposedDomesticPauses: number;
  notesCount: number;
  calendarCount: number;
  breaksCount: number;
  consistencyFlags: Bp2ConsistencyFlag[];
}

export interface Bp2Dataset {
  overview: Bp2Overview;
  clubs: Bp2Club[];
  matches: Bp2Match[];
  calendar: Bp2CalendarRound[];
  breaks: Bp2BreakWindow[];
  notes: Bp2Note[];
  validation: Bp2Validation;
}

export type Bp2Route =
  | { page: 'home' }
  | { page: 'clubs' }
  | { page: 'club'; code: string }
  | { page: 'fixtures'; round?: number; club?: string; stadium?: string; city?: string }
  | { page: 'classement' }
  | { page: 'calendar' }
  | { page: 'venues' }
  | { page: 'about' };
