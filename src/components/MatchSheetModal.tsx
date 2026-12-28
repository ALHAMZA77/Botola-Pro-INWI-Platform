import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Shirt,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Match, SquadPlayer, SquadsData, Team, XiPlayer } from '../types/botola';
import {
  formatRoundLabel,
  longDate,
  resolvePitchCoordinates,
  shortPlayerName,
} from '../utils/format';
import { BotolaCrest, ClubBadge } from './BrandAssets';

interface MatchSheetModalProps {
  match: Match;
  tab: 'xi' | 'squads';
  onChangeTab: (tab: 'xi' | 'squads') => void;
  onClose: () => void;
  teamByCode: Record<string, Team>;
  squads: SquadsData | null;
}

type PositionedPlayer = XiPlayer & { px: number; py: number };

const ROLE_GROUPS: Array<{ key: string; label: string }> = [
  { key: 'Goalkeeper', label: 'Goalkeepers' },
  { key: 'Defender', label: 'Defenders' },
  { key: 'Midfielder', label: 'Midfielders' },
  { key: 'Attacker', label: 'Attackers' },
];

function playerKey(p: Pick<SquadPlayer, 'no' | 'name'>): string {
  return `${p.no || ''}|${p.name.trim().toLowerCase()}`;
}

function posChipLabel(p: Pick<SquadPlayer, 'pos' | 'role'>): string {
  if (p.pos && p.pos !== 'TBD') return p.pos;
  const r = (p.role || '').toUpperCase();
  if (r.startsWith('GOAL')) return 'GK';
  if (r.startsWith('DEF')) return 'DEF';
  if (r.startsWith('MID')) return 'MID';
  if (r.startsWith('ATT') || r.startsWith('FWD')) return 'FWD';
  return 'TBD';
}

function mapToFullPitch(p: PositionedPlayer, side: 'home' | 'away'): { left: number; top: number } {
  const normY = Math.max(0, Math.min(1, (p.py - 12) / 76));
  const top = side === 'home' ? 13 + normY * 72 : 85 - normY * 72;
  const left =
    side === 'home'
      ? 2.2 + (p.px / 100) * 48.5
      : 97.8 - (p.px / 100) * 48.5;
  return { left, top };
}

function FullPitchSvg() {
  return (
    <svg
      viewBox="0 0 1000 560"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* Subtle alternating mower stripes in deep purple/violet */}
      <g opacity="0.22">
        <rect x="0" y="0" width="100" height="560" fill="#2d1757" />
        <rect x="200" y="0" width="100" height="560" fill="#2d1757" />
        <rect x="400" y="0" width="100" height="560" fill="#2d1757" />
        <rect x="600" y="0" width="100" height="560" fill="#2d1757" />
        <rect x="800" y="0" width="100" height="560" fill="#2d1757" />
      </g>

      {/* Center violet ambient glow */}
      <defs>
        <radialGradient id="pitchCenterGlow" cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#160a2e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1000" height="560" fill="url(#pitchCenterGlow)" />

      {/* Crisp lavender pitch markings */}
      <g fill="none" stroke="rgba(196, 181, 253, 0.34)" strokeWidth="2.2">
        {/* Outer touchline */}
        <rect x="16" y="16" width="968" height="528" rx="4" />

        {/* Halfway line */}
        <line x1="500" y1="16" x2="500" y2="544" />

        {/* Center circle & spot */}
        <circle cx="500" cy="280" r="76" />
        <circle cx="500" cy="280" r="4" fill="rgba(196, 181, 253, 0.5)" stroke="none" />

        {/* Left penalty box, 6-yard box, spot, arc */}
        <rect x="16" y="128" width="134" height="304" />
        <rect x="16" y="206" width="46" height="148" />
        <circle cx="106" cy="280" r="3.5" fill="rgba(196, 181, 253, 0.45)" stroke="none" />
        <path d="M 150 226 A 68 68 0 0 1 150 334" />

        {/* Right penalty box, 6-yard box, spot, arc */}
        <rect x="850" y="128" width="134" height="304" />
        <rect x="938" y="206" width="46" height="148" />
        <circle cx="894" cy="280" r="3.5" fill="rgba(196, 181, 253, 0.45)" stroke="none" />
        <path d="M 850 226 A 68 68 0 0 0 850 334" />

        {/* Corner arcs */}
        <path d="M 16 32 A 16 16 0 0 0 32 16" />
        <path d="M 968 16 A 16 16 0 0 0 984 32" />
        <path d="M 16 528 A 16 16 0 0 1 32 544" />
        <path d="M 968 544 A 16 16 0 0 1 984 528" />
      </g>
    </svg>
  );
}

function HalfPitchSvg({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 500 320"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${mirrored ? '-scale-x-100' : ''}`}
    >
      <g opacity="0.2">
        <rect x="0" y="0" width="84" height="320" fill="#2d1757" />
        <rect x="168" y="0" width="84" height="320" fill="#2d1757" />
        <rect x="336" y="0" width="84" height="320" fill="#2d1757" />
      </g>
      <g fill="none" stroke="rgba(196, 181, 253, 0.34)" strokeWidth="2">
        <rect x="10" y="10" width="480" height="300" rx="4" />
        <rect x="10" y="64" width="112" height="192" />
        <rect x="10" y="112" width="40" height="96" />
        <circle cx="84" cy="160" r="3" fill="rgba(196, 181, 253, 0.45)" stroke="none" />
        <path d="M 122 126 A 48 48 0 0 1 122 194" />
        <path d="M 490 100 A 60 60 0 0 0 490 220" />
      </g>
    </svg>
  );
}

interface PitchNodeProps {
  player: PositionedPlayer;
  side: 'home' | 'away';
  left: number;
  top: number;
  selected: boolean;
  compact?: boolean;
  onSelect: () => void;
}

function PitchNode({ player, side, left, top, selected, compact = false, onSelect }: PitchNodeProps) {
  const isGk = player.line === 'GK';
  const circleGradient = isGk
    ? 'from-[#f5dfa2] via-[#e2bd62] to-[#b58424] text-[#1a0d2e]'
    : side === 'home'
      ? 'from-[#9f7aea] via-[#7c3aed] to-[#4c1d95] text-white'
      : 'from-[#e879f9] via-[#a21caf] to-[#581c87] text-white';

  const chipStyle = player.verified
    ? 'bg-[#e8c87a] text-[#190c30] border-[#fef3c7]/60'
    : 'bg-[#2b1754] text-[#e9d5ff] border-[#a78bfa]/50';

  const shortPos = posChipLabel(player);

  return (
    <button
      type="button"
      onClick={onSelect}
      title={`${player.no ? `#${player.no} ` : ''}${player.name} · ${player.pos === 'TBD' ? player.role : player.pos}`}
      style={{ left: `${left}%`, top: `${top}%` }}
      className={`group absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center focus:outline-none ${
        selected ? 'z-30 scale-110' : 'z-10 hover:z-30 hover:scale-105'
      } transition-transform duration-150`}
    >
      <div className="relative">
        <span
          className={`grid place-items-center rounded-full border-2 bg-gradient-to-br font-[var(--font-num)] font-extrabold shadow-[0_6px_16px_rgba(6,2,18,0.65)] ${circleGradient} ${
            selected
              ? 'border-[#f5dfa2] ring-4 ring-[#e8c87a]/35'
              : 'border-white/85 group-hover:border-[#f5dfa2]'
          } ${compact ? 'h-8 w-8 text-[12px]' : 'h-9 w-9 text-[13px] lg:h-10 lg:w-10 lg:text-[14px]'}`}
        >
          {player.no || '–'}
        </span>

        {/* Flashscore-style corner badge (real position code instead of fake rating) */}
        <span
          className={`absolute -right-3.5 -top-1 rounded-[4px] border px-1 py-[1px] font-[var(--font-num)] text-[8.5px] font-extrabold leading-tight tracking-[0.02em] shadow-[0_2px_6px_rgba(0,0,0,0.5)] lg:text-[9px] ${chipStyle}`}
        >
          {shortPos}
        </span>

        {/* Tiny left indicator when verified or off-role */}
        {player.offRole ? (
          <span
            aria-label="Playing out of listed role"
            className="absolute -left-2 -top-0.5 h-2.5 w-2.5 rounded-full border border-[#120826] bg-[#fbbf24] shadow"
          />
        ) : player.verified ? (
          <span
            aria-label="Verified position"
            className="absolute -left-2 -top-0.5 h-2.5 w-2.5 rounded-full border border-[#120826] bg-[#a78bfa] shadow"
          />
        ) : null}
      </div>

      {/* Flashscore-style dark nameplate */}
      <span
        className={`mt-1 flex max-w-[96px] items-center gap-1 rounded-[4px] border px-1.5 py-[1.5px] leading-none shadow-[0_3px_10px_rgba(0,0,0,0.6)] lg:max-w-[112px] ${
          selected
            ? 'border-[#e8c87a]/70 bg-[#1e0f3d]/98'
            : 'border-[rgba(196,181,253,0.28)] bg-[#0f0620]/94'
        }`}
      >
        <span className="font-[var(--font-num)] text-[9px] font-bold text-[#c4b5fd]">
          {player.no || '–'}
        </span>
        <span className="truncate text-[9.5px] font-bold text-[#f6f2ff] lg:text-[10px]">
          {shortPlayerName(player.name)}
        </span>
      </span>
    </button>
  );
}

export function MatchSheetModal({
  match,
  tab,
  onChangeTab,
  onClose,
  teamByCode,
  squads,
}: MatchSheetModalProps) {
  const [selectedPitchPlayer, setSelectedPitchPlayer] = useState<{
    player: PositionedPlayer;
    side: 'home' | 'away';
    clubName: string;
    code: string;
  } | null>(null);
  const [squadClubFilter, setSquadClubFilter] = useState<'both' | 'home' | 'away'>('both');
  const [squadQuery, setSquadQuery] = useState('');

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const homeSquad = squads?.teams[match.homeCode];
  const awaySquad = squads?.teams[match.awayCode];
  const homeTeam = teamByCode[match.homeCode];
  const awayTeam = teamByCode[match.awayCode];

  const homePitchPlayers = useMemo(
    () => (homeSquad ? resolvePitchCoordinates(homeSquad.xi) : []),
    [homeSquad]
  );
  const awayPitchPlayers = useMemo(
    () => (awaySquad ? resolvePitchCoordinates(awaySquad.xi) : []),
    [awaySquad]
  );

  const homeXiKeys = useMemo(
    () => new Set((homeSquad?.xi ?? []).map(playerKey)),
    [homeSquad]
  );
  const awayXiKeys = useMemo(
    () => new Set((awaySquad?.xi ?? []).map(playerKey)),
    [awaySquad]
  );

  const homeSubs = useMemo(
    () => (homeSquad ? homeSquad.players.filter((p) => !homeXiKeys.has(playerKey(p))) : []),
    [homeSquad, homeXiKeys]
  );
  const awaySubs = useMemo(
    () => (awaySquad ? awaySquad.players.filter((p) => !awayXiKeys.has(playerKey(p))) : []),
    [awaySquad, awayXiKeys]
  );

  const homeXiVerified = homeSquad ? homeSquad.xi.filter((p) => p.verified).length : 0;
  const awayXiVerified = awaySquad ? awaySquad.xi.filter((p) => p.verified).length : 0;

  const renderLineupListColumn = (
    side: 'home' | 'away',
    code: string,
    team: Team | undefined,
    squad: typeof homeSquad,
    subs: SquadPlayer[]
  ) => {
    const accentBar = side === 'home' ? 'bg-[#8b5cf6]' : 'bg-[#c026d3]';

    if (!squad) {
      return (
        <div className="rounded-[12px] border border-[rgba(178,143,255,0.16)] bg-[rgba(16,8,34,0.65)] p-4 text-[12px] text-[#9a8bb8]">
          Lineup data unavailable for this club.
        </div>
      );
    }

    return (
      <div className="overflow-hidden rounded-[12px] border border-[rgba(178,143,255,0.18)] bg-[rgba(16,8,34,0.65)]">
        {/* Club header strip */}
        <div className="flex items-center justify-between gap-2 border-b border-[rgba(178,143,255,0.16)] bg-[#1e103c]/80 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`h-5 w-1 shrink-0 rounded-full ${accentBar}`} />
            <ClubBadge code={code} team={team} size="xs" />
            <strong className="truncate text-[13px] font-extrabold text-[#f6f2ff]">
              {team?.name ?? squad.club}
            </strong>
          </div>
          <span className="shrink-0 rounded-[5px] border border-[rgba(232,200,122,0.3)] bg-[rgba(232,200,122,0.12)] px-2 py-0.5 font-[var(--font-num)] text-[12px] font-bold tracking-[0.05em] text-[#e8c87a]">
            {squad.formation}
          </span>
        </div>

        {/* Starting XI rows */}
        <div className="bg-[rgba(45,23,87,0.36)] px-3.5 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#d8c8ff]">
          Starting XI ({squad.xi.length})
        </div>
        <div className="divide-y divide-[rgba(178,143,255,0.1)]">
          {squad.xi.map((p, idx) => (
            <div
              key={`${p.name}-${idx}`}
              className="flex items-center gap-2.5 px-3.5 py-2 text-[12px] transition hover:bg-[#7c3aed]/12"
            >
              <span className="w-6 shrink-0 text-center font-[var(--font-num)] text-[12px] font-bold text-[#e8c87a]">
                {p.no || '–'}
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold text-[#f6f2ff]">{p.name}</span>
              <span className="hidden text-[10px] text-[#9a8bb8] sm:inline">{p.role}</span>
              <span
                className={`rounded-[4px] border px-1.5 py-[1px] font-[var(--font-num)] text-[9.5px] font-extrabold tracking-[0.04em] ${
                  p.verified
                    ? 'border-[rgba(232,200,122,0.35)] bg-[rgba(232,200,122,0.15)] text-[#e8c87a]'
                    : 'border-[rgba(178,143,255,0.2)] bg-[rgba(139,92,246,0.1)] text-[#b1a3cc]'
                }`}
              >
                {posChipLabel(p)}
              </span>
            </div>
          ))}
        </div>

        {/* Substitutes / Bench rows */}
        {subs.length > 0 && (
          <>
            <div className="border-t border-[rgba(178,143,255,0.16)] bg-[rgba(45,23,87,0.36)] px-3.5 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#c4b5fd]">
              Substitutes &amp; squad ({subs.length})
            </div>
            <div className="divide-y divide-[rgba(178,143,255,0.08)]">
              {subs.map((p, idx) => (
                <div
                  key={`sub-${p.name}-${idx}`}
                  className="flex items-center gap-2.5 px-3.5 py-1.5 text-[11.5px] transition hover:bg-[#7c3aed]/10"
                >
                  <span className="w-6 shrink-0 text-center font-[var(--font-num)] text-[11px] font-semibold text-[#b1a3cc]">
                    {p.no || '–'}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[#e9e1f9]">{p.name}</span>
                  <span
                    className={`rounded-[4px] border px-1.5 py-[1px] font-[var(--font-num)] text-[9px] font-bold tracking-[0.04em] ${
                      p.verified
                        ? 'border-[rgba(232,200,122,0.28)] bg-[rgba(232,200,122,0.1)] text-[#e8c87a]'
                        : 'border-[rgba(178,143,255,0.15)] bg-[rgba(139,92,246,0.07)] text-[#9a8bb8]'
                    }`}
                  >
                    {p.pos}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Coach row */}
        <div className="flex items-center justify-between gap-2 border-t border-[rgba(178,143,255,0.18)] bg-[#1f103d]/90 px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">
            <UserCheck className="h-3.5 w-3.5 text-[#e8c87a]" />
            Coach
          </span>
          <strong className="text-right text-[12.5px] font-bold text-[#f6f2ff]">
            {squad.coach || '—'}
          </strong>
        </div>

        {squad.notes && (
          <div className="border-t border-[rgba(178,143,255,0.1)] bg-[rgba(10,5,22,0.5)] px-3.5 py-2 text-[10.5px] leading-[1.45] text-[#9a8bb8]">
            {squad.notes}
          </div>
        )}
      </div>
    );
  };

  const renderSquadTable = (
    code: string,
    team: Team | undefined,
    squad: typeof homeSquad,
    xiKeys: Set<string>,
    side: 'home' | 'away'
  ) => {
    if (!squad) {
      return (
        <div className="rounded-[12px] border border-[rgba(178,143,255,0.16)] bg-[rgba(16,8,34,0.65)] p-4 text-[12px] text-[#9a8bb8]">
          Squad data unavailable for this club.
        </div>
      );
    }

    const q = squadQuery.trim().toLowerCase();
    const filteredPlayers = q
      ? squad.players.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.no || '').toLowerCase().includes(q) ||
            (p.pos || '').toLowerCase().includes(q) ||
            (p.role || '').toLowerCase().includes(q)
        )
      : squad.players;

    const verifiedCount = squad.players.filter((p) => p.verified).length;
    const accentRing = side === 'home' ? 'from-[#8b5cf6] to-[#4c1d95]' : 'from-[#c026d3] to-[#581c87]';

    return (
      <div className="overflow-hidden rounded-[12px] border border-[rgba(178,143,255,0.2)] bg-[rgba(15,7,32,0.78)]">
        {/* Club Banner + Coach Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(178,143,255,0.18)] bg-[linear-gradient(120deg,rgba(46,22,92,0.92),rgba(24,11,50,0.92))] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <ClubBadge code={code} team={team} size="md" />
            <div className="min-w-0">
              <strong className="block truncate font-[var(--font-display)] text-[17px] font-extrabold tracking-[0.01em] text-[#f6f2ff]">
                {team?.name ?? squad.club}
              </strong>
              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#b8a5de]">
                <span>{squad.playerCount} players</span>
                <span>·</span>
                <span className="font-[var(--font-num)] font-bold text-[#e8c87a]">
                  {squad.formation}
                </span>
                <span>·</span>
                <span>{verifiedCount} verified positions</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-[9px] border border-[rgba(196,181,253,0.24)] bg-[rgba(12,6,26,0.6)] px-3 py-1.5">
            <UserCheck className="h-4 w-4 shrink-0 text-[#e8c87a]" />
            <div className="leading-tight">
              <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#a78bfa]">
                Head coach
              </span>
              <strong className="block text-[12.5px] font-bold text-[#f6f2ff]">
                {squad.coach || '—'}
              </strong>
            </div>
          </div>
        </div>

        {/* Flashscore-style position groups */}
        {ROLE_GROUPS.map(({ key, label }) => {
          const players = filteredPlayers.filter((p) => p.role === key);
          if (!players.length) return null;

          return (
            <div key={key}>
              <div className="flex items-center justify-between px-4 pb-1.5 pt-4">
                <h3 className="font-[var(--font-display)] text-[16px] font-extrabold tracking-[0.02em] text-[#f6f2ff]">
                  {label}
                </h3>
                <span className="rounded-full border border-[rgba(196,181,253,0.22)] bg-[rgba(139,92,246,0.14)] px-2 py-0.5 font-[var(--font-num)] text-[11px] font-bold text-[#d8c8ff]">
                  {players.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[380px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[rgba(46,24,90,0.72)] text-[10px] font-bold uppercase tracking-[0.1em] text-[#b8a5de]">
                      <th className="w-12 py-2 pl-4 pr-2 text-center">#</th>
                      <th className="px-2 py-2">Name</th>
                      <th className="px-2 py-2 text-center">
                        <span className="inline-flex items-center gap-1" title="Position code">
                          <Shirt className="h-3 w-3 text-[#c4b5fd]" />
                          Pos
                        </span>
                      </th>
                      <th className="px-2 py-2 text-center">Lineup</th>
                      <th className="py-2 pl-2 pr-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(178,143,255,0.1)]">
                    {players.map((p, idx) => {
                      const isStarter = xiKeys.has(playerKey(p));
                      const initials = p.name
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() ?? '')
                        .join('');

                      return (
                        <tr
                          key={`${p.name}-${p.no}-${idx}`}
                          className="text-[12.5px] transition-colors hover:bg-[rgba(139,92,246,0.14)]"
                        >
                          <td className="py-2.5 pl-4 pr-2 text-center font-[var(--font-num)] text-[13px] font-extrabold tabular-nums text-[#f6f2ff]">
                            {p.no || '–'}
                          </td>
                          <td className="px-2 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[9.5px] font-extrabold text-white shadow ${accentRing}`}
                              >
                                {initials || '•'}
                              </span>
                              <span className="font-semibold text-[#f6f2ff]">{p.name}</span>
                            </div>
                          </td>
                          <td className="px-2 py-2.5 text-center">
                            <span
                              className={`inline-block min-w-[38px] rounded-[4px] border px-1.5 py-0.5 text-center font-[var(--font-num)] text-[10px] font-extrabold tracking-[0.04em] ${
                                p.verified
                                  ? 'border-[rgba(232,200,122,0.38)] bg-[rgba(232,200,122,0.16)] text-[#e8c87a]'
                                  : 'border-[rgba(178,143,255,0.18)] bg-[rgba(139,92,246,0.08)] text-[#9a8bb8]'
                              }`}
                            >
                              {p.pos}
                            </span>
                          </td>
                          <td className="px-2 py-2.5 text-center">
                            {isStarter ? (
                              <span className="inline-flex items-center rounded-[4px] border border-[rgba(167,139,250,0.4)] bg-[rgba(124,58,237,0.28)] px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.06em] text-[#ede9fe]">
                                XI
                              </span>
                            ) : (
                              <span className="text-[10.5px] font-medium text-[#8b7aa8]">Squad</span>
                            )}
                          </td>
                          <td className="py-2.5 pl-2 pr-4 text-right">
                            {p.verified ? (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#e8c87a]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Verified</span>
                              </span>
                            ) : (
                              <span className="text-[10.5px] text-[#8b7aa8]">Role only</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {filteredPlayers.length === 0 && (
          <div className="px-4 py-8 text-center text-[12.5px] text-[#9a8bb8]">
            No players matched &ldquo;{squadQuery}&rdquo;.
          </div>
        )}

        <div className="mt-2 border-t border-[rgba(178,143,255,0.14)] bg-[rgba(10,5,22,0.55)] px-4 py-2.5 text-[10.5px] leading-[1.45] text-[#9a8bb8]">
          {verifiedCount} of {squad.playerCount} players have a verified detailed position code;
          &ldquo;TBD&rdquo; retains the published broad squad role.
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[rgba(7,3,16,0.85)] p-0 backdrop-blur-md sm:grid sm:place-items-center sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="matchModalTitle"
        className="animate-sheet-up flex max-h-[94dvh] w-full max-w-[1180px] flex-col overflow-hidden rounded-t-[24px] border border-[rgba(167,139,250,0.34)] bg-[linear-gradient(160deg,#1a0d38_0%,#110824_52%,#0c051a_100%)] shadow-[0_30px_90px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.03)_inset] sm:max-h-[min(93vh,980px)] sm:rounded-[18px]"
      >
        {/* Top Match Scoreboard Header */}
        <div className="relative border-b border-[rgba(178,143,255,0.18)] bg-[radial-gradient(circle_at_50%_-20%,rgba(139,92,246,0.28),transparent_65%)] px-4 pb-3.5 pt-4 sm:px-6 sm:pt-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close team sheets"
            className="absolute right-3 top-3 grid h-10 w-10 cursor-pointer place-items-center rounded-xl border border-[rgba(178,143,255,0.22)] bg-[rgba(14,8,28,0.82)] text-[#f6f2ff] transition hover:border-[rgba(232,200,122,0.55)] hover:text-[#e8c87a] active:scale-95 sm:right-4 sm:top-4 sm:h-[34px] sm:w-[34px] sm:rounded-[9px]"
          >
            <X className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
          </button>

          <div
            id="matchModalTitle"
            className="pr-10 text-center text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#e8c87a] sm:text-left"
          >
            ROUND {formatRoundLabel(match.round)} · {longDate(match.date)} · {match.kickoff}
          </div>

          <div className="my-2.5 flex flex-wrap items-center justify-center gap-2.5 pr-0 font-[var(--font-display)] text-[clamp(18px,2.5vw,26px)] font-extrabold tracking-[-0.01em] text-[#f6f2ff] sm:justify-start sm:gap-3.5 sm:pr-10">
            <ClubBadge code={match.homeCode} team={homeTeam} size="md" />
            <span>{match.home}</span>
            <span className="rounded-md border border-[rgba(196,181,253,0.26)] bg-[rgba(139,92,246,0.16)] px-2 py-0.5 font-[var(--font-num)] text-[13px] font-bold tracking-[0.1em] text-[#e8c87a]">
              VS
            </span>
            <span>{match.away}</span>
            <ClubBadge code={match.awayCode} team={awayTeam} size="md" />
          </div>

          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11.5px] text-[#b8a5de] sm:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#a78bfa]" />
              {match.stadium} · {match.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#a78bfa]" />
              Ref: {match.referee}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(178,143,255,0.16)] bg-[rgba(14,7,30,0.65)] px-4 pt-2 sm:px-6"
        >
          <div className="flex gap-1.5">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'xi'}
              onClick={() => onChangeTab('xi')}
              className={`cursor-pointer border-b-2 px-3.5 py-2.5 text-[12px] font-bold transition ${
                tab === 'xi'
                  ? 'border-[#e8c87a] text-[#e8c87a]'
                  : 'border-transparent text-[#b1a3cc] hover:text-[#f6f2ff]'
              }`}
            >
              Lineups · formation · coach
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'squads'}
              onClick={() => onChangeTab('squads')}
              className={`cursor-pointer border-b-2 px-3.5 py-2.5 text-[12px] font-bold transition ${
                tab === 'squads'
                  ? 'border-[#e8c87a] text-[#e8c87a]'
                  : 'border-transparent text-[#b1a3cc] hover:text-[#f6f2ff]'
              }`}
            >
              Players &amp; coach
            </button>
          </div>

          <span className="hidden pb-2 text-[10.5px] font-medium text-[#9a8bb8] md:inline">
            Projected pre-season sheets · click any player on the pitch for details
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="thin-scrollbar overflow-y-auto p-3.5 sm:px-6 sm:py-5">
          {tab === 'xi' ? (
            <div className="space-y-4">
              {/* Flashscore-style Formation Header Strip */}
              <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[rgba(178,143,255,0.2)] bg-[rgba(30,15,62,0.78)] px-3.5 py-2.5 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <ClubBadge code={match.homeCode} team={homeTeam} size="sm" />
                  <span className="hidden truncate text-[13px] font-extrabold text-[#f6f2ff] sm:inline">
                    {match.home}
                  </span>
                  <span className="rounded-[6px] bg-[#7c3aed] px-2 py-0.5 font-[var(--font-num)] text-[14px] font-extrabold tracking-[0.06em] text-white shadow">
                    {homeSquad?.formation ?? '—'}
                  </span>
                </div>

                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#c4b5fd]">
                  Projected Lineups
                </span>

                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="rounded-[6px] bg-[#a21caf] px-2 py-0.5 font-[var(--font-num)] text-[14px] font-extrabold tracking-[0.06em] text-white shadow">
                    {awaySquad?.formation ?? '—'}
                  </span>
                  <span className="hidden truncate text-[13px] font-extrabold text-[#f6f2ff] sm:inline">
                    {match.away}
                  </span>
                  <ClubBadge code={match.awayCode} team={awayTeam} size="sm" />
                </div>
              </div>

              {/* Desktop / Tablet: Full Horizontal Side-by-Side Pitch (Flashscore style) */}
              <div className="relative hidden aspect-[16/8.6] w-full overflow-hidden rounded-[14px] border border-[rgba(167,139,250,0.34)] bg-[linear-gradient(180deg,#1a0c38_0%,#14092d_100%)] shadow-[0_18px_45px_rgba(4,1,12,0.55),inset_0_0_60px_rgba(124,58,237,0.14)] md:block">
                <FullPitchSvg />

                {/* Top Center Subtle League Mark (replaces external branding) */}
                <div className="pointer-events-none absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[rgba(196,181,253,0.2)] bg-[rgba(16,7,36,0.72)] px-2.5 py-1 opacity-85 backdrop-blur-sm">
                  <BotolaCrest className="h-4 w-3.5" />
                  <span className="font-[var(--font-display)] text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#d8c8ff]">
                    Botola Pro
                  </span>
                </div>

                {/* Top-Left & Top-Right Corner Chips (Flashscore avg-rating badge layout with real data) */}
                {homeSquad && (
                  <div className="absolute left-5 top-5 z-20 flex items-center gap-1 rounded-[6px] border border-[#c4b5fd]/40 bg-[#120826]/88 p-0.5 shadow-lg">
                    <span className="rounded-[4px] bg-[#7c3aed] px-2 py-0.5 font-[var(--font-num)] text-[12px] font-extrabold text-white">
                      {homeSquad.formation}
                    </span>
                    <span className="px-2 py-0.5 font-[var(--font-num)] text-[11px] font-bold text-[#e9d5ff]">
                      {homeXiVerified}/11 ✓
                    </span>
                  </div>
                )}

                {awaySquad && (
                  <div className="absolute right-5 top-5 z-20 flex items-center gap-1 rounded-[6px] border border-[#f0abfc]/35 bg-[#120826]/88 p-0.5 shadow-lg">
                    <span className="px-2 py-0.5 font-[var(--font-num)] text-[11px] font-bold text-[#f5d0fe]">
                      {awayXiVerified}/11 ✓
                    </span>
                    <span className="rounded-[4px] bg-[#a21caf] px-2 py-0.5 font-[var(--font-num)] text-[12px] font-extrabold text-white">
                      {awaySquad.formation}
                    </span>
                  </div>
                )}

                {/* Home Starting XI (Left Half) */}
                {homePitchPlayers.map((p, idx) => {
                  const pos = mapToFullPitch(p, 'home');
                  const isSelected =
                    selectedPitchPlayer?.side === 'home' &&
                    selectedPitchPlayer.player.name === p.name &&
                    selectedPitchPlayer.player.no === p.no;
                  return (
                    <PitchNode
                      key={`h-${p.name}-${idx}`}
                      player={p}
                      side="home"
                      left={pos.left}
                      top={pos.top}
                      selected={isSelected}
                      onSelect={() =>
                        setSelectedPitchPlayer({
                          player: p,
                          side: 'home',
                          clubName: homeTeam?.name ?? match.home,
                          code: match.homeCode,
                        })
                      }
                    />
                  );
                })}

                {/* Away Starting XI (Right Half, Mirrored) */}
                {awayPitchPlayers.map((p, idx) => {
                  const pos = mapToFullPitch(p, 'away');
                  const isSelected =
                    selectedPitchPlayer?.side === 'away' &&
                    selectedPitchPlayer.player.name === p.name &&
                    selectedPitchPlayer.player.no === p.no;
                  return (
                    <PitchNode
                      key={`a-${p.name}-${idx}`}
                      player={p}
                      side="away"
                      left={pos.left}
                      top={pos.top}
                      selected={isSelected}
                      onSelect={() =>
                        setSelectedPitchPlayer({
                          player: p,
                          side: 'away',
                          clubName: awayTeam?.name ?? match.away,
                          code: match.awayCode,
                        })
                      }
                    />
                  );
                })}
              </div>

              {/* Mobile: Stacked Half-Pitches so all 22 names stay legible */}
              <div className="space-y-3 md:hidden">
                {[
                  {
                    side: 'home' as const,
                    code: match.homeCode,
                    team: homeTeam,
                    squad: homeSquad,
                    players: homePitchPlayers,
                    verified: homeXiVerified,
                  },
                  {
                    side: 'away' as const,
                    code: match.awayCode,
                    team: awayTeam,
                    squad: awaySquad,
                    players: awayPitchPlayers,
                    verified: awayXiVerified,
                  },
                ].map(({ side, code, team, squad, players, verified }) => (
                  <div
                    key={side}
                    className="relative aspect-[1.45/1] w-full overflow-hidden rounded-[12px] border border-[rgba(167,139,250,0.32)] bg-[linear-gradient(180deg,#1a0c38_0%,#14092d_100%)]"
                  >
                    <HalfPitchSvg mirrored={side === 'away'} />
                    <div
                      className={`absolute top-2.5 z-20 flex items-center gap-1.5 rounded-[6px] border border-[rgba(196,181,253,0.3)] bg-[#120826]/88 px-2 py-0.5 text-[10.5px] font-bold text-[#f6f2ff] ${
                        side === 'home' ? 'left-2.5' : 'right-2.5'
                      }`}
                    >
                      <span>{code}</span>
                      <span className="font-[var(--font-num)] text-[#e8c87a]">
                        {squad?.formation}
                      </span>
                      <span className="text-[#c4b5fd]">{verified}/11</span>
                    </div>
                    {players.map((p, idx) => {
                      const left = side === 'home' ? p.px : 100 - p.px;
                      const top = side === 'home' ? p.py : 100 - p.py;
                      const clampedLeft = Math.max(9, Math.min(91, left));
                      const clampedTop = Math.max(20, Math.min(86, top));
                      const isSelected =
                        selectedPitchPlayer?.side === side &&
                        selectedPitchPlayer.player.name === p.name &&
                        selectedPitchPlayer.player.no === p.no;
                      return (
                        <PitchNode
                          key={`${side}-m-${p.name}-${idx}`}
                          player={p}
                          side={side}
                          left={clampedLeft}
                          top={clampedTop}
                          compact
                          selected={isSelected}
                          onSelect={() =>
                            setSelectedPitchPlayer({
                              player: p,
                              side,
                              clubName: team?.name ?? code,
                              code,
                            })
                          }
                        />
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Legend + Interactive Selected Player Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(18,9,38,0.72)] px-3.5 py-2 text-[11px] text-[#b8a5de]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#9f7aea] to-[#4c1d95]" />
                    {match.home}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#e879f9] to-[#581c87]" />
                    {match.away}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#f5dfa2] to-[#b58424]" />
                    GK
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="rounded-[3px] bg-[#e8c87a] px-1 py-[0.5px] font-[var(--font-num)] text-[8.5px] font-extrabold text-[#190c30]">
                      POS
                    </span>
                    Verified code
                  </span>
                </div>

                {selectedPitchPlayer ? (
                  <div className="flex flex-wrap items-center gap-2 rounded-[7px] border border-[rgba(232,200,122,0.34)] bg-[rgba(46,24,90,0.8)] px-2.5 py-1 text-[11.5px] text-[#f6f2ff]">
                    <ClubBadge
                      code={selectedPitchPlayer.code}
                      team={teamByCode[selectedPitchPlayer.code]}
                      size="xs"
                    />
                    <span className="font-[var(--font-num)] font-bold text-[#e8c87a]">
                      #{selectedPitchPlayer.player.no || '–'}
                    </span>
                    <strong className="font-bold">{selectedPitchPlayer.player.name}</strong>
                    <span className="text-[#c4b5fd]">
                      · {selectedPitchPlayer.player.role}
                      {selectedPitchPlayer.player.pos !== 'TBD'
                        ? ` (${selectedPitchPlayer.player.pos})`
                        : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedPitchPlayer(null)}
                      aria-label="Clear selected player"
                      className="ml-1 cursor-pointer text-[#b8a5de] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-[10.5px] text-[#8b7aa8]">
                    Select a player marker to inspect full details
                  </span>
                )}
              </div>

              {/* Starting XI, Substitutes & Coaches Breakdown */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {renderLineupListColumn('home', match.homeCode, homeTeam, homeSquad, homeSubs)}
                {renderLineupListColumn('away', match.awayCode, awayTeam, awaySquad, awaySubs)}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Club Switcher & Search Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[rgba(178,143,255,0.2)] bg-[rgba(28,14,58,0.75)] p-2.5 sm:px-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSquadClubFilter('both')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[11.5px] font-bold transition ${
                      squadClubFilter === 'both'
                        ? 'bg-[#7c3aed] text-white shadow'
                        : 'bg-[rgba(139,92,246,0.12)] text-[#c4b5fd] hover:bg-[rgba(139,92,246,0.22)] hover:text-white'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    Both clubs
                  </button>
                  <button
                    type="button"
                    onClick={() => setSquadClubFilter('home')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[11.5px] font-bold transition ${
                      squadClubFilter === 'home'
                        ? 'bg-[#7c3aed] text-white shadow'
                        : 'bg-[rgba(139,92,246,0.12)] text-[#c4b5fd] hover:bg-[rgba(139,92,246,0.22)] hover:text-white'
                    }`}
                  >
                    <ClubBadge code={match.homeCode} team={homeTeam} size="xs" />
                    <span>{match.home}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSquadClubFilter('away')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[11.5px] font-bold transition ${
                      squadClubFilter === 'away'
                        ? 'bg-[#a21caf] text-white shadow'
                        : 'bg-[rgba(192,38,211,0.12)] text-[#f0abfc] hover:bg-[rgba(192,38,211,0.22)] hover:text-white'
                    }`}
                  >
                    <ClubBadge code={match.awayCode} team={awayTeam} size="xs" />
                    <span>{match.away}</span>
                  </button>
                </div>

                <label className="relative min-w-[200px] flex-1 sm:max-w-[260px]">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a78bfa]" />
                  <input
                    type="search"
                    value={squadQuery}
                    onChange={(e) => setSquadQuery(e.target.value)}
                    placeholder="Filter name, #, position…"
                    className="w-full rounded-[8px] border border-[rgba(178,143,255,0.22)] bg-[rgba(12,6,26,0.75)] py-1.5 pl-8 pr-3 text-[12px] text-[#f6f2ff] placeholder-[#8b7aa8] focus:border-[#a78bfa] focus:outline-none"
                  />
                </label>
              </div>

              {/* Flashscore-style Squad Tables */}
              <div
                className={
                  squadClubFilter === 'both'
                    ? 'grid grid-cols-1 gap-4 xl:grid-cols-2'
                    : 'grid grid-cols-1 gap-4'
                }
              >
                {(squadClubFilter === 'both' || squadClubFilter === 'home') &&
                  renderSquadTable(match.homeCode, homeTeam, homeSquad, homeXiKeys, 'home')}
                {(squadClubFilter === 'both' || squadClubFilter === 'away') &&
                  renderSquadTable(match.awayCode, awayTeam, awaySquad, awayXiKeys, 'away')}
              </div>
            </div>
          )}
        </div>

        {/* Footer disclaimer */}
        <div className="border-t border-[rgba(178,143,255,0.16)] bg-[rgba(10,5,22,0.7)] px-4 py-2.5 text-[10.5px] text-[#9a8bb8] sm:px-6">
          Coaches &amp; squads from{' '}
          {squads?.meta.sourceFile || '2026/27 club directory'} (
          {squads?.meta.snapshot || '2026/27 snapshot'}, {squads?.meta.players || 0} players).
          Projected XI and formations are illustrative planning views — not official 2027/28 match
          sheets.
        </div>
      </div>
    </div>
  );
}
