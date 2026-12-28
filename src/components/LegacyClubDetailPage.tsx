import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  MapPin,
  Search,
  Shirt,
  Target,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  CLUB_HERITAGE_PROFILES,
  ClubHeritageProfile,
} from '../data/botolaClubHeritage';
import { LEGACY_CHAMPIONS } from '../data/botolaLegacy';
import { SquadPlayer, SquadsData, Team, XiPlayer } from '../types/botola';
import { resolvePitchCoordinates, shortPlayerName } from '../utils/format';
import { ClubBadge } from './BrandAssets';

interface LegacyClubDetailPageProps {
  club: ClubHeritageProfile;
  team?: Team;
  teamByCode: Record<string, Team>;
  squads: SquadsData | null;
  onBack: () => void;
  onSelectClub: (code: string) => void;
  onOpenClubSheet?: (clubCode: string) => void;
}

type PositionedPlayer = XiPlayer & { px: number; py: number };
type SquadTab = 'formation' | 'squad' | 'subs';

const ROLE_GROUPS: Array<{ key: string; label: string }> = [
  { key: 'Goalkeeper', label: 'Goalkeepers' },
  { key: 'Defender', label: 'Defenders' },
  { key: 'Midfielder', label: 'Midfielders' },
  { key: 'Attacker', label: 'Attackers' },
];

function playerKey(p: Pick<SquadPlayer, 'no' | 'name'>): string {
  return `${p.no || ''}|${p.name.trim().toLowerCase()}`;
}

function posShortLabel(p: Pick<SquadPlayer, 'pos' | 'role'>): string {
  if (p.pos && p.pos !== 'TBD') return p.pos;
  const r = (p.role || '').toUpperCase();
  if (r.startsWith('GOAL')) return 'GK';
  if (r.startsWith('DEF')) return 'DEF';
  if (r.startsWith('MID')) return 'MID';
  if (r.startsWith('ATT') || r.startsWith('FWD')) return 'FWD';
  return 'TBD';
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(124, 58, 237, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Picks a vibrant primary & secondary club color from the verified swatches
 * (avoiding pure white/near-black as the dominant gradient glow so every club
 * blends richly with Botola's purple #4C1D95 and violet #7C3AED).
 */
function getClubTheme(club: ClubHeritageProfile) {
  const vibrant = club.swatches.filter((hex) => {
    const h = hex.toLowerCase();
    return h !== '#ffffff' && h !== '#fff' && h !== '#111827' && h !== '#000000';
  });
  const primary = vibrant[0] ?? '#7C3AED';
  const secondary = vibrant[1] ?? club.swatches.find((h) => h.toLowerCase() !== primary.toLowerCase()) ?? '#A78BFA';
  const isLightSecondary = secondary.toLowerCase() === '#ffffff' || secondary.toLowerCase() === '#eab308';
  const badgeText = primary.toLowerCase() === '#eab308' || primary.toLowerCase() === '#ca8a04' ? '#1a0e2e' : '#FFFFFF';
  return { primary, secondary, isLightSecondary, badgeText };
}

function TacticalPitchSvg({ clubColor }: { clubColor: string }) {
  const gradId = `legacyPitchGlow-${clubColor.replace('#', '')}`;
  return (
    <svg
      viewBox="0 0 800 520"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor={clubColor} stopOpacity="0.28" />
          <stop offset="52%" stopColor="#7C3AED" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#14092d" stopOpacity="0.06" />
        </radialGradient>
      </defs>
      <g opacity="0.18">
        <rect x="0" y="0" width="80" height="520" fill="#2e1758" />
        <rect x="160" y="0" width="80" height="520" fill="#2e1758" />
        <rect x="320" y="0" width="80" height="520" fill="#2e1758" />
        <rect x="480" y="0" width="80" height="520" fill="#2e1758" />
        <rect x="640" y="0" width="80" height="520" fill="#2e1758" />
      </g>
      <rect x="0" y="0" width="800" height="520" fill={`url(#${gradId})`} />
      <g fill="none" stroke="rgba(221, 214, 254, 0.36)" strokeWidth="2.1">
        <rect x="14" y="14" width="772" height="492" rx="6" />
        <rect x="14" y="112" width="162" height="296" />
        <rect x="14" y="182" width="58" height="156" />
        <circle cx="118" cy="260" r="3.5" fill="rgba(233, 213, 255, 0.55)" stroke="none" />
        <path d="M 176 210 A 64 64 0 0 1 176 310" />
        <line x1="786" y1="14" x2="786" y2="506" />
        <path d="M 786 180 A 80 80 0 0 0 786 340" />
        <circle cx="786" cy="260" r="4" fill="rgba(233, 213, 255, 0.55)" stroke="none" />
        <path d="M 14 30 A 16 16 0 0 0 30 14" />
        <path d="M 14 490 A 16 16 0 0 1 30 506" />
      </g>
    </svg>
  );
}

export function LegacyClubDetailPage({
  club,
  team,
  teamByCode,
  squads,
  onBack,
  onSelectClub,
  onOpenClubSheet,
}: LegacyClubDetailPageProps) {
  const [squadTab, setSquadTab] = useState<SquadTab>('formation');
  const [playerQuery, setPlayerQuery] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState<PositionedPlayer | null>(null);

  useEffect(() => {
    setSelectedPlayer(null);
    setPlayerQuery('');
    setSquadTab('formation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [club.code]);

  const theme = useMemo(() => getClubTheme(club), [club]);
  const squad = squads?.teams[club.code];
  const pitchPlayers = useMemo(
    () => (squad ? resolvePitchCoordinates(squad.xi) : []),
    [squad],
  );
  const xiKeys = useMemo(
    () => new Set((squad?.xi ?? []).map(playerKey)),
    [squad],
  );
  const subs = useMemo(
    () => (squad ? squad.players.filter((p) => !xiKeys.has(playerKey(p))) : []),
    [squad, xiKeys],
  );

  const botolaTrophy = club.trophies.find((t) => t.competition.includes('Botola'));
  const botolaTitlesCount = botolaTrophy?.count ?? '0';
  const championSeasons = useMemo(
    () => LEGACY_CHAMPIONS.filter((c) => c.code === club.code),
    [club.code],
  );

  const clubIdx = CLUB_HERITAGE_PROFILES.findIndex((c) => c.code === club.code);
  const prevClub =
    CLUB_HERITAGE_PROFILES[(clubIdx - 1 + CLUB_HERITAGE_PROFILES.length) % CLUB_HERITAGE_PROFILES.length];
  const nextClub = CLUB_HERITAGE_PROFILES[(clubIdx + 1) % CLUB_HERITAGE_PROFILES.length];

  const displayedSquadList = useMemo(() => {
    const base = squadTab === 'subs' ? subs : squad?.players ?? [];
    const q = playerQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.no || '').toLowerCase().includes(q) ||
        (p.pos || '').toLowerCase().includes(q) ||
        (p.role || '').toLowerCase().includes(q),
    );
  }, [squadTab, subs, squad, playerQuery]);

  const heroGradient = `radial-gradient(ellipse 68% 85% at 12% 18%, ${hexToRgba(theme.primary, 0.56)}, transparent 62%), radial-gradient(ellipse 64% 80% at 88% 12%, rgba(124, 58, 237, 0.54), transparent 60%), radial-gradient(ellipse 60% 70% at 72% 96%, rgba(76, 29, 149, 0.72), transparent 64%), linear-gradient(135deg, #100720 0%, ${hexToRgba(theme.primary, 0.28)} 36%, #241046 72%, #110722 100%)`;

  const cardSurfaceStyle = {
    background: `linear-gradient(160deg, rgba(24, 12, 48, 0.92) 0%, ${hexToRgba(theme.primary, 0.1)} 55%, rgba(16, 8, 34, 0.94) 100%)`,
    borderColor: hexToRgba(theme.primary, 0.3),
  };

  return (
    <div
      className="relative pb-20"
      style={{
        background: `radial-gradient(ellipse 75% 42% at 8% 0%, ${hexToRgba(theme.primary, 0.2)}, transparent 60%), radial-gradient(ellipse 68% 44% at 94% 12%, rgba(124, 58, 237, 0.22), transparent 62%), radial-gradient(ellipse 60% 45% at 50% 65%, rgba(76, 29, 149, 0.18), transparent 68%), linear-gradient(180deg, #0d0718 0%, #120922 50%, #0b0615 100%)`,
      }}
    >
      {/* Club-Color × Purple × Violet Full-Width Hero */}
      <section className="relative overflow-hidden border-b border-[rgba(196,181,253,0.2)] pb-10 pt-6 sm:pb-12 sm:pt-8">
        <img
          src={club.bannerImage}
          alt={`${club.fullName} stadium atmosphere`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-32"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: heroGradient }}
          aria-hidden="true"
        />
        <div className="zellige-pattern pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
        {/* Blended Club × Purple × Violet top ribbon */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{
            background: `linear-gradient(90deg, ${theme.primary} 0%, ${theme.secondary} 32%, #7C3AED 68%, #4C1D95 100%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
          {/* Top Navigation Row: Back + 16-Club Quick Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border border-white/25 bg-[rgba(13,7,24,0.68)] px-4 text-[12.5px] font-semibold text-[#f6f2ff] backdrop-blur-md transition hover:border-[#e8c87a] hover:text-[#e8c87a]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Botola Legacy</span>
            </button>

            <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#e9d5ff]">
              <span className="flex items-center gap-1">
                {club.swatches.map((hex) => (
                  <span
                    key={hex}
                    className="h-3 w-3 rounded-full border border-white/40"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </span>
              <span>{club.colorsLabel}</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span>Purple &amp; Violet Edition</span>
            </div>
          </div>

          {/* Horizontal 16-Club Switcher */}
          <div
            className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1"
            aria-label="Switch Botola Pro club"
          >
            {CLUB_HERITAGE_PROFILES.map((c) => {
              const active = c.code === club.code;
              const ct = getClubTheme(c);
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => onSelectClub(c.code)}
                  style={
                    active
                      ? {
                          background: `linear-gradient(135deg, ${hexToRgba(ct.primary, 0.85)} 0%, rgba(124,58,237,0.92) 100%)`,
                          borderColor: 'rgba(255,255,255,0.55)',
                        }
                      : undefined
                  }
                  className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-2.5 py-1.5 text-[11.5px] font-bold transition ${
                    active
                      ? 'text-white shadow-lg'
                      : 'border-white/15 bg-[rgba(13,7,24,0.55)] text-[#d8c8ff] hover:border-white/35 hover:text-white'
                  }`}
                >
                  <ClubBadge code={c.code} team={teamByCode[c.code]} size="xs" />
                  <span>{c.code === 'AS FAR' ? 'AS FAR' : c.shortName}</span>
                </button>
              );
            })}
          </div>

          {/* Main Club Hero Identity */}
          <div className="mt-7 grid grid-cols-1 items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
              <div
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border p-2.5 shadow-2xl backdrop-blur-md sm:h-28 sm:w-28"
                style={{
                  background: `linear-gradient(145deg, rgba(255,255,255,0.16), ${hexToRgba(theme.primary, 0.25)})`,
                  borderColor: hexToRgba(theme.primary, 0.55),
                }}
              >
                <ClubBadge code={club.code} team={team} size="xl" />
              </div>

              <div className="min-w-0">
                <div className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#f5dfa2]">
                  {club.nickname}
                </div>
                <h1 className="mt-1 font-[var(--font-display)] text-[clamp(30px,5.2vw,56px)] font-extrabold leading-[1.02] tracking-[-0.03em] text-white">
                  {club.fullName}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#ede9fe]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#c4b5fd]" />
                    {club.city}
                  </span>
                  <span aria-hidden="true" className="text-white/40">
                    ·
                  </span>
                  <span>{club.stadium}</span>
                  <span aria-hidden="true" className="text-white/40">
                    ·
                  </span>
                  <span>Est. {club.founded}</span>
                </div>
              </div>
            </div>

            {onOpenClubSheet && (
              <button
                type="button"
                onClick={() => onOpenClubSheet(club.code)}
                className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 rounded-xl border border-white/25 bg-[rgba(13,7,24,0.6)] px-4 text-[12.5px] font-semibold text-white backdrop-blur-md transition hover:border-[#e8c87a] hover:text-[#e8c87a]"
              >
                <Users className="h-4 w-4 text-[#c4b5fd]" />
                <span>Open Fixture Squad Modal</span>
              </button>
            )}
          </div>

          {/* 4-Column Verified KPI Strip */}
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div
              className="relative overflow-hidden rounded-2xl border p-4 backdrop-blur-md sm:p-5"
              style={cardSurfaceStyle}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, ${theme.primary}, #7C3AED)` }}
              />
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#d8c8ff]">
                <Trophy className="h-3.5 w-3.5 text-[#e8c87a]" />
                <span>Botola Titles Won</span>
              </div>
              <div className="mt-2 font-[var(--font-num)] text-[42px] font-extrabold leading-none tabular-nums text-[#f5dfa2] sm:text-[50px]">
                {botolaTitlesCount}
              </div>
              <div className="mt-1 text-[11.5px] text-[#cbbde4]">
                {botolaTrophy?.years || 'Seeking first top-flight title'}
              </div>
            </div>

            <div
              className="relative overflow-hidden rounded-2xl border p-4 backdrop-blur-md sm:p-5"
              style={cardSurfaceStyle}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, #7C3AED, ${theme.primary})` }}
              />
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#d8c8ff]">
                <Target className="h-3.5 w-3.5 text-[#c4b5fd]" />
                <span>Goals in Botola</span>
              </div>
              <div className="mt-2 font-[var(--font-num)] text-[30px] font-extrabold leading-none tracking-tight text-white sm:text-[36px]">
                No unified ledger
              </div>
              <div className="mt-1.5 text-[11.5px] text-[#cbbde4]">
                FRMF tracks goals season-by-season since 1956/57
              </div>
            </div>

            <div
              className="relative overflow-hidden rounded-2xl border p-4 backdrop-blur-md sm:p-5"
              style={cardSurfaceStyle}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, ${theme.primary}, #A855F7)` }}
              />
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#d8c8ff]">
                <Shirt className="h-3.5 w-3.5 text-[#c4b5fd]" />
                <span>Team Formation</span>
              </div>
              <div className="mt-2 font-[var(--font-num)] text-[42px] font-extrabold leading-none tabular-nums text-white sm:text-[50px]">
                {squad?.formation ?? 'TBC'}
              </div>
              <div className="mt-1 truncate text-[11.5px] text-[#cbbde4]">
                {squad?.coach ? `Coach: ${squad.coach}` : '2027/28 tactical shape'}
              </div>
            </div>

            <div
              className="relative overflow-hidden rounded-2xl border p-4 backdrop-blur-md sm:p-5"
              style={cardSurfaceStyle}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, #A855F7, ${theme.primary})` }}
              />
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#d8c8ff]">
                <Calendar className="h-3.5 w-3.5 text-[#c4b5fd]" />
                <span>Founded</span>
              </div>
              <div className="mt-2 font-[var(--font-num)] text-[42px] font-extrabold leading-none tabular-nums text-white sm:text-[50px]">
                {club.founded}
              </div>
              <div className="mt-1 truncate text-[11.5px] text-[#cbbde4]">
                {club.foundedNote || `${squad?.playerCount ?? 0} squad players listed`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <div className="mx-auto mt-10 w-[min(1240px,calc(100%-24px))] space-y-10 sm:w-[min(1240px,calc(100%-48px))] sm:space-y-12">
        {/* SECTION 1: Full Team Formation & Squad */}
        <section className="rounded-3xl border p-5 sm:p-7" style={cardSurfaceStyle}>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(196,181,253,0.16)] pb-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd]">
                <Shirt className="h-3.5 w-3.5" style={{ color: theme.primary }} />
                <span>2027/28 Tactical Setup &amp; Roster</span>
              </div>
              <h2 className="mt-1 font-[var(--font-display)] text-[clamp(24px,3.2vw,34px)] font-extrabold text-white">
                Team Formation &amp; Full Squad
              </h2>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-[rgba(11,5,24,0.75)] p-1">
              {(
                [
                  { id: 'formation', label: 'Starting XI Pitch' },
                  { id: 'squad', label: `Full Squad (${squad?.players.length ?? 0})` },
                  { id: 'subs', label: `Substitutes (${subs.length})` },
                ] as Array<{ id: SquadTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSquadTab(t.id)}
                  style={
                    squadTab === t.id
                      ? {
                          background: `linear-gradient(135deg, ${theme.primary}, #7C3AED)`,
                        }
                      : undefined
                  }
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[12px] font-semibold transition ${
                    squadTab === t.id
                      ? 'text-white shadow-sm'
                      : 'text-[#cbbde4] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {!squad ? (
            <div className="mt-6 rounded-2xl border border-white/12 bg-[rgba(11,5,24,0.55)] p-8 text-center text-sm text-[#cbbde4]">
              2027/28 squad and formation data for {club.fullName} is still loading or unavailable.
            </div>
          ) : squadTab === 'formation' ? (
            <div className="mt-6 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1.45fr_0.75fr]">
              {/* Interactive Tactical Pitch */}
              <div
                className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-[rgba(221,214,254,0.28)] shadow-2xl sm:aspect-[16/10]"
                style={{
                  background: `linear-gradient(135deg, #120826 0%, ${hexToRgba(theme.primary, 0.24)} 48%, #211044 100%)`,
                }}
              >
                <TacticalPitchSvg clubColor={theme.primary} />

                {/* Formation label watermark-free corner badge */}
                <div className="absolute left-3.5 top-3.5 z-10 rounded-lg border border-white/25 bg-[rgba(11,5,24,0.72)] px-3 py-1 backdrop-blur-md">
                  <span className="font-[var(--font-num)] text-[18px] font-extrabold tracking-wide text-white">
                    {squad.formation}
                  </span>
                </div>

                {/* Pitch Player Nodes */}
                {pitchPlayers.map((p) => {
                  const isSel = selectedPlayer && playerKey(selectedPlayer) === playerKey(p);
                  return (
                    <button
                      key={playerKey(p)}
                      type="button"
                      onClick={() => setSelectedPlayer(p)}
                      style={{
                        left: `${p.px}%`,
                        top: `${p.py}%`,
                      }}
                      className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center focus:outline-none"
                      aria-label={`${p.name}, ${posShortLabel(p)}, jersey ${p.no || 'TBC'}`}
                    >
                      <span
                        style={{
                          background: isSel
                            ? 'linear-gradient(135deg, #f5dfa2, #e8c87a)'
                            : `linear-gradient(135deg, ${theme.primary}, #6D28D9)`,
                          color: isSel ? '#1a0e2e' : theme.badgeText,
                          borderColor: isSel ? '#FFFFFF' : 'rgba(255,255,255,0.7)',
                        }}
                        className={`grid h-9 w-9 place-items-center rounded-full border-2 font-[var(--font-num)] text-[15px] font-extrabold shadow-lg transition-transform duration-150 group-hover:scale-110 sm:h-11 sm:w-11 sm:text-[17px] ${
                          isSel ? 'scale-115 ring-4 ring-white/30' : ''
                        }`}
                      >
                        {p.no || '—'}
                      </span>
                      <span className="max-w-[78px] truncate rounded bg-[rgba(10,5,22,0.84)] px-1.5 py-0.5 text-[10px] font-bold leading-tight text-white shadow sm:max-w-[104px] sm:text-[11px]">
                        {shortPlayerName(p.name)}
                      </span>
                      <span className="hidden text-[9px] font-bold uppercase tracking-wider text-[#e9d5ff] drop-shadow sm:block">
                        {posShortLabel(p)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Tactical Details & Selected Player Card */}
              <div className="flex flex-col justify-between gap-4">
                <div className="space-y-3 rounded-2xl border border-white/14 bg-[rgba(11,5,24,0.68)] p-5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd]">
                    Technical Staff &amp; Balance
                  </div>
                  <div className="flex items-center gap-3 border-b border-white/12 pb-3">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"
                      style={{ background: `linear-gradient(135deg, ${theme.primary}, #7C3AED)` }}
                    >
                      <UserCheck className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#cbbde4]">Head Coach</div>
                      <div className="truncate font-[var(--font-display)] text-[16px] font-bold text-white">
                        {squad.coach || 'To be confirmed'}
                      </div>
                    </div>
                  </div>
                  <dl className="divide-y divide-white/10 text-[13px]">
                    <div className="flex justify-between py-2">
                      <dt className="text-[#b8a5de]">Formation</dt>
                      <dd className="font-[var(--font-num)] text-[18px] font-extrabold tabular-nums text-white">
                        {squad.formation}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-[#b8a5de]">Starting XI</dt>
                      <dd className="font-semibold tabular-nums text-white">{squad.xi.length} players</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-[#b8a5de]">Substitutes</dt>
                      <dd className="font-semibold tabular-nums text-white">{subs.length} players</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-[#b8a5de]">Total Squad</dt>
                      <dd className="font-semibold tabular-nums text-white">
                        {squad.playerCount} players
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Selected Player Detail Inspector */}
                <div className="rounded-2xl border border-white/14 bg-[rgba(11,5,24,0.68)] p-5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd]">
                    Player Inspector
                  </div>
                  {selectedPlayer ? (
                    <div className="mt-3 flex items-center gap-3.5">
                      <span
                        className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/30 font-[var(--font-num)] text-[26px] font-extrabold shadow-md"
                        style={{
                          background: `linear-gradient(135deg, ${theme.primary}, #7C3AED)`,
                          color: theme.badgeText,
                        }}
                      >
                        {selectedPlayer.no || '—'}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-[var(--font-display)] text-[17px] font-extrabold text-white">
                          {selectedPlayer.name}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#d8c8ff]">
                          {posShortLabel(selectedPlayer)} · {selectedPlayer.role}
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>
                            {selectedPlayer.verified
                              ? 'Verified position'
                              : 'Squad snapshot listing'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-[12.5px] leading-relaxed text-[#b8a5de]">
                      Tap any player shirt on the tactical pitch to inspect their jersey number,
                      position, and role.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c4b5fd]" />
                  <input
                    type="search"
                    value={playerQuery}
                    onChange={(e) => setPlayerQuery(e.target.value)}
                    placeholder="Search player, number, position…"
                    className="min-h-[42px] w-full rounded-xl border border-white/20 bg-[rgba(11,5,24,0.82)] py-2 pl-9 pr-3 text-[13px] text-white placeholder-[#9a8bb8] focus:border-[#c4b5fd] focus:outline-none"
                  />
                </label>
                <span className="text-[12px] text-[#cbbde4]">
                  Showing {displayedSquadList.length} players
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {ROLE_GROUPS.map((group) => {
                  const list = displayedSquadList.filter((p) => p.role === group.key);
                  if (list.length === 0) return null;
                  return (
                    <div
                      key={group.key}
                      className="rounded-2xl border border-white/12 bg-[rgba(11,5,24,0.6)] p-4"
                    >
                      <h3 className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2 font-[var(--font-display)] text-[15px] font-bold text-white">
                        <span>{group.label}</span>
                        <span className="font-[var(--font-num)] text-[16px] tabular-nums text-[#c4b5fd]">
                          {list.length}
                        </span>
                      </h3>
                      <div className="space-y-1.5">
                        {list.map((p) => {
                          const isStarter = xiKeys.has(playerKey(p));
                          return (
                            <div
                              key={playerKey(p)}
                              className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-[13px] hover:bg-white/5"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className="grid h-7 w-7 shrink-0 place-items-center rounded-md font-[var(--font-num)] text-[14px] font-extrabold"
                                  style={{
                                    background: isStarter
                                      ? `linear-gradient(135deg, ${theme.primary}, #7C3AED)`
                                      : 'rgba(255,255,255,0.08)',
                                    color: isStarter ? theme.badgeText : '#e9d5ff',
                                  }}
                                >
                                  {p.no || '—'}
                                </span>
                                <span className="truncate font-semibold text-white">{p.name}</span>
                              </div>
                              <div className="flex shrink-0 items-center gap-2 text-[11px] text-[#c4b5fd]">
                                {isStarter && (
                                  <span className="font-bold text-[#f5dfa2]">XI</span>
                                )}
                                <span className="font-mono font-semibold">{posShortLabel(p)}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: Club Story in Botola & Botola Championships Won */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl border p-5 sm:p-7" style={cardSurfaceStyle}>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd]">
              <BookOpen className="h-3.5 w-3.5" style={{ color: theme.primary }} />
              <span>Club Heritage Narrative</span>
            </div>
            <h2 className="mt-1 font-[var(--font-display)] text-[clamp(24px,3vw,32px)] font-extrabold text-white">
              {club.shortName}’s Story in Botola
            </h2>
            <p className="mt-3 text-[15px] leading-[1.75] text-[#ede9fe]">{club.history}</p>

            {/* Milestones */}
            <div className="mt-7 border-t border-white/12 pt-5">
              <h3 className="flex items-center gap-2 font-[var(--font-display)] text-[18px] font-bold text-white">
                <Calendar className="h-4 w-4 text-[#e8c87a]" />
                <span>Historical Milestones</span>
              </h3>
              <div className="mt-3 divide-y divide-white/10">
                {club.milestones.map((m) => (
                  <div
                    key={`${m.year}-${m.detail}`}
                    className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4"
                  >
                    <span className="w-32 shrink-0 font-[var(--font-num)] text-[17px] font-extrabold text-[#f5dfa2]">
                      {m.year}
                    </span>
                    <span className="text-[13.5px] leading-relaxed text-[#e9d5ff]">{m.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Verified Trophies & Botola Winning Seasons */}
          <section className="flex flex-col gap-6">
            <div className="rounded-3xl border p-5 sm:p-6" style={cardSurfaceStyle}>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e8c87a]">
                <Trophy className="h-3.5 w-3.5" />
                <span>Honours &amp; Titles</span>
              </div>
              <h2 className="mt-1 font-[var(--font-display)] text-[22px] font-extrabold text-white">
                Verified Trophy Cabinet
              </h2>
              <div className="mt-4 space-y-2.5">
                {club.trophies.map((t) => (
                  <div
                    key={t.competition}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/14 bg-[rgba(11,5,24,0.62)] px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold text-white">{t.competition}</div>
                      {t.years && <div className="text-[11px] text-[#cbbde4]">{t.years}</div>}
                    </div>
                    <span className="shrink-0 font-[var(--font-num)] text-[28px] font-extrabold leading-none tabular-nums text-[#f5dfa2]">
                      {t.count}
                    </span>
                  </div>
                ))}
              </div>

              {/* Championship-winning seasons from LEGACY_CHAMPIONS */}
              <div className="mt-5 border-t border-white/12 pt-4">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">
                  <span>Championship Seasons (Archive)</span>
                  <span className="font-[var(--font-num)] text-[14px] text-[#f5dfa2]">
                    {championSeasons.length} listed
                  </span>
                </div>
                {championSeasons.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {championSeasons.map((cs) => (
                      <span
                        key={cs.season}
                        className="rounded-md border border-white/18 bg-[rgba(124,58,237,0.22)] px-2 py-1 font-mono text-[11px] font-semibold tabular-nums text-white"
                      >
                        {cs.season}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-[12px] text-[#cbbde4]">
                    No post-independence Botola championship recorded in the 1956/57–2025/26 archive.
                  </p>
                )}
              </div>
            </div>

            {/* Transparent Goals Note */}
            <div className="rounded-2xl border border-white/14 bg-[rgba(11,5,24,0.68)] p-5">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#c4b5fd]" />
                <div>
                  <h3 className="text-[12.5px] font-bold text-white">
                    About All-Time Botola Goals
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#cbbde4]">
                    The FRMF does not publish a single unified cumulative goals-scored total across
                    all 70 post-independence seasons (1956/57–2025/26). To keep this archive 100%
                    verified, no goal totals have been invented or estimated.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* SECTION 3: Legends, Coaches & Memorable Matches */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border p-5" style={cardSurfaceStyle}>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e8c87a]">
              <Award className="h-3.5 w-3.5" />
              <span>Legendary Players</span>
            </div>
            <ul className="mt-3 space-y-2 text-[13px] text-[#ede9fe]">
              {club.legends.map((l) => (
                <li key={l} className="leading-snug">
                  · {l}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border p-5" style={cardSurfaceStyle}>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e8c87a]">
              <UserCheck className="h-3.5 w-3.5" />
              <span>Famous Coaches</span>
            </div>
            <ul className="mt-3 space-y-2 text-[13px] text-[#ede9fe]">
              {club.coaches.map((c) => (
                <li key={c} className="leading-snug">
                  · {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border p-5" style={cardSurfaceStyle}>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e8c87a]">
              <Trophy className="h-3.5 w-3.5" />
              <span>Memorable Matches</span>
            </div>
            <ul className="mt-3 space-y-2 text-[13px] text-[#ede9fe]">
              {club.memorableMatches.map((m) => (
                <li key={m} className="leading-snug">
                  · {m}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Footer Source + Prev / Next Club Navigation */}
        <div className="flex flex-col gap-4 border-t border-white/14 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[11.5px] text-[#a799c4]">{club.sourceNote}</div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectClub(prevClub.code)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/18 bg-[rgba(11,5,24,0.68)] px-3.5 text-[12.5px] font-semibold text-[#ede9fe] transition hover:border-[#c4b5fd] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="truncate">{prevClub.shortName}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectClub(nextClub.code)}
              style={{
                background: `linear-gradient(135deg, ${hexToRgba(theme.primary, 0.85)}, #7C3AED)`,
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 px-3.5 text-[12.5px] font-semibold text-white shadow-md transition hover:brightness-110"
            >
              <span className="truncate">{nextClub.shortName}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Secondary Back CTA */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-[13px] font-semibold text-[#ede9fe] transition hover:border-[#e8c87a] hover:text-[#e8c87a]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All 16 Botola Pro Clubs</span>
          </button>
        </div>
      </div>
    </div>
  );
}
