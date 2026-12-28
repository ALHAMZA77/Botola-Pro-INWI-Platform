import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  FileText,
  History,
  Info,
  Search,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {
  LEGACY_ALL_TIME_RECORDS,
  LEGACY_CHAMPIONS,
  LEGACY_CLUB_ORIGINS,
  LEGACY_CURRENT_CLUBS,
  LEGACY_DATA_RULES,
  LEGACY_DATE_QUALIFICATIONS,
  LEGACY_EDITORIAL_RULES,
  LEGACY_ERAS,
  LEGACY_ICONS,
  LEGACY_LAYERS,
  LEGACY_PDF_URL,
  LEGACY_SOURCES,
  LEGACY_TIMELINE,
  LEGACY_TITLE_RECORDS,
  LegacyEraKey,
} from '../data/botolaLegacy';
import { Team } from '../types/botola';
import { ClubBadge } from './BrandAssets';

interface BotolaLegacyPageProps {
  teamByCode: Record<string, Team>;
  onBackToProgramme: () => void;
  onOpenClubSheet: (clubCode: string) => void;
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
      className={`inline-grid shrink-0 place-items-center rounded-[7px] border border-[rgba(232,200,122,0.34)] bg-[linear-gradient(145deg,rgba(88,42,158,0.68),rgba(28,13,56,0.92))] font-[var(--font-display)] font-extrabold tracking-[0.04em] text-[#e8c87a] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ${dim}`}
    >
      {code.slice(0, 4)}
    </span>
  );
}

const CHAPTERS = [
  { id: 'legacy-history', label: 'History' },
  { id: 'legacy-champions', label: '70 Champions' },
  { id: 'legacy-records', label: 'Records' },
  { id: 'legacy-clubs', label: 'Club Origins' },
  { id: 'legacy-icons', label: 'Icons & Coach' },
  { id: 'legacy-sources', label: 'Rules & Sources' },
];

export function BotolaLegacyPage({
  teamByCode,
  onBackToProgramme,
  onOpenClubSheet,
}: BotolaLegacyPageProps) {
  const [eraFilter, setEraFilter] = useState<'all' | 'pro' | LegacyEraKey>('all');
  const [clubFilter, setClubFilter] = useState<string>('all');
  const [championQuery, setChampionQuery] = useState('');
  const [originMode, setOriginMode] = useState<'champions' | 'current'>('champions');
  const [originQuery, setOriginQuery] = useState('');
  const [showAllSources, setShowAllSources] = useState(false);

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
      if (clubFilter !== 'all' && item.champion !== clubFilter) return false;
      if (q) {
        const hay = `${item.season} ${item.champion} ${item.code} ${item.note ?? ''} ${item.streakTag ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [eraFilter, clubFilter, championQuery]);

  const filteredOrigins = useMemo(() => {
    const q = originQuery.trim().toLowerCase();
    if (!q) return LEGACY_CLUB_ORIGINS;
    return LEGACY_CLUB_ORIGINS.filter((c) =>
      `${c.club} ${c.founding} ${c.note}`.toLowerCase().includes(q)
    );
  }, [originQuery]);

  const filteredCurrentClubs = useMemo(() => {
    const q = originQuery.trim().toLowerCase();
    if (!q) return LEGACY_CURRENT_CLUBS;
    return LEGACY_CURRENT_CLUBS.filter((c) =>
      `${c.club} ${c.city} ${c.founding} ${c.note}`.toLowerCase().includes(q)
    );
  }, [originQuery]);

  const visibleSources = showAllSources ? LEGACY_SOURCES : LEGACY_SOURCES.slice(0, 8);
  const activeEraMeta =
    eraFilter !== 'all' && eraFilter !== 'pro'
      ? LEGACY_ERAS.find((e) => e.key === eraFilter)
      : undefined;

  return (
    <div id="legacy-top" className="relative pb-20">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[rgba(178,143,255,0.18)] pb-14 pt-10 sm:pb-18 sm:pt-14">
        <div className="zellige-pattern pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.28),transparent_65%)] blur-3xl"
        />

        {/* Delicate pitch-line geometry echoing the PDF cover */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 520"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <g fill="none" stroke="rgba(196,181,253,0.45)" strokeWidth="1.2">
            <rect x="80" y="34" width="1040" height="452" rx="18" />
            <line x1="600" y1="34" x2="600" y2="486" />
            <circle cx="600" cy="260" r="108" />
            <rect x="80" y="138" width="150" height="244" rx="4" />
            <rect x="970" y="138" width="150" height="244" rx="4" />
          </g>
        </svg>

        <div className="relative mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToProgramme}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[rgba(196,181,253,0.28)] bg-[rgba(31,18,56,0.72)] px-4 py-1.5 text-[12px] font-semibold text-[#d8c8ff] backdrop-blur-md transition hover:border-[#e8c87a]/60 hover:text-[#e8c87a]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to 2027/28 Fixture Programme</span>
            </button>

            <a
              href={LEGACY_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(232,200,122,0.4)] bg-[rgba(232,200,122,0.12)] px-4 py-1.5 text-[12px] font-semibold text-[#e8c87a] transition hover:bg-[rgba(232,200,122,0.22)]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Open Full PDF Archive (16 pages)</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)] lg:gap-12">
            <div>
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(232,200,122,0.34)] bg-[rgba(232,200,122,0.1)] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#e8c87a] sm:text-[10.5px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e8c87a] shadow-[0_0_0_4px_rgba(232,200,122,0.16)]" />
                <span>The Moroccan Football Archive · 1956/57 – 2025/26</span>
              </div>

              <h1 className="mt-5 font-[var(--font-display)] text-[clamp(48px,7.5vw,92px)] font-extrabold leading-[0.95] tracking-[-0.03em] text-[#f6f2ff]">
                BOTOLA
                <br />
                <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text text-transparent">
                  LEGACY
                </span>
              </h1>

              <p className="mt-5 max-w-[590px] text-[16px] leading-[1.65] text-[#c7b9e6] sm:text-[18px]">
                The champions, clubs, stories and icons of Moroccan league football — a
                season-by-season historical guide, with the roots of the championship traced back
                to <strong className="font-semibold text-[#f6f2ff]">1915/16</strong>.
              </p>

              <div className="mt-6 h-[2px] w-48 rounded-full bg-gradient-to-r from-[#e8c87a] via-[#a78bfa] to-transparent" />

              <p className="mt-4 flex items-center gap-2 text-[12px] text-[#9a8bb8]">
                <BookOpen className="h-4 w-4 shrink-0 text-[#a78bfa]" />
                <span>Historical reference edition · verified through 26 December 2026</span>
              </p>
            </div>

            {/* Latest Completed Champion Card */}
            <aside className="relative overflow-hidden rounded-[22px] border border-[rgba(232,200,122,0.34)] bg-[radial-gradient(circle_at_85%_10%,rgba(232,200,122,0.18),transparent_48%),linear-gradient(160deg,rgba(56,28,104,0.9),rgba(20,10,42,0.95))] p-6 shadow-[0_26px_65px_rgba(4,1,14,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#e8c87a]">
                  <Trophy className="h-3.5 w-3.5" />
                  Latest Completed Champion
                </span>
                <span className="rounded-full border border-[rgba(196,181,253,0.3)] bg-[rgba(139,92,246,0.18)] px-2.5 py-0.5 font-[var(--font-num)] text-[12px] font-bold text-[#ede9fe]">
                  2025/26
                </span>
              </div>

              <div className="my-6 flex items-center gap-4">
                <ClubBadge code="MAS" team={teamByCode['MAS']} size="xl" />
                <div className="min-w-0">
                  <div className="font-[var(--font-display)] text-[30px] font-extrabold leading-none text-[#f6f2ff]">
                    MAS Fès
                  </div>
                  <div className="mt-1.5 text-[12.5px] font-medium text-[#d8c8ff]">
                    Maghreb Association Sportive
                  </div>
                  <div className="mt-2 inline-flex items-center gap-2 rounded-md border border-[rgba(232,200,122,0.32)] bg-[rgba(232,200,122,0.14)] px-2.5 py-1 font-[var(--font-num)] text-[13px] font-extrabold text-[#e8c87a]">
                    <span>5th National Title</span>
                    <span>·</span>
                    <span>59 pts</span>
                  </div>
                </div>
              </div>

              <p className="border-t border-[rgba(178,143,255,0.16)] pt-3.5 text-[12px] leading-[1.55] text-[#b8a5de]">
                Clinched on <strong className="text-[#f6f2ff]">5 July 2026</strong> after a 2–0 win
                over Olympique Dcheira (announced by the Ministry on 6 July 2026). Note: 2026/27 is
                in progress and has no assigned champion.
              </p>

              <button
                type="button"
                onClick={() => onOpenClubSheet('MAS')}
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[rgba(196,181,253,0.3)] bg-[rgba(124,58,237,0.28)] px-4 py-2 text-[12px] font-bold text-[#f6f2ff] transition hover:border-[#e8c87a]/60 hover:bg-[rgba(124,58,237,0.45)] hover:text-[#e8c87a]"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Explore MAS Fès formation &amp; squad</span>
              </button>
            </aside>
          </div>

          {/* KPI Strip */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-3.5 lg:grid-cols-4">
            {[
              {
                value: '70',
                label: 'Completed Seasons',
                sub: 'Post-independence (1956/57 – 2025/26)',
              },
              {
                value: '20',
                label: 'Different Champions',
                sub: 'National title winners since 1956/57',
              },
              {
                value: '22',
                label: 'Wydad Botola Titles',
                sub: 'Greatest team in Botola history',
                gold: true,
              },
              {
                value: '1915/16',
                label: 'Earliest Season',
                sub: 'First recorded Morocco League',
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="relative overflow-hidden rounded-[16px] border border-[rgba(178,143,255,0.18)] bg-[rgba(29,15,54,0.74)] px-4 py-4 backdrop-blur-md sm:px-5 sm:py-5"
              >
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 top-0 w-[3px] ${
                    kpi.gold
                      ? 'bg-gradient-to-b from-[#f5dfa2] to-[#b8862b]'
                      : 'bg-gradient-to-b from-[#a78bfa] to-[#c026d3]'
                  }`}
                />
                <div
                  className={`font-[var(--font-num)] text-[32px] font-extrabold leading-none sm:text-[40px] ${
                    kpi.gold ? 'text-[#e8c87a]' : 'text-[#f6f2ff]'
                  }`}
                >
                  {kpi.value}
                </div>
                <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.13em] text-[#d8c8ff]">
                  {kpi.label}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#9a8bb8]">{kpi.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky Archive Chapter Navigation */}
      <div className="sticky top-[76px] z-30 border-b border-[rgba(178,143,255,0.16)] bg-[#0f081e]/92 backdrop-blur-lg">
        <div className="thin-scrollbar mx-auto flex w-[min(1240px,calc(100%-32px))] items-center gap-1.5 overflow-x-auto py-2.5 sm:w-[min(1240px,calc(100%-48px))]">
          {CHAPTERS.map((ch) => (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className="shrink-0 rounded-full border border-transparent px-3.5 py-1.5 text-[12px] font-semibold text-[#c4b5fd] transition hover:border-[rgba(196,181,253,0.28)] hover:bg-[rgba(139,92,246,0.16)] hover:text-[#f6f2ff]"
            >
              {ch.label}
            </a>
          ))}
        </div>
      </div>

      {/* SECTION 1: Three Historical Layers & Timeline */}
      <section id="legacy-history" className="scroll-mt-[132px] py-14 sm:py-20">
        <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-8">
            <div className="mb-2 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#a78bfa]">
              <History className="h-3.5 w-3.5 text-[#e8c87a]" />
              <span>How To Read This Archive</span>
            </div>
            <h2 className="font-[var(--font-display)] text-[clamp(30px,3.8vw,46px)] font-bold leading-[1.1] text-[#f6f2ff]">
              The Three Historical Layers
            </h2>
            <p className="mt-2.5 max-w-[740px] text-[14.5px] leading-[1.65] text-[#b8a5de]">
              This guide records the Moroccan national league from the first post-independence
              season (1956/57) through the completed 2025/26 season, while keeping the
              pre-independence Morocco League record clearly separated.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {LEGACY_LAYERS.map((layer, idx) => (
              <article
                key={layer.period}
                className="relative flex flex-col overflow-hidden rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[linear-gradient(155deg,rgba(42,22,78,0.82),rgba(18,9,36,0.9))] p-5 shadow-[0_18px_40px_rgba(4,1,12,0.4)]"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[3px] ${
                    idx === 2
                      ? 'bg-gradient-to-r from-[#e8c87a] via-[#a78bfa] to-[#c026d3]'
                      : idx === 1
                        ? 'bg-gradient-to-r from-[#8b5cf6] to-[#d8b4fe]'
                        : 'bg-gradient-to-r from-[#6d28d9] to-[#a78bfa]'
                  }`}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[rgba(196,181,253,0.26)] bg-[rgba(139,92,246,0.16)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#e9d5ff]">
                    {layer.badge}
                  </span>
                  <span className="font-[var(--font-num)] text-[14px] font-bold text-[#9a8bb8]">
                    0{idx + 1}
                  </span>
                </div>
                <div className="mt-3 font-[var(--font-num)] text-[22px] font-extrabold text-[#e8c87a]">
                  {layer.period}
                </div>
                <h3 className="mt-1 font-[var(--font-display)] text-[19px] font-bold text-[#f6f2ff]">
                  {layer.title}
                </h3>
                <p className="mt-2.5 flex-1 text-[13px] leading-[1.6] text-[#c4b5fd]">
                  {layer.description}
                </p>
                <div className="mt-4 border-t border-[rgba(178,143,255,0.14)] pt-2.5 text-[11px] text-[#9a8bb8]">
                  {layer.reference}
                </div>
              </article>
            ))}
          </div>

          {/* Editorial Spotlight: Wydad 22 Botola Titles */}
          <div className="mt-6 flex items-start gap-3.5 rounded-[14px] border border-[rgba(232,200,122,0.34)] border-l-4 border-l-[#e8c87a] bg-[rgba(48,24,84,0.68)] p-4 sm:p-5">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#e8c87a]" />
            <div>
              <strong className="block text-[14px] font-bold text-[#f6f2ff]">
                All-time record: Wydad AC — 22 Botola titles
              </strong>
              <p className="mt-1 text-[13px] leading-[1.6] text-[#d8c8ff]">
                With <strong className="text-[#e8c87a]">22 Botola titles</strong>, Wydad Casablanca
                stands as the greatest team in all of Botola history.
              </p>
            </div>
          </div>

          {/* Editorial Timeline */}
          <div className="mt-14">
            <h3 className="mb-6 flex items-center gap-2.5 font-[var(--font-display)] text-[26px] font-bold text-[#f6f2ff]">
              <Calendar className="h-5 w-5 text-[#e8c87a]" />
              <span>A Short History of the Championship</span>
            </h3>

            <div className="relative space-y-3 pl-7 before:absolute before:bottom-2 before:left-[9px] before:top-2 before:w-[2px] before:bg-gradient-to-b before:from-[#e8c87a] before:via-[#8b5cf6] before:to-[#4c1d95] sm:pl-9">
              {LEGACY_TIMELINE.map((event) => (
                <div
                  key={event.date}
                  className={`relative rounded-[13px] border p-4 transition ${
                    event.highlight
                      ? 'border-[rgba(232,200,122,0.32)] bg-[rgba(44,22,82,0.78)]'
                      : 'border-[rgba(178,143,255,0.16)] bg-[rgba(24,12,48,0.68)] hover:border-[rgba(196,181,253,0.32)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[25px] top-5 h-3.5 w-3.5 rounded-full border-2 border-[#0e071a] sm:-left-[33px] ${
                      event.highlight
                        ? 'bg-[#e8c87a] shadow-[0_0_0_4px_rgba(232,200,122,0.18)]'
                        : 'bg-[#a78bfa]'
                    }`}
                  />
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-[var(--font-num)] text-[17px] font-extrabold text-[#e8c87a]">
                      {event.date}
                    </span>
                    <strong className="font-[var(--font-display)] text-[16.5px] font-bold text-[#f6f2ff]">
                      {event.title}
                    </strong>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-[1.58] text-[#c4b5fd]">
                    {event.details}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Compact Editorial Rules */}
          <div className="mt-10 rounded-[14px] border border-[rgba(178,143,255,0.16)] bg-[rgba(20,10,40,0.65)] p-5">
            <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#a78bfa]">
              Editorial Rules
            </div>
            <ul className="grid grid-cols-1 gap-2.5 text-[12.5px] text-[#c4b5fd] md:grid-cols-2">
              {LEGACY_EDITORIAL_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8c87a]" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 2: Interactive 70-Season Champions Archive */}
      <section
        id="legacy-champions"
        className="section-alt scroll-mt-[132px] border-t border-[rgba(178,143,255,0.16)] py-14 sm:py-20"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#a78bfa]">
                <Trophy className="h-3.5 w-3.5 text-[#e8c87a]" />
                <span>Champions Archive · 1956/57 – 2025/26</span>
              </div>
              <h2 className="font-[var(--font-display)] text-[clamp(30px,3.8vw,46px)] font-bold leading-[1.1] text-[#f6f2ff]">
                All 70 League Champions
              </h2>
              <p className="mt-2 max-w-[660px] text-[14.5px] text-[#b8a5de]">
                Filter by historical era, club, or professional Botola Pro era (2011/12 onward).
              </p>
            </div>

            <div className="rounded-[10px] border border-[rgba(232,200,122,0.3)] bg-[rgba(232,200,122,0.1)] px-3.5 py-2 font-[var(--font-num)] text-[14px] font-bold text-[#e8c87a]">
              Showing {filteredChampions.length} of {LEGACY_CHAMPIONS.length} seasons
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="mb-5 flex flex-col gap-3 rounded-[14px] border border-[rgba(178,143,255,0.2)] bg-[rgba(26,13,52,0.82)] p-3.5 sm:p-4">
            <div className="flex flex-wrap gap-1.5">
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
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition ${
                    eraFilter === opt.key
                      ? 'border-[#e8c87a]/65 bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white shadow'
                      : 'border-[rgba(178,143,255,0.18)] bg-[rgba(139,92,246,0.08)] text-[#c4b5fd] hover:border-[#a78bfa] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(200px,280px)_1fr_auto]">
              <select
                value={clubFilter}
                onChange={(e) => setClubFilter(e.target.value)}
                aria-label="Filter champions by club"
                className="select-arrow cursor-pointer rounded-[9px] border border-[rgba(178,143,255,0.24)] bg-[rgba(14,7,30,0.85)] px-3 py-2 text-[12.5px] font-medium text-[#f6f2ff] focus:border-[#a78bfa] focus:outline-none"
              >
                <option value="all">All 20 champion clubs</option>
                {uniqueChampionClubs.map(([name, count]) => (
                  <option key={name} value={name}>
                    {name} ({count} {count === 1 ? 'title' : 'titles'})
                  </option>
                ))}
              </select>

              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a78bfa]" />
                <input
                  type="search"
                  value={championQuery}
                  onChange={(e) => setChampionQuery(e.target.value)}
                  placeholder="Search season (e.g. 1995/96), club, or note…"
                  className="w-full rounded-[9px] border border-[rgba(178,143,255,0.24)] bg-[rgba(14,7,30,0.85)] py-2 pl-9 pr-3 text-[12.5px] text-[#f6f2ff] placeholder-[#8b7aa8] focus:border-[#a78bfa] focus:outline-none"
                />
              </label>

              {(eraFilter !== 'all' || clubFilter !== 'all' || championQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setEraFilter('all');
                    setClubFilter('all');
                    setChampionQuery('');
                  }}
                  className="cursor-pointer rounded-[9px] border border-[rgba(178,143,255,0.22)] bg-[rgba(139,92,246,0.14)] px-3.5 py-2 text-[12px] font-semibold text-[#e9d5ff] transition hover:border-[#e8c87a]/60 hover:text-[#e8c87a]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {activeEraMeta?.callout && (
            <div className="mb-4 rounded-[11px] border border-[rgba(167,139,250,0.28)] border-l-4 border-l-[#a78bfa] bg-[rgba(36,18,68,0.72)] px-4 py-3 text-[12.5px] text-[#d8c8ff]">
              <strong className="mr-1.5 text-[#e8c87a]">{activeEraMeta.range}:</strong>
              {activeEraMeta.callout}
            </div>
          )}

          {/* Champions Table */}
          <div className="overflow-hidden rounded-[14px] border border-[rgba(178,143,255,0.22)] bg-[rgba(15,8,30,0.82)] shadow-[0_20px_50px_rgba(4,1,12,0.45)]">
            <div className="thin-scrollbar max-h-[560px] overflow-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-[#26134b] text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#d8c8ff]">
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
                      <tr
                        key={row.season}
                        className="text-[13px] transition hover:bg-[rgba(139,92,246,0.14)]"
                      >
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
                                  onClick={() => onOpenClubSheet(row.code)}
                                  className="cursor-pointer font-bold text-[#f6f2ff] transition hover:text-[#e8c87a]"
                                >
                                  {row.champion}
                                </button>
                              ) : (
                                <span className="font-bold text-[#f6f2ff]">{row.champion}</span>
                              )}
                              {row.streakTag && (
                                <span className="rounded-[4px] border border-[rgba(232,200,122,0.34)] bg-[rgba(232,200,122,0.14)] px-1.5 py-[1px] text-[9.5px] font-bold uppercase tracking-[0.04em] text-[#e8c87a]">
                                  {row.streakTag}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          {row.proEra ? (
                            <span className="inline-flex rounded-full border border-[rgba(196,181,253,0.38)] bg-[rgba(124,58,237,0.28)] px-2 py-0.5 text-[10px] font-bold text-[#ede9fe]">
                              Botola Pro
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full border border-[rgba(178,143,255,0.18)] bg-[rgba(139,92,246,0.08)] px-2 py-0.5 text-[10px] font-medium text-[#b8a5de]">
                              National Era
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pl-3 pr-4 text-[12px] text-[#b8a5de]">
                          {row.note || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredChampions.length === 0 && (
                <div className="px-4 py-10 text-center text-[13px] text-[#9a8bb8]">
                  No seasons match your current filter.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Championship Records & Visual Ranking */}
      <section
        id="legacy-records"
        className="scroll-mt-[132px] border-t border-[rgba(178,143,255,0.16)] py-14 sm:py-20"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-8">
            <div className="mb-2 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#a78bfa]">
              <Award className="h-3.5 w-3.5 text-[#e8c87a]" />
              <span>Honours &amp; Title Counts</span>
            </div>
            <h2 className="font-[var(--font-display)] text-[clamp(30px,3.8vw,46px)] font-bold leading-[1.1] text-[#f6f2ff]">
              Championship Records
            </h2>
            <p className="mt-2 max-w-[680px] text-[14.5px] text-[#b8a5de]">
              Post-independence ranking across 70 completed seasons (1956/57 through 2025/26).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
            {/* Horizontal Bar Ranking */}
            <div className="rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[rgba(22,11,44,0.8)] p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd]">
                <span>All-Time Botola Title Ranking</span>
                <span className="text-[#e8c87a]">22 Record</span>
              </div>

              <div className="space-y-3">
                {LEGACY_TITLE_RECORDS.map((rec, idx) => {
                  const pct = Math.max(6, Math.round((rec.titles / 22) * 100));
                  return (
                    <div key={rec.club} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="w-5 shrink-0 text-right font-[var(--font-num)] text-[12px] font-bold text-[#9a8bb8]">
                            {idx + 1}
                          </span>
                          <LegacyClubMark code={rec.code} team={teamByCode[rec.code]} size="xs" />
                          <span className="truncate font-bold text-[#f6f2ff]">{rec.club}</span>
                        </div>
                        <span className="font-[var(--font-num)] text-[17px] font-extrabold text-[#e8c87a]">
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
                      {rec.context && (
                        <div className="ml-7 text-[11px] text-[#9a8bb8]">{rec.context}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Wydad Record Spotlight + All-Time Record */}
            <div className="space-y-5">
              <div className="rounded-[16px] border border-[rgba(232,200,122,0.42)] bg-[radial-gradient(circle_at_85%_10%,rgba(232,200,122,0.2),transparent_52%),linear-gradient(155deg,rgba(56,28,104,0.9),rgba(20,10,42,0.95))] p-5 shadow-[0_20px_50px_rgba(4,1,14,0.45)]">
                <div className="mb-4 flex items-center gap-3">
                  <ClubBadge code="WAC" team={teamByCode['WAC']} size="lg" />
                  <div>
                    <h3 className="font-[var(--font-display)] text-[20px] font-extrabold leading-tight text-[#f6f2ff]">
                      Wydad Casablanca
                    </h3>
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#e8c87a]">
                      Greatest Team in Botola History
                    </span>
                  </div>
                </div>

                <div className="rounded-[12px] border border-[rgba(232,200,122,0.48)] bg-gradient-to-br from-[#e8c87a] to-[#c99b3b] px-4 py-4 text-center shadow-lg">
                  <div className="font-[var(--font-num)] text-[52px] font-extrabold leading-none text-[#180a2f]">
                    22
                  </div>
                  <div className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#180a2f]">
                    Botola Titles
                  </div>
                </div>

                <p className="mt-3.5 text-[12.5px] leading-[1.58] text-[#e9d5ff]">
                  Wydad AC leads all Moroccan clubs with <strong className="text-[#e8c87a]">22 Botola titles</strong>, cementing its place as the greatest team in all of Botola history.
                </p>
              </div>

              {/* Overall Historical Record (109 titles since 1915/16) */}
              <div className="rounded-[16px] border border-[rgba(178,143,255,0.2)] bg-[rgba(22,11,44,0.8)] p-5">
                <div className="mb-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#a78bfa]">
                  Overall Record · 1915/16 – 2025/26
                </div>
                <p className="mb-3.5 text-[11.5px] text-[#9a8bb8]">
                  RSSSF broader total (109 titles including pre-independence Morocco League):
                </p>
                <div className="divide-y divide-[rgba(178,143,255,0.1)]">
                  {LEGACY_ALL_TIME_RECORDS.map((row) => (
                    <div key={row.club} className="flex items-center justify-between gap-2 py-2 text-[12.5px]">
                      <div className="flex min-w-0 items-center gap-2">
                        <LegacyClubMark code={row.code} team={teamByCode[row.code]} size="xs" />
                        <div className="min-w-0">
                          <span className="block truncate font-semibold text-[#f6f2ff]">
                            {row.club}
                          </span>
                          {row.note && (
                            <span className="block truncate text-[10px] text-[#9a8bb8]">
                              {row.note}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="font-[var(--font-num)] text-[16px] font-extrabold text-[#e8c87a]">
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

      {/* SECTION 4: Club Origins (20 Champions) & 16 Clubs in 2026/27 */}
      <section
        id="legacy-clubs"
        className="section-alt scroll-mt-[132px] border-t border-[rgba(178,143,255,0.16)] py-14 sm:py-20"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#a78bfa]">
                <Shield className="h-3.5 w-3.5 text-[#e8c87a]" />
                <span>Heritage &amp; Foundations</span>
              </div>
              <h2 className="font-[var(--font-display)] text-[clamp(30px,3.8vw,46px)] font-bold leading-[1.1] text-[#f6f2ff]">
                Club Origins &amp; Directory
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-[rgba(178,143,255,0.2)] bg-[rgba(16,8,34,0.75)] p-1">
                <button
                  type="button"
                  onClick={() => setOriginMode('champions')}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-bold transition ${
                    originMode === 'champions'
                      ? 'bg-[#7c3aed] text-white shadow'
                      : 'text-[#b8a5de] hover:text-white'
                  }`}
                >
                  20 League Champions
                </button>
                <button
                  type="button"
                  onClick={() => setOriginMode('current')}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-bold transition ${
                    originMode === 'current'
                      ? 'bg-[#7c3aed] text-white shadow'
                      : 'text-[#b8a5de] hover:text-white'
                  }`}
                >
                  16 Clubs (2026/27)
                </button>
              </div>

              <label className="relative min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a78bfa]" />
                <input
                  type="search"
                  value={originQuery}
                  onChange={(e) => setOriginQuery(e.target.value)}
                  placeholder="Search club, city, year…"
                  className="w-full rounded-full border border-[rgba(178,143,255,0.22)] bg-[rgba(14,7,30,0.82)] py-1.5 pl-9 pr-3 text-[12px] text-[#f6f2ff] placeholder-[#8b7aa8] focus:border-[#a78bfa] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {originMode === 'champions' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {filteredOrigins.map((c) => {
                const hasLogo = KNOWN_LOGO_CODES.has(c.code);
                return (
                  <article
                    key={c.club}
                    className="flex flex-col rounded-[14px] border border-[rgba(178,143,255,0.18)] bg-[rgba(26,13,52,0.72)] p-4 transition hover:border-[rgba(232,200,122,0.4)]"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <LegacyClubMark code={c.code} team={teamByCode[c.code]} size="md" />
                        <div className="min-w-0">
                          <h3 className="truncate font-[var(--font-display)] text-[15px] font-bold leading-tight text-[#f6f2ff]">
                            {c.club}
                          </h3>
                          <span className="font-[var(--font-num)] text-[13px] font-extrabold text-[#e8c87a]">
                            Est. {c.founding}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2.5 flex-1 text-[11.5px] leading-[1.5] text-[#b8a5de]">
                      {c.note}
                    </p>
                    {hasLogo && (
                      <button
                        type="button"
                        onClick={() => onOpenClubSheet(c.code)}
                        className="mt-3 self-start cursor-pointer text-[11px] font-semibold text-[#a78bfa] transition hover:text-[#e8c87a]"
                      >
                        Squad &amp; formation →
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {filteredCurrentClubs.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => onOpenClubSheet(c.code)}
                  className="group flex cursor-pointer flex-col rounded-[14px] border border-[rgba(178,143,255,0.18)] bg-[rgba(26,13,52,0.72)] p-4 text-left transition hover:-translate-y-0.5 hover:border-[rgba(232,200,122,0.48)]"
                >
                  <div className="flex items-center gap-2.5">
                    <ClubBadge code={c.code} team={teamByCode[c.code]} size="md" />
                    <div className="min-w-0">
                      <h3 className="truncate font-[var(--font-display)] text-[15px] font-bold leading-tight text-[#f6f2ff] transition group-hover:text-[#e8c87a]">
                        {c.club}
                      </h3>
                      <div className="text-[11px] text-[#9a8bb8]">
                        {c.city} ·{' '}
                        <span className="font-[var(--font-num)] font-bold text-[#e8c87a]">
                          {c.founding}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2.5 flex-1 text-[11.5px] leading-[1.5] text-[#b8a5de]">
                    {c.note}
                  </p>
                  <span className="mt-3 text-[11px] font-semibold text-[#a78bfa] transition group-hover:text-[#e8c87a]">
                    Open formation &amp; squad →
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Important date qualifications */}
          <div className="mt-7 rounded-[14px] border border-[rgba(178,143,255,0.16)] bg-[rgba(18,9,36,0.7)] p-5">
            <h3 className="mb-3 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#e8c87a]">
              Important Date Qualifications
            </h3>
            <ul className="space-y-2 text-[12px] leading-[1.55] text-[#c4b5fd]">
              {LEGACY_DATE_QUALIFICATIONS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a78bfa]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 5: Stars & Icons + Modern Coaching Spotlight */}
      <section
        id="legacy-icons"
        className="scroll-mt-[132px] border-t border-[rgba(178,143,255,0.16)] py-14 sm:py-20"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-8">
            <div className="mb-2 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#a78bfa]">
              <Sparkles className="h-3.5 w-3.5 text-[#e8c87a]" />
              <span>Legends &amp; Coaching Chapter</span>
            </div>
            <h2 className="font-[var(--font-display)] text-[clamp(30px,3.8vw,46px)] font-bold leading-[1.1] text-[#f6f2ff]">
              Stars of Moroccan Football
            </h2>
            <p className="mt-2 max-w-[700px] text-[14.5px] text-[#b8a5de]">
              Selected icons whose stories illuminate the eras, styles, and identity of Moroccan
              football — from the pre-independence pioneer era to modern continental glory.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {LEGACY_ICONS.map((icon) => {
              const isCoach = icon.spotlight === 'coach';
              const isPrewar = icon.spotlight === 'prewar';

              return (
                <article
                  key={icon.name}
                  className={`relative flex flex-col overflow-hidden rounded-[16px] border p-5 transition duration-200 hover:-translate-y-0.5 ${
                    isCoach
                      ? 'border-[rgba(232,200,122,0.42)] bg-[linear-gradient(155deg,rgba(62,30,114,0.88),rgba(22,10,42,0.94))]'
                      : 'border-[rgba(178,143,255,0.2)] bg-[rgba(26,13,52,0.78)] hover:border-[rgba(196,181,253,0.4)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[3px] ${
                      isCoach
                        ? 'bg-gradient-to-r from-[#e8c87a] to-[#f5dfa2]'
                        : isPrewar
                          ? 'bg-gradient-to-r from-[#c026d3] to-[#e8c87a]'
                          : 'bg-gradient-to-r from-[#8b5cf6] to-[#d8b4fe]'
                    }`}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-full border font-[var(--font-display)] text-[16px] font-extrabold shadow-md ${
                        isCoach
                          ? 'border-[#f5dfa2]/60 bg-gradient-to-br from-[#e8c87a] to-[#b58424] text-[#170a2e]'
                          : 'border-[#d8b4fe]/45 bg-gradient-to-br from-[#7c3aed] to-[#4c1d95] text-white'
                      }`}
                    >
                      {icon.initials}
                    </span>
                    <span className="rounded-full border border-[rgba(196,181,253,0.22)] bg-[rgba(12,6,26,0.6)] px-2.5 py-0.5 text-[10px] font-semibold text-[#c4b5fd]">
                      {icon.era}
                    </span>
                  </div>

                  <h3 className="mt-4 font-[var(--font-display)] text-[21px] font-extrabold leading-tight text-[#f6f2ff]">
                    {icon.name}
                  </h3>
                  <div className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.11em] text-[#e8c87a]">
                    {icon.subtitle}
                  </div>
                  <p className="mt-3 flex-1 text-[12.5px] leading-[1.6] text-[#c4b5fd]">
                    {icon.summary}
                  </p>
                  <div className="mt-4 border-t border-[rgba(178,143,255,0.14)] pt-2.5 text-[10.5px] text-[#9a8bb8]">
                    {icon.source}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: Data Rules & Verified Sources */}
      <section
        id="legacy-sources"
        className="section-alt scroll-mt-[132px] border-t border-[rgba(178,143,255,0.16)] py-14 sm:py-20"
      >
        <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-8">
            <div className="mb-2 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#a78bfa]">
              <BookOpen className="h-3.5 w-3.5 text-[#e8c87a]" />
              <span>Methodology &amp; Verification</span>
            </div>
            <h2 className="font-[var(--font-display)] text-[clamp(28px,3.4vw,40px)] font-bold leading-[1.12] text-[#f6f2ff]">
              Data Rules &amp; Sources
            </h2>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LEGACY_DATA_RULES.map((rule) => (
              <div
                key={rule.title}
                className="rounded-[13px] border border-[rgba(178,143,255,0.18)] bg-[rgba(26,13,52,0.72)] p-4"
              >
                <div className="text-[13px] font-bold text-[#e8c87a]">{rule.title}</div>
                <p className="mt-1.5 text-[12px] leading-[1.55] text-[#c4b5fd]">{rule.detail}</p>
              </div>
            ))}
          </div>

          <div className="mb-8 rounded-[12px] border border-[rgba(232,200,122,0.3)] border-l-4 border-l-[#e8c87a] bg-[rgba(42,20,78,0.72)] px-4 py-3.5 text-[13px] italic text-[#f6f2ff]">
            &ldquo;A trustworthy football archive is not the one with the most numbers. It is the
            one that tells readers where each number came from, what it counts and what it does not
            count.&rdquo;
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
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#e8c87a] transition hover:text-white"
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
                className="cursor-pointer rounded-full border border-[rgba(196,181,253,0.28)] bg-[rgba(139,92,246,0.14)] px-4 py-1.5 text-[12px] font-semibold text-[#e9d5ff] transition hover:border-[#e8c87a]/60 hover:text-[#e8c87a]"
              >
                {showAllSources
                  ? 'Show fewer sources'
                  : `Show all ${LEGACY_SOURCES.length} sources`}
              </button>

              <span className="text-[11px] text-[#9a8bb8]">
                Scope: completed seasons through 2025/26 · verified 26 December 2026.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
