import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  Crown,
  FileText,
  MapPin,
  Newspaper,
  Shield,
  ShieldCheck,
  Table2,
  Users,
} from 'lucide-react';
import { BotolaData, Match, Team } from '../types/botola';
import { longDate } from '../utils/format';
import { BotolaCrest, ClubBadge } from './BrandAssets';
import { AppPage } from './Header';
import { ClubModalTab } from './ClubSquadModal';

interface HeroSectionProps {
  data: BotolaData;
  teamByName: Record<string, Team>;
  onOpenMatchSheet: (match: Match, tab: 'xi' | 'squads') => void;
  onOpenClubSheet: (clubCode: string, tab?: ClubModalTab) => void;
  onNavigatePage: (page: AppPage) => void;
  onOpenPro2?: () => void;
}

export function HeroSection({
  data,
  teamByName,
  onOpenMatchSheet,
  onOpenClubSheet,
  onNavigatePage,
  onOpenPro2,
}: HeroSectionProps) {
  const opener = data.matches[0];
  const homeTeam = opener ? teamByName[opener.home] : undefined;
  const awayTeam = opener ? teamByName[opener.away] : undefined;

  const stats: Array<{
    num: string;
    small?: string;
    label: string;
    sub: string;
    action?: () => void;
  }> = [
    {
      num: String(data.meta.clubs),
      label: 'Clubs',
      sub: 'View all squads & formations',
      action: () => onOpenClubSheet(data.teams[0]?.code ?? 'WAC', 'all'),
    },
    {
      num: String(data.meta.rounds),
      label: 'Rounds',
      sub: 'Open match schedule',
      action: () => onNavigatePage('schedule'),
    },
    {
      num: String(data.meta.fixtures),
      label: 'Fixtures',
      sub: 'Standings & score tracker',
      action: () => onNavigatePage('classement'),
    },
    {
      num: '13 Aug',
      small: '’27',
      label: 'Season span',
      sub: 'Open season calendar',
      action: () => onNavigatePage('calendar'),
    },
  ];

  const pageLinks: Array<{
    page: AppPage;
    title: string;
    subtitle: string;
    icon: typeof CalendarDays;
    highlight?: boolean;
  }> = [
    {
      page: 'schedule',
      title: 'Schedule',
      subtitle: 'All 30 rounds, filters & match options',
      icon: CalendarDays,
    },
    {
      page: 'classement',
      title: 'Classement',
      subtitle: 'Interactive table & score entry',
      icon: Table2,
    },
    {
      page: 'calendar',
      title: 'Calendar',
      subtitle: 'Big Round R10/R25, CAF & FIFA windows',
      icon: Crown,
      highlight: true,
    },
    {
      page: 'clubs',
      title: 'Clubs',
      subtitle: '16 clubs, stadiums, lineups & coaches',
      icon: Shield,
    },
    {
      page: 'officials',
      title: 'Officials',
      subtitle: 'Proposed referee pool & assignments',
      icon: Users,
    },
    {
      page: 'notes',
      title: 'Notes',
      subtitle: 'Planning assumptions & sources',
      icon: FileText,
    },
  ];

  return (
    <section className="pb-12 pt-7 sm:pb-14 sm:pt-[76px]">
      <div className="mx-auto w-[min(1240px,calc(100%-28px))] sm:w-[min(1240px,calc(100%-48px))]">
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] lg:gap-12">
          <div>
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[rgba(167,139,250,0.28)] bg-[rgba(139,92,246,0.13)] px-3 py-1.5 pl-2 text-[9.5px] font-bold tracking-[0.13em] text-[#d8c8ff] sm:gap-2.5 sm:px-3.5 sm:text-[10.5px] sm:tracking-[0.16em]">
              <BotolaCrest className="h-5 w-4 shrink-0 sm:h-6 sm:w-5" />
              <span className="truncate">PROPOSED SEASON · MOROCCAN FOOTBALL</span>
            </div>

            <h1 className="my-4 flex items-center gap-3 font-[var(--font-display)] text-[clamp(38px,11vw,82px)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#f6f2ff] sm:my-5 sm:gap-5">
              <BotolaCrest className="h-14 w-12 shrink-0 drop-shadow-[0_8px_24px_rgba(139,92,246,0.45)] sm:h-24 sm:w-20" />
              <span>
                Botola Pro
                <br />
                <span className="gradient-hero-text">{data.meta.season}</span>
              </span>
            </h1>

            <p className="max-w-[560px] text-[14.5px] leading-[1.65] text-[#b1a3cc] sm:text-[17px] sm:leading-[1.7]">
              The complete 30-round double round-robin fixture programme. Explore every kick-off,
              stadium, referee and international window in one clean, match-day ready view.
            </p>

            <div className="no-print mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigatePage('schedule')}
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[rgba(233,213,255,0.32)] bg-gradient-to-br from-[#a78bfa] via-[#7c3aed] to-[#6d28d9] px-6 py-3.5 text-[14px] font-semibold text-white shadow-[0_14px_34px_rgba(124,58,237,0.36)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(139,92,246,0.5)] active:scale-[0.98] sm:w-auto"
              >
                <span>Explore match schedule</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <div className="grid grid-cols-2 gap-2.5 sm:contents">
                <button
                  type="button"
                  onClick={() => onOpenClubSheet(data.teams[0]?.code ?? 'WAC', 'all')}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(196,181,253,0.34)] bg-[rgba(139,92,246,0.08)] px-4 py-3 text-[13.5px] font-semibold text-[#d8c8ff] transition hover:border-[#e8c87a]/60 hover:bg-[rgba(139,92,246,0.18)] hover:text-[#e8c87a] active:scale-[0.98] sm:px-5 sm:text-[14px]"
                >
                  Clubs &amp; squads
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePage('calendar')}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(196,181,253,0.22)] bg-transparent px-4 py-3 text-[13.5px] font-semibold text-[#b8a5de] transition hover:border-[#a78bfa] hover:bg-[rgba(139,92,246,0.14)] hover:text-[#f6f2ff] active:scale-[0.98] sm:px-5 sm:text-[14px]"
                >
                  Calendar
                </button>
              </div>
            </div>

            <p className="mt-7 flex max-w-[540px] items-start gap-2.5 text-[12px] text-[#9a8bb8]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#e8c87a]" />
              <span>
                Planning model based on the supplied fixture planner — not an official FRMF / LNFP
                announcement.
              </span>
            </p>
          </div>

          {opener && (
            <aside
              aria-label="Opening match spotlight"
              className="relative max-w-[500px] overflow-hidden rounded-[22px] border border-[rgba(196,181,253,0.34)] bg-[radial-gradient(circle_at_80%_10%,rgba(192,38,211,0.22),transparent_50%),linear-gradient(160deg,rgba(58,31,104,0.88),rgba(24,13,45,0.94))] p-4 shadow-[0_24px_60px_rgba(5,2,14,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-6 lg:max-w-none"
            >
              <div className="zellige-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

              <div className="relative flex flex-wrap items-center gap-2">
                <BotolaCrest className="h-7 w-6 shrink-0 sm:h-8 sm:w-7" />
                <span className="text-[10px] font-bold tracking-[0.14em] text-[#e8c87a] sm:tracking-[0.17em]">
                  OPENING · ROUND 01
                </span>
                <span className="ml-auto text-right text-[11px] font-semibold text-[#d8c8ff] sm:text-[11.5px]">
                  {longDate(opener.date)}
                </span>
              </div>

              <div className="relative my-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenClubSheet(opener.homeCode, 'formation')}
                  title={`View ${opener.home} formation, players & coach`}
                  className="group flex cursor-pointer flex-col items-center gap-3 rounded-[14px] p-2 text-center transition hover:bg-[rgba(139,92,246,0.14)]"
                >
                  <ClubBadge code={opener.homeCode} team={homeTeam} size="xl" />
                  <div>
                    <strong className="block font-[var(--font-display)] text-[15px] font-bold leading-tight text-[#f6f2ff] transition group-hover:text-[#e8c87a] sm:text-[17px]">
                      {opener.home}
                    </strong>
                    <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a8bb8]">
                      Home · Squad
                    </span>
                  </div>
                </button>

                <div className="flex flex-col items-center gap-2.5">
                  <em className="inline-flex items-center gap-2 font-[var(--font-num)] text-[22px] font-bold not-italic tracking-[0.06em] text-[#e8c87a]">
                    <span className="h-px w-4 bg-gradient-to-r from-transparent to-[#e8c87a] sm:w-5" />
                    VS
                    <span className="h-px w-4 bg-gradient-to-l from-transparent to-[#e8c87a] sm:w-5" />
                  </em>
                  <b className="rounded-md border border-[rgba(232,200,122,0.3)] bg-[rgba(232,200,122,0.13)] px-2.5 py-0.5 font-[var(--font-num)] text-[20px] font-bold text-[#e8c87a]">
                    {opener.kickoff}
                  </b>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenClubSheet(opener.awayCode, 'formation')}
                  title={`View ${opener.away} formation, players & coach`}
                  className="group flex cursor-pointer flex-col items-center gap-3 rounded-[14px] p-2 text-center transition hover:bg-[rgba(139,92,246,0.14)]"
                >
                  <ClubBadge code={opener.awayCode} team={awayTeam} size="xl" />
                  <div>
                    <strong className="block font-[var(--font-display)] text-[15px] font-bold leading-tight text-[#f6f2ff] transition group-hover:text-[#e8c87a] sm:text-[17px]">
                      {opener.away}
                    </strong>
                    <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a8bb8]">
                      Away · Squad
                    </span>
                  </div>
                </button>
              </div>

              <div className="relative grid gap-2 border-t border-[rgba(178,143,255,0.16)] pt-4 text-[12px] text-[#b1a3cc]">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#a78bfa]" />
                  <span>
                    <strong className="font-semibold text-[#f6f2ff]">{opener.stadium}</strong> ·{' '}
                    {opener.city}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#a78bfa]" />
                    <span>
                      Referee (proposed):{' '}
                      <strong className="font-semibold text-[#f6f2ff]">{opener.referee}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenMatchSheet(opener, 'xi')}
                    className="no-print shrink-0 cursor-pointer rounded-md border border-[rgba(167,139,250,0.3)] bg-[rgba(139,92,246,0.15)] px-2.5 py-1 text-[10.5px] font-semibold text-[#d8c8ff] transition hover:border-[#e8c87a]/60 hover:text-[#e8c87a]"
                  >
                    Lineups →
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-3.5 lg:grid-cols-4">
          {stats.map((s) =>
            s.action ? (
              <button
                key={s.label}
                type="button"
                onClick={s.action}
                className="group relative cursor-pointer overflow-hidden rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] px-4 py-4 text-left backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[rgba(232,200,122,0.5)] sm:px-[22px] sm:py-5"
              >
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 top-0 w-[3px] bg-gradient-to-b from-[#e8c87a] to-[#c026d3]"
                />
                <div className="font-[var(--font-num)] text-[32px] font-extrabold leading-none tracking-[-0.01em] text-[#f6f2ff] transition group-hover:text-[#e8c87a] sm:text-[38px]">
                  {s.num}
                  {s.small && (
                    <small className="ml-0.5 text-[16px] font-semibold text-[#d8c8ff]">
                      {s.small}
                    </small>
                  )}
                </div>
                <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.13em] text-[#b1a3cc]">
                  {s.label}
                </div>
                <div className="mt-0.5 text-[12px] text-[#a78bfa] transition group-hover:text-[#e8c87a]">
                  {s.sub} →
                </div>
              </button>
            ) : (
              <div
                key={s.label}
                className="relative overflow-hidden rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] px-4 py-4 backdrop-blur-md sm:px-[22px] sm:py-5"
              >
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 top-0 w-[3px] bg-gradient-to-b from-[#a78bfa] to-[#c026d3]"
                />
                <div className="font-[var(--font-num)] text-[32px] font-extrabold leading-none tracking-[-0.01em] text-[#f6f2ff] sm:text-[38px]">
                  {s.num}
                  {s.small && (
                    <small className="ml-0.5 text-[16px] font-semibold text-[#d8c8ff]">
                      {s.small}
                    </small>
                  )}
                </div>
                <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.13em] text-[#b1a3cc]">
                  {s.label}
                </div>
                <div className="mt-0.5 text-[12px] text-[#9a8bb8]">{s.sub}</div>
              </div>
            )
          )}
        </div>

        {/* Explore Dedicated Pages */}
        <div className="mt-10 sm:mt-12">
          <div className="mb-4 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#a78bfa]">
            <span className="text-[11px] text-[#e8c87a]">✦</span>
            <span>Browse Season Pages</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pageLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigatePage(item.page)}
                  className={`group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${
                    item.highlight
                      ? 'border-[rgba(232,200,122,0.42)] bg-[linear-gradient(135deg,rgba(46,24,78,0.86),rgba(32,18,46,0.92))] hover:border-[#f5dfa2]'
                      : 'border-[rgba(178,143,255,0.18)] bg-[rgba(31,18,56,0.68)] hover:border-[rgba(196,181,253,0.45)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                        item.highlight
                          ? 'border-[rgba(245,223,162,0.45)] bg-[rgba(232,200,122,0.14)] text-[#f5dfa2]'
                          : 'border-[rgba(196,181,253,0.22)] bg-[rgba(139,92,246,0.16)] text-[#d8c8ff]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <strong className="block font-[var(--font-display)] text-[16px] font-bold text-[#f6f2ff] transition group-hover:text-[#f5dfa2]">
                        {item.title}
                      </strong>
                      <span className="block truncate text-[12px] text-[#b1a3cc]">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#a78bfa] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#f5dfa2]" />
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigatePage('news')}
              className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[rgba(196,181,253,0.34)] bg-[linear-gradient(120deg,rgba(48,22,90,0.86),rgba(19,10,38,0.96))] px-5 py-4 text-left transition hover:-translate-y-0.5 hover:border-[#f5dfa2]"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex shrink-0 flex-col leading-none">
                  <span className="font-[var(--font-display)] text-[17px] font-extrabold tracking-[0.02em] text-[#f6f2ff]">
                    BOTOLA PRO
                  </span>
                  <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text font-[var(--font-display)] text-[17px] font-extrabold tracking-[0.02em] text-transparent">
                    NEWS
                  </span>
                </div>
                <div className="min-w-0 border-l border-[rgba(196,181,253,0.26)] pl-4">
                  <strong className="flex items-center gap-1.5 font-[var(--font-display)] text-[14.5px] font-bold text-[#f6f2ff]">
                    <Newspaper className="h-3.5 w-3.5 shrink-0 text-[#e8c87a]" />
                    Editorial Desk · 2027/28
                  </strong>
                  <span className="block truncate text-[12px] text-[#cbbde4]">
                    Big Round previews, CAF windows &amp; venue notes
                  </span>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#f5dfa2] transition group-hover:translate-x-0.5">
                Read
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigatePage('legacy')}
              className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[rgba(232,200,122,0.36)] bg-[linear-gradient(120deg,rgba(44,21,82,0.86),rgba(19,10,38,0.96))] px-5 py-4 text-left transition hover:-translate-y-0.5 hover:border-[#f5dfa2]"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex shrink-0 flex-col leading-none">
                  <span className="font-[var(--font-display)] text-[17px] font-extrabold tracking-[0.02em] text-[#f6f2ff]">
                    BOTOLA
                  </span>
                  <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text font-[var(--font-display)] text-[17px] font-extrabold tracking-[0.02em] text-transparent">
                    LEGACY
                  </span>
                </div>
                <div className="min-w-0 border-l border-[rgba(232,200,122,0.28)] pl-4">
                  <strong className="block font-[var(--font-display)] text-[14.5px] font-bold text-[#f6f2ff]">
                    Moroccan Football Archive · 1956–2026
                  </strong>
                  <span className="block truncate text-[12px] text-[#cbbde4]">
                    70 seasons, champions roll &amp; Wydad’s 22 titles
                  </span>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#f5dfa2] transition group-hover:translate-x-0.5">
                Open
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>

            {onOpenPro2 && (
              <button
                type="button"
                onClick={onOpenPro2}
                className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[#C4B5FD] bg-white px-5 py-4 text-left shadow-lg transition hover:-translate-y-0.5 hover:bg-[#F8F7FC]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <img
                    src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                    alt="Botola Pro 2 Inwi logo"
                    className="h-11 w-9 shrink-0 object-contain"
                  />
                  <div className="min-w-0 border-l border-[#DDD6FE] pl-3.5">
                    <strong className="block font-[var(--font-display)] text-[14.5px] font-bold text-[#201A2E]">
                      Botola Pro 2 · 2027/28
                    </strong>
                    <span className="block truncate text-[12px] text-[#5B5270]">
                      16 clubs, 30 rounds &amp; 240 proposed matches
                    </span>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#4C1D95] transition group-hover:translate-x-0.5">
                  Open
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
