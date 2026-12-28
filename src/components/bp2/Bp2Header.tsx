import React, { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { BotolaCrest } from '../BrandAssets';
import type { Bp2Route } from '../../types/botola2';

interface HeaderProps {
  route: Bp2Route;
  onNavigate: (hash: string) => void;
  onOpenSearch: () => void;
  onBackToPro1: () => void;
}

const NAV_ITEMS: Array<{ label: string; hash: string; key: string }> = [
  { label: 'Home', hash: '#/pro2', key: 'home' },
  { label: 'Clubs', hash: '#/pro2/clubs', key: 'clubs' },
  { label: 'Fixtures', hash: '#/pro2/fixtures', key: 'fixtures' },
  { label: 'Classement', hash: '#/pro2/classement', key: 'classement' },
  { label: 'Calendar', hash: '#/pro2/calendar', key: 'calendar' },
  { label: 'Venues', hash: '#/pro2/venues', key: 'venues' },
  { label: 'About', hash: '#/pro2/about', key: 'about' },
];

export const Bp2Header: React.FC<HeaderProps> = ({
  route,
  onNavigate,
  onOpenSearch,
  onBackToPro1,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeKey = route.page === 'club' ? 'clubs' : route.page;

  const handleNav = (hash: string) => {
    setMobileOpen(false);
    onNavigate(hash);
  };

  return (
    <>
      <header className="no-print pt-safe sticky top-0 z-40 border-b border-[#C4B5FD]/55 bg-[linear-gradient(90deg,rgba(255,255,255,0.95)_0%,rgba(247,242,255,0.94)_55%,rgba(237,233,254,0.94)_100%)] text-[#2E1065] shadow-[0_8px_28px_-14px_rgba(91,33,182,0.2)] backdrop-blur-lg">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#7C3AED]/45 to-transparent" />
        <div className="mx-auto flex h-[56px] w-[min(1240px,calc(100%-24px))] items-center justify-between gap-3 sm:w-[min(1240px,calc(100%-48px))] lg:h-[74px] lg:gap-4">
          {/* Left: Brand matching Botola Pro 1 lockup rhythm */}
          <button
            type="button"
            onClick={() => handleNav('#/pro2')}
            className="flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap text-left lg:gap-3"
          >
            <span className="flex h-9 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DDD6FE] bg-white p-0.5 shadow-sm lg:h-11 lg:w-9">
              <img
                src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                alt="Botola Pro 2 Inwi logo"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[14.5px] font-extrabold tracking-[0.055em] text-[#2E1065] lg:text-[15.5px] lg:tracking-[0.065em]">
                BOTOLA PRO 2 INWI
              </span>
              <span className="mt-0.5 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#7C3AED] lg:mt-1 lg:text-[9.5px] lg:tracking-[0.17em]">
                2027 / 28 Fixture Programme
              </span>
            </span>
          </button>

          {/* Center: Desktop Nav (all 7 original Pro 2 routes) */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeKey === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNav(item.hash)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[linear-gradient(135deg,#4C1D95_0%,#7C3AED_100%)] text-white shadow-sm'
                      : 'text-[#4C1D95] hover:bg-[#EDE9FE] hover:text-[#6D28D9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Back to Botola Pro + Search + Mobile toggle */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBackToPro1();
              }}
              aria-label="Back to Botola Pro Inwi"
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] border border-[rgba(232,200,122,0.5)] bg-[linear-gradient(135deg,rgba(124,58,237,0.92)_0%,rgba(46,24,78,0.98)_100%)] px-2.5 py-1 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#f5dfa2] hover:shadow-[0_10px_22px_-8px_rgba(76,29,149,0.5)] active:scale-95 sm:px-3"
            >
              <BotolaCrest className="h-6 w-5 shrink-0" />
              <span className="flex flex-col leading-none">
                <span className="font-display text-[11px] font-extrabold leading-[0.92] tracking-[0.03em] text-[#f6f2ff] sm:text-[12px]">
                  BOTOLA
                </span>
                <span className="font-display text-[11px] font-extrabold leading-[0.95] tracking-[0.03em] text-[#e8c87a] sm:text-[12px]">
                  PRO ↗
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#E5E0F3] bg-white px-2.5 text-xs font-semibold text-[#4C1D95] transition-colors hover:border-[#C4B5FD] hover:bg-[#F8F7FC] hover:text-[#7C3AED] active:scale-95 sm:px-3"
              aria-label="Search clubs, matches, stadiums, cities, or rounds"
            >
              <Search className="h-4 w-4 text-[#7C3AED]" />
              <span className="hidden md:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F8F7FC] text-[#4C1D95] hover:bg-[#EDE9FE] hover:text-[#7C3AED] active:scale-95 lg:hidden"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer with Frosted Scrim */}
      {mobileOpen && (
        <div
          className="animate-fade-scrim fixed inset-0 top-[56px] z-40 bg-[#2E1065]/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <nav
            className="animate-sheet-up border-b border-[#DDD6FE] bg-white px-4 py-4 shadow-2xl"
            aria-label="Mobile navigation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive = activeKey === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNav(item.hash)}
                    className={`min-h-[46px] rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition active:scale-[0.98] ${
                      isActive
                        ? 'bg-gradient-to-r from-[#4C1D95] to-[#7C3AED] text-white shadow-sm'
                        : 'border border-[#EDE9FE] bg-[#F8F7FC] text-[#4C1D95] hover:bg-[#EDE9FE] hover:text-[#7C3AED]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#E5E0F3] pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBackToPro1();
                }}
                aria-label="Back to Botola Pro Inwi"
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[10px] border border-[rgba(232,200,122,0.5)] bg-[linear-gradient(135deg,rgba(124,58,237,0.92)_0%,rgba(46,24,78,0.98)_100%)] px-3.5 py-1.5 text-left shadow-sm transition active:scale-[0.98]"
              >
                <BotolaCrest className="h-6 w-5 shrink-0" />
                <span className="flex flex-col leading-none">
                  <span className="font-display text-[12px] font-extrabold leading-[0.92] tracking-[0.03em] text-[#f6f2ff]">
                    BOTOLA
                  </span>
                  <span className="font-display text-[12px] font-extrabold leading-[0.95] tracking-[0.03em] text-[#e8c87a]">
                    PRO ↗
                  </span>
                </span>
              </button>
              <span className="font-mono text-xs font-semibold text-[#7C3AED]">2027/2028</span>
            </div>
          </nav>
        </div>
      )}
    </>
  );
};
