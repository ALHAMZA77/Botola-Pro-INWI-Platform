import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  LayoutGrid,
  MapPin,
  Search,
  Shirt,
  UserCheck,
  X,
} from 'lucide-react';
import { SquadPlayer, SquadsData, Team, XiPlayer } from '../types/botola';
import { resolvePitchCoordinates, shortPlayerName } from '../utils/format';
import { BotolaCrest, ClubBadge } from './BrandAssets';

export type ClubModalTab = 'formation' | 'players' | 'all';

interface ClubSquadModalProps {
  teams: Team[];
  squads: SquadsData | null;
  selectedClubCode: string;
  initialTab?: ClubModalTab;
  onSelectClubCode: (code: string) => void;
  onSelectClubFixtures: (clubName: string) => void;
  onClose: () => void;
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

function SinglePitchSvg() {
  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <g opacity="0.22">
        <rect x="0" y="0" width="80" height="500" fill="#2d1757" />
        <rect x="160" y="0" width="80" height="500" fill="#2d1757" />
        <rect x="320" y="0" width="80" height="500" fill="#2d1757" />
        <rect x="480" y="0" width="80" height="500" fill="#2d1757" />
        <rect x="640" y="0" width="80" height="500" fill="#2d1757" />
      </g>
      <defs>
        <radialGradient id="clubPitchGlow" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#14092d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="800" height="500" fill="url(#clubPitchGlow)" />
      <g fill="none" stroke="rgba(196, 181, 253, 0.34)" strokeWidth="2.2">
        <rect x="14" y="14" width="772" height="472" rx="5" />
        <rect x="14" y="106" width="160" height="288" />
        <rect x="14" y="176" width="56" height="148" />
        <circle cx="118" cy="250" r="3.5" fill="rgba(196, 181, 253, 0.45)" stroke="none" />
        <path d="M 174 202 A 64 64 0 0 1 174 298" />
        <line x1="786" y1="14" x2="786" y2="486" />
        <path d="M 786 172 A 78 78 0 0 0 786 328" />
        <circle cx="786" cy="250" r="4" fill="rgba(196, 181, 253, 0.45)" stroke="none" />
        <path d="M 14 30 A 16 16 0 0 0 30 14" />
        <path d="M 14 470 A 16 16 0 0 1 30 486" />
      </g>
    </svg>
  );
}

export function ClubSquadModal({
  teams,
  squads,
  selectedClubCode,
  initialTab = 'formation',
  onSelectClubCode,
  onSelectClubFixtures,
  onClose,
}: ClubSquadModalProps) {
  const [tab, setTab] = useState<ClubModalTab>(initialTab);
  const [query, setQuery] = useState('');
  const [allQuery, setAllQuery] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState<PositionedPlayer | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSelectedPlayer(null);
    setQuery('');
  }, [selectedClubCode]);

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

  const team = useMemo(
    () => teams.find((t) => t.code === selectedClubCode) ?? teams[0],
    [teams, selectedClubCode]
  );
  const squad = team ? squads?.teams[team.code] : undefined;

  const pitchPlayers = useMemo(
    () => (squad ? resolvePitchCoordinates(squad.xi) : []),
    [squad]
  );

  const xiKeys = useMemo(
    () => new Set((squad?.xi ?? []).map(playerKey)),
    [squad]
  );

  const subs = useMemo(
    () => (squad ? squad.players.filter((p) => !xiKeys.has(playerKey(p))) : []),
    [squad, xiKeys]
  );

  const verifiedCount = squad ? squad.players.filter((p) => p.verified).length : 0;
  const xiVerifiedCount = squad ? squad.xi.filter((p) => p.verified).length : 0;

  const filteredPlayers = useMemo(() => {
    if (!squad) return [];
    const q = query.trim().toLowerCase();
    if (!q) return squad.players;
    return squad.players.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.no || '').toLowerCase().includes(q) ||
        (p.pos || '').toLowerCase().includes(q) ||
        (p.role || '').toLowerCase().includes(q)
    );
  }, [squad, query]);

  const filteredAllTeams = useMemo(() => {
    const q = allQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((t) => {
      const sq = squads?.teams[t.code];
      return (
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        (sq?.coach || '').toLowerCase().includes(q) ||
        (sq?.formation || '').toLowerCase().includes(q)
      );
    });
  }, [teams, squads, allQuery]);

  if (!team) return null;

  const isUcl = team.competition === 'CAF Champions League';
  const isCup = team.competition === 'CAF Confederation Cup';
  const compBadgeClass = isUcl
    ? 'border-[rgba(232,200,122,0.4)] bg-[rgba(232,200,122,0.14)] text-[#e8c87a]'
    : isCup
      ? 'border-[rgba(240,171,252,0.38)] bg-[rgba(192,38,211,0.16)] text-[#f0abfc]'
      : 'border-[rgba(196,181,253,0.28)] bg-[rgba(139,92,246,0.14)] text-[#d8c8ff]';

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
        aria-labelledby="clubModalTitle"
        className="animate-sheet-up flex max-h-[94dvh] w-full max-w-[1180px] flex-col overflow-hidden rounded-t-[24px] border border-[rgba(167,139,250,0.34)] bg-[linear-gradient(160deg,#1a0d38_0%,#110824_52%,#0c051a_100%)] shadow-[0_30px_90px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.03)_inset] sm:max-h-[min(93vh,980px)] sm:rounded-[18px]"
      >
        {/* All 16 Clubs Quick Switcher Strip */}
        <div className="flex items-center gap-2 border-b border-[rgba(178,143,255,0.16)] bg-[rgba(11,5,24,0.85)] px-3 py-2 sm:px-5">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition ${
              tab === 'all'
                ? 'border-[#e8c87a]/60 bg-[#7c3aed] text-white'
                : 'border-[rgba(178,143,255,0.22)] bg-[rgba(139,92,246,0.12)] text-[#d8c8ff] hover:border-[#a78bfa]'
            }`}
          >
            <LayoutGrid className="h-3 w-3" />
            <span>All 16</span>
          </button>

          <div className="thin-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
            {teams.map((t) => {
              const active = t.code === team.code && tab !== 'all';
              return (
                <button
                  key={t.code}
                  type="button"
                  onClick={() => {
                    onSelectClubCode(t.code);
                    if (tab === 'all') setTab('formation');
                  }}
                  title={`${t.name}${squads?.teams[t.code]?.formation ? ` · ${squads.teams[t.code].formation}` : ''}`}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'border-[#e8c87a]/70 bg-[linear-gradient(135deg,#7c3aed,#5b21b6)] text-white shadow-[0_4px_14px_rgba(124,58,237,0.4)]'
                      : 'border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.6)] text-[#c4b5fd] hover:border-[#a78bfa] hover:text-white'
                  }`}
                >
                  <ClubBadge code={t.code} team={t} size="xs" />
                  <span className="whitespace-nowrap">{t.code}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close club page"
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-[rgba(178,143,255,0.22)] bg-[rgba(14,8,28,0.82)] text-[#f6f2ff] transition hover:border-[rgba(232,200,122,0.55)] hover:text-[#e8c87a] active:scale-95 sm:h-8 sm:w-8 sm:rounded-[8px]"
          >
            <X className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
          </button>
        </div>

        {/* Selected Club Hero Banner (hidden when browsing All 16 grid) */}
        {tab !== 'all' ? (
          <div className="border-b border-[rgba(178,143,255,0.18)] bg-[radial-gradient(circle_at_80%_0%,rgba(192,38,211,0.2),transparent_55%),radial-gradient(circle_at_15%_10%,rgba(124,58,237,0.28),transparent_60%)] px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                <ClubBadge code={team.code} team={team} size="xl" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] ${compBadgeClass}`}
                    >
                      {team.competition}
                    </span>
                    <span className="text-[11px] font-medium text-[#b8a5de]">{team.city}</span>
                  </div>
                  <h2
                    id="clubModalTitle"
                    className="mt-1 truncate font-[var(--font-display)] text-[clamp(22px,3vw,32px)] font-extrabold leading-tight text-[#f6f2ff]"
                  >
                    {team.name}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[#b8a5de]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#a78bfa]" />
                      {team.stadium}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {squad && (
                  <>
                    <div className="rounded-[10px] border border-[rgba(232,200,122,0.34)] bg-[rgba(232,200,122,0.1)] px-3 py-1.5 text-center">
                      <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#d8c8ff]">
                        Formation
                      </span>
                      <strong className="font-[var(--font-num)] text-[19px] font-extrabold leading-tight text-[#e8c87a]">
                        {squad.formation}
                      </strong>
                    </div>

                    <div className="flex items-center gap-2 rounded-[10px] border border-[rgba(196,181,253,0.24)] bg-[rgba(12,6,26,0.6)] px-3 py-1.5">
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
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectClubFixtures(team.name);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[rgba(233,213,255,0.28)] bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] px-3.5 py-2.5 text-[12px] font-semibold text-white shadow-[0_8px_20px_rgba(109,40,217,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(139,92,246,0.48)]"
                >
                  <span>Fixtures</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="border-b border-[rgba(178,143,255,0.18)] bg-[radial-gradient(circle_at_50%_0%,rgba(124,58,237,0.26),transparent_65%)] px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BotolaCrest className="h-11 w-9 shrink-0" />
                <div>
                  <h2
                    id="clubModalTitle"
                    className="font-[var(--font-display)] text-[clamp(22px,2.8vw,28px)] font-extrabold leading-tight text-[#f6f2ff]"
                  >
                    All 16 Clubs — Formations, Players &amp; Coaches
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#b8a5de]">
                    Select any club to inspect its tactical pitch formation, starting XI, full
                    squad, and head coach.
                  </p>
                </div>
              </div>

              <label className="relative min-w-[210px] flex-1 sm:max-w-[270px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a78bfa]" />
                <input
                  type="search"
                  value={allQuery}
                  onChange={(e) => setAllQuery(e.target.value)}
                  placeholder="Search club, coach, formation…"
                  className="w-full rounded-[8px] border border-[rgba(178,143,255,0.24)] bg-[rgba(12,6,26,0.75)] py-1.5 pl-8 pr-3 text-[12px] text-[#f6f2ff] placeholder-[#8b7aa8] focus:border-[#a78bfa] focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div
          role="tablist"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(178,143,255,0.16)] bg-[rgba(14,7,30,0.68)] px-4 pt-2 sm:px-6"
        >
          <div className="flex gap-1.5">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'formation'}
              onClick={() => setTab('formation')}
              className={`cursor-pointer border-b-2 px-3.5 py-2.5 text-[12px] font-bold transition ${
                tab === 'formation'
                  ? 'border-[#e8c87a] text-[#e8c87a]'
                  : 'border-transparent text-[#b1a3cc] hover:text-[#f6f2ff]'
              }`}
            >
              Formation &amp; lineup
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'players'}
              onClick={() => setTab('players')}
              className={`cursor-pointer border-b-2 px-3.5 py-2.5 text-[12px] font-bold transition ${
                tab === 'players'
                  ? 'border-[#e8c87a] text-[#e8c87a]'
                  : 'border-transparent text-[#b1a3cc] hover:text-[#f6f2ff]'
              }`}
            >
              Players &amp; coach {squad ? `(${squad.playerCount})` : ''}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'all'}
              onClick={() => setTab('all')}
              className={`cursor-pointer border-b-2 px-3.5 py-2.5 text-[12px] font-bold transition ${
                tab === 'all'
                  ? 'border-[#e8c87a] text-[#e8c87a]'
                  : 'border-transparent text-[#b1a3cc] hover:text-[#f6f2ff]'
              }`}
            >
              All 16 clubs
            </button>
          </div>

          {tab === 'players' && squad && (
            <label className="relative mb-2 min-w-[180px] sm:w-[230px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a78bfa]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter player, #, pos…"
                className="w-full rounded-[7px] border border-[rgba(178,143,255,0.22)] bg-[rgba(12,6,26,0.75)] py-1 pl-8 pr-2.5 text-[11.5px] text-[#f6f2ff] placeholder-[#8b7aa8] focus:border-[#a78bfa] focus:outline-none"
              />
            </label>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="thin-scrollbar overflow-y-auto p-3.5 sm:px-6 sm:py-5">
          {tab === 'all' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredAllTeams.map((t) => {
                const sq = squads?.teams[t.code];
                const isSelected = t.code === team.code;
                const verified = sq ? sq.players.filter((p) => p.verified).length : 0;

                return (
                  <button
                    key={t.code}
                    type="button"
                    onClick={() => {
                      onSelectClubCode(t.code);
                      setTab('formation');
                    }}
                    className={`group flex cursor-pointer flex-col rounded-[14px] border p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[rgba(232,200,122,0.55)] hover:shadow-[0_18px_40px_rgba(6,2,18,0.5)] ${
                      isSelected
                        ? 'border-[rgba(232,200,122,0.5)] bg-[linear-gradient(155deg,rgba(62,30,118,0.85),rgba(24,11,48,0.9))]'
                        : 'border-[rgba(178,143,255,0.18)] bg-[rgba(28,14,56,0.72)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ClubBadge code={t.code} team={t} size="md" />
                        <div className="min-w-0">
                          <div className="truncate font-[var(--font-display)] text-[15px] font-bold text-[#f6f2ff]">
                            {t.name}
                          </div>
                          <div className="text-[10.5px] text-[#9a8bb8]">{t.city}</div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-[6px] bg-[#7c3aed] px-2 py-0.5 font-[var(--font-num)] text-[13px] font-extrabold text-white shadow">
                        {sq?.formation ?? '—'}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 rounded-[8px] border border-[rgba(178,143,255,0.14)] bg-[rgba(12,6,26,0.55)] px-2.5 py-1.5 text-[11px]">
                      <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#e8c87a]" />
                      <span className="truncate font-semibold text-[#ede9fe]">
                        {sq?.coach || '—'}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[10.5px] text-[#b8a5de]">
                      <span>{sq?.playerCount ?? 0} players · {verified} verified</span>
                      <span className="font-bold text-[#a78bfa] transition group-hover:text-[#e8c87a]">
                        Open →
                      </span>
                    </div>
                  </button>
                );
              })}

              {filteredAllTeams.length === 0 && (
                <div className="col-span-full py-10 text-center text-[13px] text-[#9a8bb8]">
                  No clubs matched &ldquo;{allQuery}&rdquo;.
                </div>
              )}
            </div>
          ) : !squad ? (
            <div className="rounded-[12px] border border-[rgba(178,143,255,0.16)] bg-[rgba(16,8,34,0.65)] p-6 text-center text-[13px] text-[#9a8bb8]">
              Squad and formation data unavailable for {team.name}.
            </div>
          ) : tab === 'formation' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.28fr)_minmax(300px,0.72fr)]">
              {/* Left: Tactical Pitch Diagram */}
              <div className="space-y-3">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-[rgba(167,139,250,0.34)] bg-[linear-gradient(180deg,#1a0c38_0%,#14092d_100%)] shadow-[0_18px_45px_rgba(4,1,12,0.55),inset_0_0_60px_rgba(124,58,237,0.14)]">
                  <SinglePitchSvg />

                  <div className="absolute left-3.5 top-3.5 z-20 flex items-center gap-1 rounded-[6px] border border-[#c4b5fd]/40 bg-[#120826]/88 p-0.5 shadow-lg sm:left-4 sm:top-4">
                    <span className="rounded-[4px] bg-[#7c3aed] px-2 py-0.5 font-[var(--font-num)] text-[12px] font-extrabold text-white">
                      {squad.formation}
                    </span>
                    <span className="px-2 py-0.5 font-[var(--font-num)] text-[11px] font-bold text-[#e9d5ff]">
                      {xiVerifiedCount}/11 ✓
                    </span>
                  </div>

                  <div className="pointer-events-none absolute right-3.5 top-3.5 z-10 hidden items-center gap-1.5 rounded-full border border-[rgba(196,181,253,0.2)] bg-[rgba(16,7,36,0.72)] px-2.5 py-1 opacity-85 sm:flex">
                    <BotolaCrest className="h-4 w-3.5" />
                    <span className="font-[var(--font-display)] text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#d8c8ff]">
                      {team.code}
                    </span>
                  </div>

                  {pitchPlayers.map((p, idx) => {
                    const isGk = p.line === 'GK';
                    const isSelected =
                      selectedPlayer?.name === p.name && selectedPlayer?.no === p.no;
                    const circleGradient = isGk
                      ? 'from-[#f5dfa2] via-[#e2bd62] to-[#b58424] text-[#1a0d2e]'
                      : 'from-[#9f7aea] via-[#7c3aed] to-[#4c1d95] text-white';
                    const chipStyle = p.verified
                      ? 'bg-[#e8c87a] text-[#190c30] border-[#fef3c7]/60'
                      : 'bg-[#2b1754] text-[#e9d5ff] border-[#a78bfa]/50';

                    const clampedLeft = Math.max(8, Math.min(90, p.px));
                    const clampedTop = Math.max(15, Math.min(86, p.py));

                    return (
                      <button
                        key={`${p.name}-${idx}`}
                        type="button"
                        onClick={() => setSelectedPlayer(p)}
                        title={`${p.no ? `#${p.no} ` : ''}${p.name} · ${p.pos === 'TBD' ? p.role : p.pos}`}
                        style={{ left: `${clampedLeft}%`, top: `${clampedTop}%` }}
                        className={`group absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center transition-transform duration-150 focus:outline-none ${
                          isSelected ? 'z-30 scale-110' : 'z-10 hover:z-30 hover:scale-105'
                        }`}
                      >
                        <div className="relative">
                          <span
                            className={`grid h-9 w-9 place-items-center rounded-full border-2 bg-gradient-to-br font-[var(--font-num)] text-[13px] font-extrabold shadow-[0_6px_16px_rgba(6,2,18,0.65)] sm:h-10 sm:w-10 sm:text-[14px] ${circleGradient} ${
                              isSelected
                                ? 'border-[#f5dfa2] ring-4 ring-[#e8c87a]/35'
                                : 'border-white/85 group-hover:border-[#f5dfa2]'
                            }`}
                          >
                            {p.no || '–'}
                          </span>
                          <span
                            className={`absolute -right-3.5 -top-1 rounded-[4px] border px-1 py-[1px] font-[var(--font-num)] text-[8.5px] font-extrabold leading-tight shadow ${chipStyle}`}
                          >
                            {posChipLabel(p)}
                          </span>
                        </div>
                        <span
                          className={`mt-1 flex max-w-[96px] items-center gap-1 rounded-[4px] border px-1.5 py-[1.5px] leading-none shadow-[0_3px_10px_rgba(0,0,0,0.6)] sm:max-w-[116px] ${
                            isSelected
                              ? 'border-[#e8c87a]/70 bg-[#1e0f3d]/98'
                              : 'border-[rgba(196,181,253,0.28)] bg-[#0f0620]/94'
                          }`}
                        >
                          <span className="font-[var(--font-num)] text-[9px] font-bold text-[#c4b5fd]">
                            {p.no || '–'}
                          </span>
                          <span className="truncate text-[9.5px] font-bold text-[#f6f2ff] sm:text-[10.5px]">
                            {shortPlayerName(p.name)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Player Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(18,9,38,0.72)] px-3.5 py-2 text-[11px] text-[#b8a5de]">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#f5dfa2] to-[#b58424]" />
                      GK
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#9f7aea] to-[#4c1d95]" />
                      Outfield
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="rounded-[3px] bg-[#e8c87a] px-1 py-[0.5px] font-[var(--font-num)] text-[8.5px] font-extrabold text-[#190c30]">
                        POS
                      </span>
                      Verified position
                    </span>
                  </div>

                  {selectedPlayer ? (
                    <div className="flex items-center gap-2 rounded-[7px] border border-[rgba(232,200,122,0.34)] bg-[rgba(46,24,90,0.82)] px-2.5 py-1 text-[11.5px] text-[#f6f2ff]">
                      <span className="font-[var(--font-num)] font-bold text-[#e8c87a]">
                        #{selectedPlayer.no || '–'}
                      </span>
                      <strong>{selectedPlayer.name}</strong>
                      <span className="text-[#c4b5fd]">
                        · {selectedPlayer.role}
                        {selectedPlayer.pos !== 'TBD' ? ` (${selectedPlayer.pos})` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedPlayer(null)}
                        aria-label="Clear player selection"
                        className="cursor-pointer text-[#b8a5de] hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10.5px] text-[#8b7aa8]">
                      Click any player on the pitch for details
                    </span>
                  )}
                </div>

                {squad.notes && (
                  <p className="text-[11px] leading-[1.5] text-[#9a8bb8]">{squad.notes}</p>
                )}
              </div>

              {/* Right: Starting XI, Substitutes & Coach */}
              <div className="overflow-hidden rounded-[12px] border border-[rgba(178,143,255,0.2)] bg-[rgba(15,7,32,0.75)]">
                <div className="flex items-center justify-between border-b border-[rgba(178,143,255,0.16)] bg-[rgba(45,23,87,0.5)] px-3.5 py-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#e9d5ff]">
                    Starting XI ({squad.xi.length})
                  </span>
                  <span className="font-[var(--font-num)] text-[12px] font-bold text-[#e8c87a]">
                    {squad.formation}
                  </span>
                </div>
                <div className="divide-y divide-[rgba(178,143,255,0.1)]">
                  {squad.xi.map((p, idx) => (
                    <div
                      key={`${p.name}-${idx}`}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-[12px] transition hover:bg-[#7c3aed]/14"
                    >
                      <span className="w-6 shrink-0 text-center font-[var(--font-num)] text-[12px] font-bold text-[#e8c87a]">
                        {p.no || '–'}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-semibold text-[#f6f2ff]">
                        {p.name}
                      </span>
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

                {subs.length > 0 && (
                  <>
                    <div className="border-t border-[rgba(178,143,255,0.16)] bg-[rgba(45,23,87,0.42)] px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#c4b5fd]">
                      Substitutes &amp; squad ({subs.length})
                    </div>
                    <div className="thin-scrollbar max-h-[220px] divide-y divide-[rgba(178,143,255,0.08)] overflow-y-auto">
                      {subs.map((p, idx) => (
                        <div
                          key={`sub-${p.name}-${idx}`}
                          className="flex items-center gap-2.5 px-3.5 py-1.5 text-[11.5px] transition hover:bg-[#7c3aed]/10"
                        >
                          <span className="w-6 shrink-0 text-center font-[var(--font-num)] text-[11px] font-semibold text-[#b1a3cc]">
                            {p.no || '–'}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-[#e9e1f9]">{p.name}</span>
                          <span className="rounded-[4px] border border-[rgba(178,143,255,0.16)] bg-[rgba(139,92,246,0.08)] px-1.5 py-[1px] font-[var(--font-num)] text-[9px] font-bold text-[#9a8bb8]">
                            {p.pos}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between gap-2 border-t border-[rgba(178,143,255,0.18)] bg-[#1f103d]/90 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">
                    <UserCheck className="h-3.5 w-3.5 text-[#e8c87a]" />
                    Coach
                  </span>
                  <strong className="text-right text-[12.5px] font-bold text-[#f6f2ff]">
                    {squad.coach || '—'}
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            /* Flashscore-style full grouped players table */
            <div className="overflow-hidden rounded-[12px] border border-[rgba(178,143,255,0.2)] bg-[rgba(15,7,32,0.78)]">
              {ROLE_GROUPS.map(({ key, label }) => {
                const players = filteredPlayers.filter((p) => p.role === key);
                if (!players.length) return null;

                return (
                  <div key={key}>
                    <div className="flex items-center justify-between px-4 pb-1.5 pt-4">
                      <h3 className="font-[var(--font-display)] text-[17px] font-extrabold tracking-[0.02em] text-[#f6f2ff]">
                        {label}
                      </h3>
                      <span className="rounded-full border border-[rgba(196,181,253,0.22)] bg-[rgba(139,92,246,0.14)] px-2.5 py-0.5 font-[var(--font-num)] text-[11px] font-bold text-[#d8c8ff]">
                        {players.length}
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[440px] border-collapse text-left">
                        <thead>
                          <tr className="bg-[rgba(46,24,90,0.72)] text-[10px] font-bold uppercase tracking-[0.1em] text-[#b8a5de]">
                            <th className="w-12 py-2 pl-4 pr-2 text-center">#</th>
                            <th className="px-2 py-2">Name</th>
                            <th className="px-2 py-2">Role</th>
                            <th className="px-2 py-2 text-center">
                              <span className="inline-flex items-center gap-1">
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
                                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#4c1d95] text-[9.5px] font-extrabold text-white shadow">
                                      {initials || '•'}
                                    </span>
                                    <span className="font-semibold text-[#f6f2ff]">{p.name}</span>
                                  </div>
                                </td>
                                <td className="px-2 py-2.5 text-[11.5px] text-[#b8a5de]">
                                  {p.role}
                                </td>
                                <td className="px-2 py-2.5 text-center">
                                  <span
                                    className={`inline-block min-w-[40px] rounded-[4px] border px-1.5 py-0.5 text-center font-[var(--font-num)] text-[10px] font-extrabold tracking-[0.04em] ${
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
                                    <span className="text-[10.5px] font-medium text-[#8b7aa8]">
                                      Squad
                                    </span>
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
                <div className="px-4 py-10 text-center text-[12.5px] text-[#9a8bb8]">
                  No players matched &ldquo;{query}&rdquo;.
                </div>
              )}

              <div className="mt-2 border-t border-[rgba(178,143,255,0.14)] bg-[rgba(10,5,22,0.55)] px-4 py-2.5 text-[10.5px] text-[#9a8bb8]">
                {verifiedCount} of {squad.playerCount} players have a verified detailed position
                code · Head coach: <strong className="text-[#f6f2ff]">{squad.coach || '—'}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Footer disclaimer */}
        <div className="border-t border-[rgba(178,143,255,0.16)] bg-[rgba(10,5,22,0.7)] px-4 py-2.5 text-[10.5px] text-[#9a8bb8] sm:px-6">
          Coaches &amp; squads from {squads?.meta.sourceFile || '2026/27 club directory'} (
          {squads?.meta.snapshot || '2026/27 snapshot'}, {squads?.meta.players || 0} players).
          Projected XI and formations are illustrative planning views — not official 2027/28 match
          sheets.
        </div>
      </div>
    </div>
  );
}
