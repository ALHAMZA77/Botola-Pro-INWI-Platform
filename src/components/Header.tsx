import { useEffect, useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { Team } from '../types/botola';
import { BotolaCrest, ClubBadge } from './BrandAssets';
import {
  ACCOUNT_CHANGED_EVENT,
  PublicAccount,
  getCurrentAccount,
} from '../lib/localAccount';

export type AppPage =
  | 'home'
  | 'schedule'
  | 'classement'
  | 'calendar'
  | 'clubs'
  | 'officials'
  | 'notes'
  | 'news'
  | 'legacy'
  | 'account';

interface HeaderProps {
  currentPage: AppPage;
  onNavigatePage: (page: AppPage) => void;
  onOpenPro2?: () => void;
  teamByCode?: Record<string, Team>;
}

const NAV_ITEMS: Array<{ id: Exclude<AppPage, 'home' | 'legacy' | 'account'>; label: string }> = [
  { id: 'schedule', label: 'Schedule' },
  { id: 'classement', label: 'Classement' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'clubs', label: 'Clubs' },
  { id: 'news', label: 'News' },
  { id: 'officials', label: 'Officials' },
  { id: 'notes', label: 'Notes' },
];

const PAGE_SUBTITLE: Record<AppPage, string> = {
  home: '2027 / 28 FIXTURE PROGRAMME',
  news: 'BOTOLA PRO EDITORIAL DESK',
  schedule: 'MATCH CENTRE · 30 ROUNDS',
  classement: 'LIVE STANDINGS & SCORES',
  calendar: 'SEASON CALENDAR & WINDOWS',
  clubs: 'CLUBS, VENUES & SQUADS',
  officials: 'REFEREE APPOINTMENTS',
  notes: 'PLANNING NOTES & SOURCES',
  legacy: 'QUIZ & LEGACY ARCHIVE',
  account: 'SUPPORTER ACCOUNT & PROFILE',
};

export function Header({ currentPage, onNavigatePage, onOpenPro2, teamByCode }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [account, setAccount] = useState<PublicAccount | null>(() => getCurrentAccount());

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const syncAccount = () => setAccount(getCurrentAccount());
    window.addEventListener(ACCOUNT_CHANGED_EVENT, syncAccount);
    return () => window.removeEventListener(ACCOUNT_CHANGED_EVENT, syncAccount);
  }, []);

  const go = (page: AppPage) => {
    setMenuOpen(false);
    onNavigatePage(page);
  };

  return (
    <>
      <header
        className={`pt-safe sticky top-0 z-50 border-b border-[rgba(178,143,255,0.16)] backdrop-blur-lg transition-all duration-200 ${
          scrolled
            ? 'bg-[rgba(13,7,24,0.96)] shadow-[0_10px_30px_-10px_rgba(5,2,14,0.65)]'
            : 'bg-[rgba(13,7,24,0.88)]'
        }`}
      >
        <div className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-[rgba(167,139,250,0.45)] to-transparent" />
        <div className="mx-auto flex h-[56px] w-[min(1240px,calc(100%-24px))] items-center gap-3 sm:w-[min(1240px,calc(100%-48px))] lg:h-[76px] lg:gap-5">
          <button
            type="button"
            onClick={() => go('home')}
            className="flex min-w-0 shrink-0 cursor-pointer items-center gap-2.5 text-left lg:gap-3"
            aria-label="Botola Pro 2027/28 home"
          >
            <BotolaCrest className="h-9 w-8 shrink-0 drop-shadow-[0_6px_16px_rgba(139,92,246,0.45)] lg:h-12 lg:w-10" />
            <span className="flex flex-col leading-none">
              <strong className="whitespace-nowrap font-[var(--font-display)] text-[14px] font-extrabold tracking-[0.06em] text-[#f6f2ff] lg:text-[15px] lg:tracking-[0.075em]">
                BOTOLA PRO INWI
              </strong>
              <small className="mt-0.5 truncate text-[8.5px] font-semibold tracking-[0.14em] text-[#e8c87a] lg:mt-1 lg:text-[9.5px] lg:tracking-[0.17em]">
                {PAGE_SUBTITLE[currentPage]}
              </small>
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:ml-auto lg:flex lg:flex-row lg:items-center lg:gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => go(item.id)}
                  className={`cursor-pointer rounded-full px-3 py-2 text-center text-[13px] font-semibold transition-colors ${
                    isActive
                      ? 'border border-[rgba(196,181,253,0.34)] bg-[rgba(139,92,246,0.26)] text-[#f6f2ff] shadow-sm'
                      : 'border border-transparent text-[#cbbde4] hover:bg-[rgba(139,92,246,0.14)] hover:text-[#f6f2ff]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <button
              type="button"
              aria-current={currentPage === 'legacy' ? 'page' : undefined}
              onClick={() => go('legacy')}
              aria-label="Quiz and Legacy page"
              className={`ml-2 inline-flex cursor-pointer flex-col items-start justify-center rounded-[10px] border px-3 py-1 text-left transition ${
                currentPage === 'legacy'
                  ? 'border-[#f5dfa2] bg-[linear-gradient(135deg,rgba(124,58,237,0.55),rgba(46,24,78,0.95))] text-white shadow-sm'
                  : 'border-[rgba(232,200,122,0.38)] bg-[linear-gradient(135deg,rgba(46,24,78,0.86),rgba(24,13,45,0.94))] hover:border-[#f5dfa2]'
              }`}
            >
              <span className="font-[var(--font-display)] text-[12px] font-extrabold leading-[0.92] tracking-[0.03em] text-[#f6f2ff]">
                QUIZ &amp;
              </span>
              <span className="font-[var(--font-display)] text-[12px] font-extrabold leading-[0.95] tracking-[0.03em] text-[#e8c87a]">
                LEGACY
              </span>
            </button>

            {onOpenPro2 && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenPro2();
                }}
                aria-label="Open Botola Pro 2"
                className="ml-1.5 inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border border-[#C4B5FD] bg-white px-2.5 py-1 text-left text-[#4C1D95] shadow-sm transition hover:border-[#e8c87a] hover:bg-[#F8F7FC]"
              >
                <img
                  src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                  alt="Botola Pro 2 Inwi"
                  className="h-7 w-5 shrink-0 object-contain"
                />
                <span className="flex flex-col leading-none">
                  <span className="font-[var(--font-display)] text-[10.5px] font-extrabold leading-[0.95] tracking-[0.04em] text-[#4C1D95]">
                    BOTOLA
                  </span>
                  <span className="font-[var(--font-display)] text-[11.5px] font-extrabold leading-[0.95] tracking-[0.04em] text-[#7C3AED]">
                    PRO 2 ↗
                  </span>
                </span>
              </button>
            )}
          </nav>

          <div className="no-print hidden shrink-0 items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => go('schedule')}
              aria-label="Match Centre"
              className={`inline-flex shrink-0 cursor-pointer flex-col items-start justify-center rounded-[10px] border px-3 py-1 text-left transition ${
                currentPage === 'schedule'
                  ? 'border-[#e8c87a] bg-[linear-gradient(135deg,rgba(124,58,237,0.6),rgba(46,24,78,0.95))] text-white shadow-sm'
                  : 'border-[rgba(196,181,253,0.28)] bg-[rgba(139,92,246,0.14)] hover:border-[#e8c87a]/60 hover:bg-[rgba(139,92,246,0.24)]'
              }`}
            >
              <span className="font-[var(--font-display)] text-[12px] font-extrabold leading-[0.92] tracking-[0.03em] text-[#f6f2ff]">
                MATCH
              </span>
              <span className="font-[var(--font-display)] text-[12px] font-extrabold leading-[0.95] tracking-[0.03em] text-[#e8c87a]">
                CENTRE
              </span>
            </button>

            <button
              type="button"
              onClick={() => go('account')}
              aria-current={currentPage === 'account' ? 'page' : undefined}
              aria-label={account ? `Account: ${account.displayName}` : 'Create Account or Sign In'}
              title={account ? `${account.displayName} (@${account.username})` : 'Account — Sign In / Create Account'}
              className={`inline-grid h-[38px] w-[38px] shrink-0 cursor-pointer place-items-center transition ${
                account
                  ? 'border-0 bg-transparent p-0 shadow-none hover:scale-110'
                  : currentPage === 'account'
                    ? 'rounded-[10px] border border-[#c084fc] bg-gradient-to-br from-[#7c3aed] to-[#a855f7] text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                    : 'rounded-[10px] border border-[rgba(196,181,253,0.28)] bg-[rgba(139,92,246,0.14)] text-[#d8b4fe] hover:border-[#a855f7] hover:bg-[rgba(139,92,246,0.28)] hover:text-white'
              }`}
            >
              {account ? (
                <ClubBadge
                  code={account.favoriteClubCode}
                  team={teamByCode?.[account.favoriteClubCode]}
                  size="md"
                />
              ) : (
                <User className="h-[18px] w-[18px]" />
              )}
            </button>
          </div>

          {/* Compact mobile Pro 2 switcher + Account + Menu toggle */}
          <div className="ml-auto flex items-center gap-2 lg:hidden">
            {onOpenPro2 && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenPro2();
                }}
                aria-label="Open Botola Pro 2"
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#C4B5FD] bg-white px-2.5 text-[11px] font-extrabold text-[#4C1D95] shadow-sm active:scale-95"
              >
                <img
                  src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                  alt="Botola Pro 2"
                  className="h-5 w-4 shrink-0 object-contain"
                />
                <span>Pro 2</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => go('account')}
              aria-label={account ? `Account: ${account.displayName}` : 'Account'}
              className={`inline-grid h-10 w-10 shrink-0 cursor-pointer place-items-center transition active:scale-95 ${
                account
                  ? 'border-0 bg-transparent p-0 shadow-none'
                  : currentPage === 'account'
                    ? 'rounded-xl border border-[#c084fc] bg-gradient-to-br from-[#6d28d9] to-[#9333ea] text-white'
                    : 'rounded-xl border border-[rgba(196,181,253,0.28)] bg-[rgba(139,92,246,0.16)] text-[#d8b4fe]'
              }`}
            >
              {account ? (
                <ClubBadge
                  code={account.favoriteClubCode}
                  team={teamByCode?.[account.favoriteClubCode]}
                  size="md"
                />
              ) : (
                <User className="h-[18px] w-[18px]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              className="inline-grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-[rgba(196,181,253,0.28)] bg-[rgba(139,92,246,0.16)] text-[#f6f2ff] active:scale-95"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Dropdown Drawer with Backdrop */}
      {menuOpen && (
        <div
          className="animate-fade-scrim fixed inset-0 top-[56px] z-40 bg-[rgba(5,2,14,0.68)] backdrop-blur-sm lg:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <nav
            aria-label="Mobile navigation"
            onClick={(e) => e.stopPropagation()}
            className="animate-sheet-up border-b border-[rgba(196,181,253,0.26)] bg-[linear-gradient(180deg,#160b2b_0%,#0f071f_100%)] px-4 py-4 shadow-2xl"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => go(item.id)}
                    className={`min-h-[46px] cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-[13.5px] font-semibold transition active:scale-[0.98] ${
                      isActive
                        ? 'border border-[#e8c87a]/60 bg-[rgba(139,92,246,0.34)] text-[#f6f2ff]'
                        : 'border border-[rgba(178,143,255,0.14)] bg-[rgba(31,18,56,0.62)] text-[#cbbde4]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              <button
                type="button"
                aria-current={currentPage === 'legacy' ? 'page' : undefined}
                onClick={() => go('legacy')}
                className={`min-h-[46px] cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] font-extrabold transition active:scale-[0.98] ${
                  currentPage === 'legacy'
                    ? 'border-[#f5dfa2] bg-[linear-gradient(135deg,rgba(124,58,237,0.55),rgba(46,24,78,0.95))] text-[#f5dfa2]'
                    : 'border-[rgba(232,200,122,0.38)] bg-[linear-gradient(135deg,rgba(46,24,78,0.86),rgba(24,13,45,0.94))] text-[#e8c87a]'
                }`}
              >
                Quiz &amp; Legacy
              </button>
            </div>

            <button
              type="button"
              aria-current={currentPage === 'account' ? 'page' : undefined}
              onClick={() => go('account')}
              className={`mt-2.5 flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition active:scale-[0.98] ${
                currentPage === 'account'
                  ? 'border-[#c084fc] bg-gradient-to-r from-[#5b21b6] to-[#7c3aed] text-white'
                  : 'border-[rgba(168,85,247,0.4)] bg-[rgba(88,28,135,0.28)] text-[#e9d5ff]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={`inline-grid h-8 w-8 place-items-center ${
                    account ? 'bg-transparent p-0' : 'rounded-lg bg-[rgba(168,85,247,0.3)] text-xs font-extrabold text-white'
                  }`}
                >
                  {account ? (
                    <ClubBadge
                      code={account.favoriteClubCode}
                      team={teamByCode?.[account.favoriteClubCode]}
                      size="sm"
                    />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </span>
                <span className="text-[13.5px] font-bold">
                  {account ? account.displayName : 'Create Account / Sign In'}
                </span>
              </span>
              <span className="text-[11px] font-semibold text-[#c4b5fd]">
                {account ? `@${account.username}` : 'Local →'}
              </span>
            </button>

            {onOpenPro2 && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenPro2();
                }}
                className="mt-3 flex min-h-[52px] w-full items-center justify-between rounded-xl border border-[#C4B5FD] bg-white px-3.5 py-2.5 text-left text-[#4C1D95] shadow-md active:scale-[0.98]"
              >
                <span className="flex items-center gap-2.5">
                  <img
                    src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                    alt="Botola Pro 2 Inwi"
                    className="h-7 w-5 object-contain"
                  />
                  <span className="text-[13.5px] font-extrabold">Open Botola Pro 2</span>
                </span>
                <span className="text-xs font-bold text-[#7C3AED]">2027/28 ↗</span>
              </button>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
