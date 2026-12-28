import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  FileText,
  History,
  MapPin,
  Search,
  Shield,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  CLUB_HERITAGE_PROFILES,
  ClubHeritageProfile,
  HERITAGE_TIMELINE,
  TIMELINE_CATEGORIES,
  TimelineCategory,
} from '../data/botolaClubHeritage';
import {
  LEGACY_ALL_TIME_RECORDS,
  LEGACY_CHAMPIONS,
  LEGACY_DATA_RULES,
  LEGACY_DATE_QUALIFICATIONS,
  LEGACY_ERAS,
  LEGACY_ICONS,
  LEGACY_LAYERS,
  LEGACY_PDF_URL,
  LEGACY_SOURCES,
  LEGACY_TITLE_RECORDS,
  LegacyEraKey,
} from '../data/botolaLegacy';
import { SquadsData, Team } from '../types/botola';
import { ClubBadge } from './BrandAssets';

interface BotolaLegacyViewProps {
  teamByCode: Record<string, Team>;
  squads: SquadsData | null;
  onOpenClubSheet: (clubCode: string) => void;
  onSelectClubPage: (clubCode: string) => void;
}

const KNOWN_LOGO_CODES = new Set([
  'AS FAR',
  'CODM',
  'DHJ',
  'FUS',
  'HUSA',
  'IRT',
  'KACM',
  'MAS',
  'MAT',
  'RCA',
  'RCAZ',
  'RSB',
  'USAT',
  'UTS',
  'WAC',
  'WST',
]);

function LegacyClubMark({
  code,
  team,
  size = 'sm',
}: {
  code: string;
  team?: Team;
  size?: 'xs' | 'sm' | 'md';
}) {
  if (KNOWN_LOGO_CODES.has(code)) {
    return <ClubBadge code={code} team={team} size={size} />;
  }
  const dim =
    size === 'xs'
      ? 'h-6 w-6 text-[7.5px]'
      : size === 'md'
        ? 'h-9 w-9 text-[9.5px]'
        : 'h-[26px] w-[26px] text-[8px]';
  return (
    <span
      title={code}
      className={`inline-grid shrink-0 place-items-center rounded-[7px] border border-[rgba(232,200,122,0.34)] bg-[linear-gradient(145deg,rgba(88,42,158,0.68),rgba(28,13,56,0.92))] font-[var(--font-display)] font-extrabold tracking-[0.04em] text-[#e8c87a] ${dim}`}
    >
      {code.slice(0, 4)}
    </span>
  );
}

const LEGACY_CHAPTERS = [
  { id: 'legacy-16-clubs', label: '16 Clubs Heritage' },
  { id: 'legacy-timeline', label: 'History Timeline' },
  { id: 'legacy-champions', label: '70 Champions' },
  { id: 'legacy-records', label: 'Records' },
  { id: 'legacy-icons', label: 'Icons & Coach' },
  { id: 'legacy-sources', label: 'Rules & Sources' },
];

export function BotolaLegacyView({
  teamByCode,
  onOpenClubSheet,
  onSelectClubPage,
}: BotolaLegacyViewProps) {
  const [clubQuery, setClubQuery] = useState('');
  const [activeClub, setActiveClub] = useState<ClubHeritageProfile | null>(null);
  const [timelineFilter, setTimelineFilter] = useState<'all' | TimelineCategory>('all');
  const [eraFilter, setEraFilter] = useState<'all' | 'pro' | LegacyEraKey>('all');
  const [champClubFilter, setChampClubFilter] = useState('all');
  const [championQuery, setChampionQuery] = useState('');
  const [showAllSources, setShowAllSources] = useState(false);

  useEffect(() => {
    if (!activeClub) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveClub(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeClub]);

  const filteredClubs = useMemo(() => {
    const q = clubQuery.trim().toLowerCase();
    if (!q) return CLUB_HERITAGE_PROFILES;
    return CLUB_HERITAGE_PROFILES.filter((c) =>
      `${c.fullName} ${c.shortName} ${c.code} ${c.city} ${c.stadium} ${c.founded}`.toLowerCase().includes(q),
    );
  }, [clubQuery]);

  const filteredTimeline = useMemo(() => {
    if (timelineFilter === 'all') return HERITAGE_TIMELINE;
    return HERITAGE_TIMELINE.filter((t) => t.category === timelineFilter);
  }, [timelineFilter]);

  const uniqueChampionClubs = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of LEGACY_CHAMPIONS) {
      map.set(c.champion, (map.get(c.champion) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, []);

  const filteredChampions = useMemo(() => {
    const q = championQuery.trim().toLowerCase();
    return LEGACY_CHAMPIONS.filter((item) => {
      if (eraFilter === 'pro' && !item.proEra) return false;
      if (eraFilter !== 'all' && eraFilter !== 'pro' && item.era !== eraFilter) return false;
      if (champClubFilter !== 'all' && item.champion !== champClubFilter) return false;
      if (q) {
        const hay = `${item.season} ${item.champion} ${item.code} ${item.note ?? ''} ${item.streakTag ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [eraFilter, champClubFilter, championQuery]);

  const visibleSources = showAllSources ? LEGACY_SOURCES : LEGACY_SOURCES.slice(0, 8);
  const activeEraMeta =
    eraFilter !== 'all' && eraFilter !== 'pro'
      ? LEGACY_ERAS.find((e) => e.key === eraFilter)
      : undefined;

  return (
    <div>
      {/* KPI Strip & Chapter Links */}
      <div className="mx-auto w-[min(1240px,calc(100%-24px))] pt-8 sm:w-[min(1240px,calc(100%-48px))]">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { value: '70', label: 'Completed Seasons', sub: '1956/57 – 2025/26' },
            { value: '20', label: 'League Champions', sub: 'Distinct national winners' },
            { value: '22', label: 'Wydad Botola Titles', sub: 'All-time Botola record', gold: true },
            { value: '1915/16', label: 'Earliest Season', sub: 'First recorded Morocco League' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[rgba(26,13,52,0.78)] px-4 py-4 sm:px-5 sm:py-5"
            >
              <div
                className={`font-[var(--font-num)] text-[32px] font-extrabold leading-none tabular-nums sm:text-[40px] ${
                  kpi.gold ? 'text-[#e8c87a]' : 'text-[#f6f2ff]'
                }`}
              >
                {kpi.value}
              </div>
              <div className="mt-2 text-[11px] font-bold tracking-[0.08em] text-[#d8c8ff]">
                {kpi.label}
              </div>
              <div className="mt-0.5 text-[11.5px] text-[#9a8bb8]">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Jump Links */}
        <div className="no-scrollbar mt-6 flex items-center gap-1.5 overflow-x-auto border-b border-[rgba(178,143,255,0.16)] pb-3">
          {LEGACY_CHAPTERS.map((ch) => (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className="shrink-0 whitespace-nowrap rounded-[9px] border border-[rgba(178,143,255,0.18)] bg-[rgba(26,13,52,0.7)] px-3.5 py-2 text-[12px] font-semibold text-[#d8c8ff] transition hover:border-[#e8c87a]/60 hover:text-[#e8c87a]"
            >
              {ch.label}
            </a>
          ))}
          <a
            href={LEGACY_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[9px] border border-[rgba(232,200,122,0.38)] bg-[rgba(232,200,122,0.1)] px-3.5 py-2 text-[12px] font-semibold text-[#e8c87a] transition hover:bg-[rgba(232,200,122,0.2)]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>PDF Archive</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* SECTION 1: 16 Botola Pro 2027/28 Club Historical Profiles */}
      <section id="legacy-16-clubs" className="scroll-mt-[120px] py-12 sm:py-16">
        <div className="mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#e8c87a]">
                <Shield className="h-3.5 w-3.5" />
                <span>CLUB HERITAGE ARCHIVE</span>
              </div>
              <h2 className="mt-1.5 font-[var(--font-display)] text-[clamp(28px,3.6vw,44px)] font-bold leading-[1.1] text-[#f6f2ff]">
                All 16 Botola Pro Clubs
              </h2>
              <p className="mt-1.5 max-w-[680px] text-[14px] text-[#b8a5de]">
                Verified foundation years, home grounds, honours, milestones, coaches, and club
                identities across the 2027/28 Botola Pro roster. Select any club to open its full
                historical dossier.
              </p>
            </div>

            <label className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a78bfa]" />
              <input
                type="search"
                value={clubQuery}
                onChange={(e) => setClubQuery(e.target.value)}
                placeholder="Search club, city, stadium…"
                className="min-h-[42px] w-full rounded-[11px] border border-[rgba(178,143,255,0.24)] bg-[rgba(14,7,30,0.85)] py-2 pl-9 pr-3 text-[13.5px] text-[#f6f2ff] placeholder-[#8b7aa8] focus:border-[#e8c87a] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredClubs.map((club) => {
              const leagueHonour = club.trophies.find((t) => t.competition.includes('Botola'));
              return (
                <button
                  key={club.code}
                  type="button"
                  onClick={() => onSelectClubPage(club.code)}
                  className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[rgba(22,11,44,0.82)] text-left transition duration-200 hover:-translate-y-0.5 hover:border-[rgba(232,200,122,0.52)]"
                >
                  {/* Authentic Club Identity Color Strip */}
                  <div className="flex h-1.5 w-full">
                    {club.swatches.map((hex) => (
                      <span key={hex} className="flex-1" style={{ backgroundColor: hex }} />
                    ))}
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start gap-3">
                      <ClubBadge code={club.code} team={teamByCode[club.code]} size="lg" />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-[var(--font-display)] text-[17px] font-bold leading-tight text-[#f6f2ff] transition group-hover:text-[#e8c87a]">
                          {club.shortName}
                        </h3>
                        <div className="mt-0.5 text-[11.5px] text-[#b8a5de]">
                          {club.city}
                          <span aria-hidden="true"> · </span>
                          <span className="font-[var(--font-num)] text-[13px] font-extrabold text-[#e8c87a]">
                            Est. {club.founded}
                          </span>
                        </div>
                        <div className="mt-1 truncate text-[11px] text-[#9a8bb8]">
                          {club.colorsLabel}
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 flex-1 text-[12px] leading-[1.52] text-[#cbbde4] line-clamp-3">
                      {club.history}
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-[rgba(178,143,255,0.14)] pt-2.5 text-[11px]">
                      <span className="truncate text-[#9a8bb8]">
                        {leagueHonour ? `${leagueHonour.count} Botola titles` : club.stadium}
                      </span>
                      <span className="shrink-0 font-bold text-[#e8c87a]">History →</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Date Qualification Notes */}
          <div className="mt-7 rounded-[14px] border border-[rgba(178,143,255,0.16)] bg-[rgba(18,9,36,0.7)] p-5">
            <h3 className="mb-3 text-[11.5px] font-bold tracking-[0.12em] text-[#e8c87a]">
              DATE QUALIFICATIONS &amp; VERIFICATION
            </h3>
            <ul className="space-y-2 text-[12.5px] leading-[1.55] text-[#c4b5fd]">
              {LEGACY_DATE_QUALIFICATIONS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a78bfa]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 2: Interactive Moroccan Football History Timeline */}
      <section
        id="legacy-timeline"
        className="scroll-mt-[120px] border-t border-[rgba(178,143,255,0.16)] py-12 sm:py-16"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#a78bfa]">
                <History className="h-3.5 w-3.5 text-[#e8c87a]" />
                <span>CHRONOLOGY · 1913 – 2026</span>
              </div>
              <h2 className="mt-1.5 font-[var(--font-display)] text-[clamp(28px,3.6vw,44px)] font-bold leading-[1.1] text-[#f6f2ff]">
                Moroccan Football Timeline
              </h2>
            </div>
          </div>

          {/* Interactive Timeline Filter Tabs */}
          <div className="no-scrollbar mb-7 flex items-center gap-1.5 overflow-x-auto pb-1">
            {TIMELINE_CATEGORIES.map((cat) => {
              const active = timelineFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setTimelineFilter(cat.id)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-[10px] border px-3.5 text-[12px] font-bold transition ${
                    active
                      ? 'border-[#e8c87a]/70 bg-gradient-to-br from-[#7c3aed] to-[#5b21b6] text-white shadow'
                      : 'border-[rgba(178,143,255,0.18)] bg-[rgba(26,13,52,0.72)] text-[#cbbde4] hover:border-[#a78bfa] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="relative space-y-3 pl-7 before:absolute before:bottom-2 before:left-[9px] before:top-2 before:w-[2px] before:bg-gradient-to-b before:from-[#e8c87a] before:via-[#8b5cf6] before:to-[#4c1d95] sm:pl-10">
            {filteredTimeline.map((event) => (
              <article
                key={event.id}
                className={`relative rounded-[14px] border p-4 transition sm:p-5 ${
                  event.highlight
                    ? 'border-[rgba(232,200,122,0.34)] bg-[rgba(44,22,82,0.76)]'
                    : 'border-[rgba(178,143,255,0.18)] bg-[rgba(22,11,44,0.72)] hover:border-[rgba(196,181,253,0.34)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[25px] top-5 h-3.5 w-3.5 rounded-full border-2 border-[#0e071a] sm:-left-[37px] ${
                    event.highlight ? 'bg-[#e8c87a]' : 'bg-[#a78bfa]'
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-[var(--font-num)] text-[18px] font-extrabold tabular-nums text-[#e8c87a]">
                      {event.date}
                    </span>
                    <h3 className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
                      {event.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#cbbde4]">
                    {event.clubCode && (
                      <LegacyClubMark code={event.clubCode} team={teamByCode[event.clubCode]} size="xs" />
                    )}
                    <span>{event.categoryLabel}</span>
                  </div>
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.6] text-[#c4b5fd]">{event.summary}</p>
              </article>
            ))}
          </div>

          {/* Three Historical Layers */}
          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
            {LEGACY_LAYERS.map((layer, idx) => (
              <article
                key={layer.period}
                className="flex flex-col rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[rgba(26,13,52,0.76)] p-5"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#cbbde4]">
                  <span>{layer.badge}</span>
                  <span className="font-[var(--font-num)] text-[14px] font-bold text-[#9a8bb8]">
                    0{idx + 1}
                  </span>
                </div>
                <div className="mt-2 font-[var(--font-num)] text-[22px] font-extrabold text-[#e8c87a]">
                  {layer.period}
                </div>
                <h3 className="mt-1 font-[var(--font-display)] text-[19px] font-bold text-[#f6f2ff]">
                  {layer.title}
                </h3>
                <p className="mt-2 flex-1 text-[13px] leading-[1.6] text-[#c4b5fd]">
                  {layer.description}
                </p>
                <div className="mt-3 border-t border-[rgba(178,143,255,0.14)] pt-2.5 text-[11px] text-[#9a8bb8]">
                  {layer.reference}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: All 70 League Champions */}
      <section
        id="legacy-champions"
        className="scroll-mt-[120px] border-t border-[rgba(178,143,255,0.16)] py-12 sm:py-16"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#a78bfa]">
                <Trophy className="h-3.5 w-3.5 text-[#e8c87a]" />
                <span>CHAMPIONS ARCHIVE · 1956/57 – 2025/26</span>
              </div>
              <h2 className="mt-1.5 font-[var(--font-display)] text-[clamp(28px,3.6vw,44px)] font-bold leading-[1.1] text-[#f6f2ff]">
                All 70 League Champions
              </h2>
            </div>
            <div className="font-[var(--font-num)] text-[16px] font-bold tabular-nums text-[#e8c87a]">
              Showing {filteredChampions.length} of {LEGACY_CHAMPIONS.length} seasons
            </div>
          </div>

          <div className="mb-4 flex flex-col gap-3 rounded-[14px] border border-[rgba(178,143,255,0.2)] bg-[rgba(22,11,44,0.82)] p-4">
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              {[
                { key: 'all' as const, label: 'All 70 seasons' },
                { key: '1956-1970' as const, label: '1956–70' },
                { key: '1970-1984' as const, label: '1970–84' },
                { key: '1984-1998' as const, label: '1984–98' },
                { key: '1998-2012' as const, label: '1998–12' },
                { key: '2012-2026' as const, label: '2012–26' },
                { key: 'pro' as const, label: 'Botola Pro Era (2011+)' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setEraFilter(opt.key)}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-[9px] border px-3 text-[11.5px] font-bold transition ${
                    eraFilter === opt.key
                      ? 'border-[#e8c87a]/70 bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white'
                      : 'border-[rgba(178,143,255,0.18)] bg-[rgba(139,92,246,0.08)] text-[#c4b5fd] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(200px,280px)_1fr_auto]">
              <select
                value={champClubFilter}
                onChange={(e) => setChampClubFilter(e.target.value)}
                aria-label="Filter champions by club"
                className="custom-select min-h-[42px] cursor-pointer rounded-[10px] border border-[rgba(178,143,255,0.24)] bg-[rgba(14,7,30,0.85)] px-3 pr-8 text-[13px] font-medium text-[#f6f2ff] focus:border-[#a78bfa] focus:outline-none"
              >
                <option value="all">All 20 champion clubs</option>
                {uniqueChampionClubs.map(([name, count]) => (
                  <option key={name} value={name}>
                    {name} ({count} {count === 1 ? 'title' : 'titles'})
                  </option>
                ))}
              </select>

              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a78bfa]" />
                <input
                  type="search"
                  value={championQuery}
                  onChange={(e) => setChampionQuery(e.target.value)}
                  placeholder="Search season (e.g. 1995/96), club, or note…"
                  className="min-h-[42px] w-full rounded-[10px] border border-[rgba(178,143,255,0.24)] bg-[rgba(14,7,30,0.85)] py-2 pl-9 pr-3 text-[13.5px] text-[#f6f2ff] placeholder-[#8b7aa8] focus:border-[#a78bfa] focus:outline-none"
                />
              </label>

              {(eraFilter !== 'all' || champClubFilter !== 'all' || championQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setEraFilter('all');
                    setChampClubFilter('all');
                    setChampionQuery('');
                  }}
                  className="min-h-[42px] rounded-[10px] border border-[rgba(178,143,255,0.24)] bg-[rgba(139,92,246,0.14)] px-4 text-[12.5px] font-semibold text-[#e9d5ff] hover:text-[#e8c87a]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {activeEraMeta?.callout && (
            <div className="mb-4 rounded-[12px] border border-[rgba(167,139,250,0.28)] bg-[rgba(36,18,68,0.72)] px-4 py-3 text-[12.5px] text-[#d8c8ff]">
              <strong className="mr-1.5 text-[#e8c87a]">{activeEraMeta.range}:</strong>
              {activeEraMeta.callout}
            </div>
          )}

          <div className="overflow-hidden rounded-[14px] border border-[rgba(178,143,255,0.22)] bg-[rgba(15,8,30,0.84)]">
            <div className="thin-scrollbar max-h-[520px] overflow-auto">
              <table className="w-full min-w-[580px] border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-[#26134b] text-[10.5px] font-bold tracking-[0.1em] text-[#d8c8ff]">
                  <tr>
                    <th className="w-28 py-3 pl-4 pr-2">Season</th>
                    <th className="px-3 py-3">Champion</th>
                    <th className="px-3 py-3">Era</th>
                    <th className="py-3 pl-3 pr-4">History Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(178,143,255,0.1)]">
                  {filteredChampions.map((row) => {
                    const hasLogo = KNOWN_LOGO_CODES.has(row.code);
                    return (
                      <tr key={row.season} className="text-[13px] transition hover:bg-[rgba(139,92,246,0.14)]">
                        <td className="py-2.5 pl-4 pr-2 font-[var(--font-num)] text-[14px] font-extrabold tabular-nums text-[#e8c87a]">
                          {row.season}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <LegacyClubMark code={row.code} team={teamByCode[row.code]} size="sm" />
                            <div className="flex flex-wrap items-center gap-2">
                              {hasLogo ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    CLUB_HERITAGE_PROFILES.some((c) => c.code === row.code)
                                      ? onSelectClubPage(row.code)
                                      : onOpenClubSheet(row.code)
                                  }
                                  className="cursor-pointer font-bold text-[#f6f2ff] transition hover:text-[#e8c87a]"
                                >
                                  {row.champion}
                                </button>
                              ) : (
                                <span className="font-bold text-[#f6f2ff]">{row.champion}</span>
                              )}
                              {row.streakTag && (
                                <span className="text-[11px] font-semibold text-[#e8c87a]">
                                  · {row.streakTag}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-[12px] text-[#cbbde4]">
                          {row.proEra ? 'Botola Pro' : 'National Era'}
                        </td>
                        <td className="py-2.5 pl-3 pr-4 text-[12px] text-[#b8a5de]">
                          {row.note || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Championship Records */}
      <section
        id="legacy-records"
        className="scroll-mt-[120px] border-t border-[rgba(178,143,255,0.16)] py-12 sm:py-16"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-7">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#a78bfa]">
              <Award className="h-3.5 w-3.5 text-[#e8c87a]" />
              <span>HONOURS &amp; TITLE COUNTS</span>
            </div>
            <h2 className="mt-1.5 font-[var(--font-display)] text-[clamp(28px,3.6vw,44px)] font-bold leading-[1.1] text-[#f6f2ff]">
              Championship Records
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
            <div className="rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[rgba(22,11,44,0.82)] p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between text-[11px] font-bold tracking-[0.1em] text-[#c4b5fd]">
                <span>ALL-TIME BOTOLA TITLE RANKING</span>
                <span className="tabular-nums text-[#e8c87a]">22 Record</span>
              </div>
              <div className="space-y-3">
                {LEGACY_TITLE_RECORDS.map((rec, idx) => {
                  const pct = Math.max(6, Math.round((rec.titles / 22) * 100));
                  return (
                    <div key={rec.club} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="w-5 shrink-0 text-right font-[var(--font-num)] text-[12px] font-bold tabular-nums text-[#9a8bb8]">
                            {idx + 1}
                          </span>
                          <LegacyClubMark code={rec.code} team={teamByCode[rec.code]} size="xs" />
                          <span className="truncate font-bold text-[#f6f2ff]">{rec.club}</span>
                        </div>
                        <span className="font-[var(--font-num)] text-[17px] font-extrabold tabular-nums text-[#e8c87a]">
                          {rec.titles}
                        </span>
                      </div>
                      <div className="ml-7 h-2.5 overflow-hidden rounded-full bg-[rgba(139,92,246,0.14)]">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full ${
                            idx === 0
                              ? 'bg-gradient-to-r from-[#e8c87a] to-[#f5dfa2]'
                              : idx <= 2
                                ? 'bg-gradient-to-r from-[#7c3aed] to-[#c084fc]'
                                : 'bg-gradient-to-r from-[#6d28d9] to-[#a78bfa]'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-[16px] border border-[rgba(232,200,122,0.4)] bg-[linear-gradient(155deg,rgba(56,28,104,0.9),rgba(20,10,42,0.95))] p-5">
                <div className="mb-4 flex items-center gap-3">
                  <ClubBadge code="WAC" team={teamByCode['WAC']} size="lg" />
                  <div>
                    <h3 className="font-[var(--font-display)] text-[20px] font-extrabold leading-tight text-[#f6f2ff]">
                      Wydad Casablanca
                    </h3>
                    <span className="text-[11px] font-semibold text-[#e8c87a]">
                      All-time Botola record holder
                    </span>
                  </div>
                </div>
                <div className="rounded-[12px] bg-gradient-to-br from-[#e8c87a] to-[#c99b3b] px-4 py-4 text-center">
                  <div className="font-[var(--font-num)] text-[52px] font-extrabold leading-none tabular-nums text-[#180a2f]">
                    22
                  </div>
                  <div className="mt-1 text-[11px] font-extrabold tracking-[0.12em] text-[#180a2f]">
                    BOTOLA TITLES
                  </div>
                </div>
              </div>

              <div className="rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[rgba(22,11,44,0.82)] p-5">
                <div className="mb-1 text-[11px] font-bold tracking-[0.1em] text-[#a78bfa]">
                  OVERALL RECORD · 1915/16 – 2025/26
                </div>
                <p className="mb-3 text-[11.5px] text-[#9a8bb8]">
                  Includes pre-independence Morocco League titles separately documented:
                </p>
                <div className="divide-y divide-[rgba(178,143,255,0.1)]">
                  {LEGACY_ALL_TIME_RECORDS.map((row) => (
                    <div key={row.club} className="flex items-center justify-between gap-2 py-2 text-[12.5px]">
                      <div className="flex min-w-0 items-center gap-2">
                        <LegacyClubMark code={row.code} team={teamByCode[row.code]} size="xs" />
                        <span className="truncate font-semibold text-[#f6f2ff]">{row.club}</span>
                      </div>
                      <span className="font-[var(--font-num)] text-[16px] font-extrabold tabular-nums text-[#e8c87a]">
                        {row.titles}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Legends & Coach Spotlight */}
      <section
        id="legacy-icons"
        className="scroll-mt-[120px] border-t border-[rgba(178,143,255,0.16)] py-12 sm:py-16"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-7">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#a78bfa]">
              <Sparkles className="h-3.5 w-3.5 text-[#e8c87a]" />
              <span>LEGENDS &amp; COACHING CHAPTER</span>
            </div>
            <h2 className="mt-1.5 font-[var(--font-display)] text-[clamp(28px,3.6vw,44px)] font-bold leading-[1.1] text-[#f6f2ff]">
              Stars of Moroccan Football
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {LEGACY_ICONS.map((icon) => {
              const isCoach = icon.spotlight === 'coach';
              return (
                <article
                  key={icon.name}
                  className={`flex flex-col rounded-[16px] border p-5 ${
                    isCoach
                      ? 'border-[rgba(232,200,122,0.42)] bg-[linear-gradient(155deg,rgba(62,30,114,0.88),rgba(22,10,42,0.94))]'
                      : 'border-[rgba(178,143,255,0.2)] bg-[rgba(26,13,52,0.78)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-full font-[var(--font-display)] text-[15px] font-extrabold ${
                        isCoach
                          ? 'bg-gradient-to-br from-[#e8c87a] to-[#b58424] text-[#170a2e]'
                          : 'bg-gradient-to-br from-[#7c3aed] to-[#4c1d95] text-white'
                      }`}
                    >
                      {icon.initials}
                    </span>
                    <span className="text-[11px] font-semibold text-[#cbbde4]">{icon.era}</span>
                  </div>
                  <h3 className="mt-4 font-[var(--font-display)] text-[20px] font-extrabold leading-tight text-[#f6f2ff]">
                    {icon.name}
                  </h3>
                  <div className="mt-1 text-[10.5px] font-bold text-[#e8c87a]">{icon.subtitle}</div>
                  <p className="mt-2.5 flex-1 text-[12.5px] leading-[1.6] text-[#c4b5fd]">
                    {icon.summary}
                  </p>
                  <div className="mt-3 border-t border-[rgba(178,143,255,0.14)] pt-2.5 text-[10.5px] text-[#9a8bb8]">
                    {icon.source}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: Data Rules & Sources */}
      <section
        id="legacy-sources"
        className="scroll-mt-[120px] border-t border-[rgba(178,143,255,0.16)] py-12 sm:py-16"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-7">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#a78bfa]">
              <BookOpen className="h-3.5 w-3.5 text-[#e8c87a]" />
              <span>METHODOLOGY &amp; VERIFICATION</span>
            </div>
            <h2 className="mt-1.5 font-[var(--font-display)] text-[clamp(26px,3.2vw,38px)] font-bold leading-[1.12] text-[#f6f2ff]">
              Data Rules &amp; Sources
            </h2>
          </div>

          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LEGACY_DATA_RULES.map((rule) => (
              <div
                key={rule.title}
                className="rounded-[13px] border border-[rgba(178,143,255,0.18)] bg-[rgba(26,13,52,0.72)] p-4"
              >
                <div className="text-[13px] font-bold text-[#e8c87a]">{rule.title}</div>
                <p className="mt-1 text-[12px] leading-[1.55] text-[#c4b5fd]">{rule.detail}</p>
              </div>
            ))}
          </div>

          <div className="rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[rgba(18,9,36,0.82)] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-[var(--font-display)] text-[20px] font-bold text-[#f6f2ff]">
                Sources &amp; Verification Notes ({LEGACY_SOURCES.length})
              </h3>
              <a
                href={LEGACY_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#e8c87a] hover:text-white"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Download PDF edition</span>
              </a>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {visibleSources.map((src) => (
                <div
                  key={src.id}
                  className="flex items-start gap-2.5 rounded-[10px] border border-[rgba(178,143,255,0.12)] bg-[rgba(28,14,56,0.55)] px-3 py-2.5"
                >
                  <span className="shrink-0 font-[var(--font-num)] text-[12px] font-extrabold text-[#e8c87a]">
                    [{src.id}]
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[#f6f2ff]">{src.title}</div>
                    <div className="mt-0.5 text-[11px] leading-[1.45] text-[#9a8bb8]">
                      {src.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(178,143,255,0.14)] pt-4">
              <button
                type="button"
                onClick={() => setShowAllSources((prev) => !prev)}
                className="min-h-[40px] rounded-[10px] border border-[rgba(196,181,253,0.28)] bg-[rgba(139,92,246,0.14)] px-4 text-[12px] font-semibold text-[#e9d5ff] hover:border-[#e8c87a]/60 hover:text-[#e8c87a]"
              >
                {showAllSources ? 'Show fewer sources' : `Show all ${LEGACY_SOURCES.length} sources`}
              </button>
              <span className="text-[11px] text-[#9a8bb8]">
                Historical archive through 2025/26 · Distinct from 2027/28 proposed fixtures.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Club Historical Profile Modal / Bottom Sheet */}
      {activeClub && (
        <div
          className="animate-fade-scrim fixed inset-0 z-50 flex items-end justify-center bg-[rgba(5,2,14,0.78)] p-0 backdrop-blur-sm sm:items-center sm:p-5"
          onClick={() => setActiveClub(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeClub.fullName} historical profile`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pb-safe animate-sheet-up thin-scrollbar relative max-h-[92dvh] w-full max-w-[780px] overflow-y-auto rounded-t-[24px] border border-[rgba(196,181,253,0.28)] bg-[linear-gradient(180deg,#1c0e3a_0%,#100821_100%)] shadow-[0_30px_90px_rgba(0,0,0,0.75)] sm:rounded-[22px]"
          >
            {/* Header Banner */}
            <div className="relative h-44 w-full overflow-hidden sm:h-52">
              <img
                src={activeClub.bannerImage}
                alt={`${activeClub.shortName} stadium atmosphere`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1c0e3a] via-[#1c0e3a]/60 to-transparent" />
              <div className="flex h-1.5 w-full absolute top-0 left-0 right-0">
                {activeClub.swatches.map((hex) => (
                  <span key={hex} className="flex-1" style={{ backgroundColor: hex }} />
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveClub(null)}
                aria-label="Close club profile"
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-xl border border-[rgba(255,255,255,0.22)] bg-[rgba(13,7,24,0.75)] text-[#f6f2ff] backdrop-blur-md hover:border-[#e8c87a]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="absolute bottom-4 left-5 right-5 flex items-end gap-4">
                <ClubBadge code={activeClub.code} team={teamByCode[activeClub.code]} size="xl" />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold tracking-[0.1em] text-[#e8c87a]">
                    {activeClub.nickname}
                  </div>
                  <h2 className="font-[var(--font-display)] text-[clamp(22px,3.2vw,30px)] font-extrabold leading-tight text-[#f6f2ff]">
                    {activeClub.fullName}
                  </h2>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              {/* Quick Verified Facts Strip */}
              <div className="grid grid-cols-1 gap-3 border-b border-[rgba(178,143,255,0.16)] pb-5 sm:grid-cols-3">
                <div>
                  <div className="text-[10.5px] font-bold tracking-[0.1em] text-[#a78bfa]">
                    FOUNDED
                  </div>
                  <div className="mt-0.5 font-[var(--font-num)] text-[22px] font-extrabold text-[#e8c87a]">
                    {activeClub.founded}
                  </div>
                  {activeClub.foundedNote && (
                    <div className="mt-0.5 text-[11px] text-[#b8a5de]">{activeClub.foundedNote}</div>
                  )}
                </div>
                <div>
                  <div className="text-[10.5px] font-bold tracking-[0.1em] text-[#a78bfa]">
                    CITY &amp; STADIUM
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[13.5px] font-bold text-[#f6f2ff]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#e8c87a]" />
                    <span>{activeClub.city}</span>
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#b8a5de]">{activeClub.stadium}</div>
                </div>
                <div>
                  <div className="text-[10.5px] font-bold tracking-[0.1em] text-[#a78bfa]">
                    CLUB IDENTITY
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex gap-1">
                      {activeClub.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-5 w-5 rounded-md border border-[rgba(255,255,255,0.25)]"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span className="text-[12.5px] font-semibold text-[#f6f2ff]">
                      {activeClub.colorsLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* History */}
              <div>
                <h3 className="font-[var(--font-display)] text-[19px] font-bold text-[#f6f2ff]">
                  Club History
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.65] text-[#d8c8ff]">
                  {activeClub.history}
                </p>
              </div>

              {/* Trophies */}
              <div>
                <h3 className="flex items-center gap-2 font-[var(--font-display)] text-[19px] font-bold text-[#f6f2ff]">
                  <Trophy className="h-4 w-4 text-[#e8c87a]" />
                  <span>Verified Honours</span>
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {activeClub.trophies.map((t) => (
                    <div
                      key={t.competition}
                      className="flex items-center justify-between gap-3 rounded-[12px] border border-[rgba(178,143,255,0.18)] bg-[rgba(12,6,26,0.5)] px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-bold text-[#f6f2ff]">
                          {t.competition}
                        </div>
                        {t.years && <div className="text-[11px] text-[#9a8bb8]">{t.years}</div>}
                      </div>
                      <span className="shrink-0 font-[var(--font-num)] text-[24px] font-extrabold tabular-nums text-[#e8c87a]">
                        {t.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Milestones */}
              <div>
                <h3 className="flex items-center gap-2 font-[var(--font-display)] text-[19px] font-bold text-[#f6f2ff]">
                  <Calendar className="h-4 w-4 text-[#e8c87a]" />
                  <span>Key Milestones</span>
                </h3>
                <div className="mt-3 space-y-2">
                  {activeClub.milestones.map((m) => (
                    <div
                      key={`${m.year}-${m.detail}`}
                      className="flex gap-3 border-b border-[rgba(178,143,255,0.12)] pb-2 text-[13px] last:border-b-0"
                    >
                      <span className="w-28 shrink-0 font-[var(--font-num)] text-[14px] font-extrabold text-[#e8c87a]">
                        {m.year}
                      </span>
                      <span className="text-[#d8c8ff]">{m.detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Legends, Coaches, Memorable Matches */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[13px] border border-[rgba(178,143,255,0.16)] bg-[rgba(12,6,26,0.45)] p-4">
                  <div className="text-[11px] font-bold tracking-[0.1em] text-[#e8c87a]">
                    LEGENDARY PLAYERS
                  </div>
                  <ul className="mt-2 space-y-1.5 text-[12.5px] text-[#d8c8ff]">
                    {activeClub.legends.map((l) => (
                      <li key={l}>· {l}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[13px] border border-[rgba(178,143,255,0.16)] bg-[rgba(12,6,26,0.45)] p-4">
                  <div className="text-[11px] font-bold tracking-[0.1em] text-[#e8c87a]">
                    FAMOUS COACHES
                  </div>
                  <ul className="mt-2 space-y-1.5 text-[12.5px] text-[#d8c8ff]">
                    {activeClub.coaches.map((c) => (
                      <li key={c}>· {c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-[13px] border border-[rgba(178,143,255,0.16)] bg-[rgba(12,6,26,0.45)] p-4">
                <div className="text-[11px] font-bold tracking-[0.1em] text-[#e8c87a]">
                  MEMORABLE MATCHES
                </div>
                <ul className="mt-2 space-y-1.5 text-[12.5px] text-[#d8c8ff]">
                  {activeClub.memorableMatches.map((m) => (
                    <li key={m}>· {m}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(178,143,255,0.16)] pt-4">
                <span className="text-[11px] text-[#9a8bb8]">{activeClub.sourceNote}</span>
                <button
                  type="button"
                  onClick={() => {
                    const code = activeClub.code;
                    setActiveClub(null);
                    onOpenClubSheet(code);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[11px] bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-4 text-[12.5px] font-bold text-white transition hover:brightness-110"
                >
                  <Users className="h-4 w-4" />
                  <span>Open 2027/28 Squad &amp; Formation</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
