export interface KickoffPatternItem {
  day: string;
  time: string;
  use: string;
}

export interface BotolaMeta {
  season: string;
  title: string;
  sourceFile: string;
  leagueLogo: string;
  status: string;
  opening: string;
  final: string;
  clubs: number;
  rounds: number;
  fixtures: number;
  kickoffPattern: KickoffPatternItem[];
}

export interface Team {
  code: string;
  name: string;
  competition: 'CAF Champions League' | 'CAF Confederation Cup' | 'Botola Pro' | string;
  stadium: string;
  city: string;
  note: string;
  source: string;
  logo: string;
}

export interface Match {
  round: number;
  anchor: string;
  date: string;
  day: 'Friday' | 'Saturday' | 'Sunday' | string;
  kickoff: string;
  home: string;
  away: string;
  homeCode: string;
  awayCode: string;
  stadium: string;
  city: string;
  referee: string;
  cafNote: string | null;
  status: string;
}

export interface CafCalendarEvent {
  category: 'CAF Interclubs' | 'FIFA International Window' | 'AFCON' | string;
  event: string;
  start: string;
  end: string;
  matchDay: string | null;
  teams: string;
  note: string;
  status: string;
  source: string;
}

export interface NationalCupStage {
  stage: string;
  date: string;
  day: string;
  kickoff: string;
  status: string;
  note: string;
  source: string;
}

export interface PlanningNote {
  topic: string;
  details: string;
}

export interface BotolaData {
  meta: BotolaMeta;
  teams: Team[];
  matches: Match[];
  cafCalendar: CafCalendarEvent[];
  nationalCup: NationalCupStage[];
  referees: string[];
  notes: PlanningNote[];
}

export interface SquadPlayer {
  no: string;
  name: string;
  role: 'Goalkeeper' | 'Defender' | 'Midfielder' | 'Attacker' | string;
  pos: string;
  verified: boolean;
}

export interface XiPlayer extends SquadPlayer {
  line: 'GK' | 'DEF' | 'MID' | 'FWD' | string;
  x: number;
  y: number;
  offRole: boolean;
}

export interface TeamSquad {
  club: string;
  code: string;
  coach: string;
  playerCount: number;
  squadSource: string;
  coachSource: string;
  notes: string;
  formation: string;
  xi: XiPlayer[];
  players: SquadPlayer[];
}

export interface PositionGuideItem {
  code: string;
  position: string;
  usage: string;
}

export interface SquadsData {
  meta: {
    season: string;
    snapshot: string;
    sourceFile: string;
    clubs: number;
    players: number;
    verifiedPositions: number;
    note: string;
  };
  codeMap: Record<string, string>;
  positionGuide: PositionGuideItem[];
  teams: Record<string, TeamSquad>;
}

export interface RoundMeta {
  round: number;
  first: string;
  last: string;
  dates: string[];
  caf: boolean;
  simultaneous: boolean;
}

export type ResultsMap = Record<string, [number, number]>;

export type StandingSortKey = 'name' | 'p' | 'w' | 'd' | 'l' | 'gf' | 'ga' | 'gd' | 'pts';

export type ClassementTab = 'overall' | 'scorers' | 'assists' | 'home' | 'away' | 'form';

export type FormResult = 'W' | 'D' | 'L';

export interface MatchGoalEvent {
  id: string;
  teamCode: string;
  scorer: string;
  scorerRole?: string;
  assist?: string;
  minute?: string;
}

export type MatchEventsMap = Record<string, MatchGoalEvent[]>;

export interface StandingRow {
  team: Team;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  form?: FormResult[];
}
