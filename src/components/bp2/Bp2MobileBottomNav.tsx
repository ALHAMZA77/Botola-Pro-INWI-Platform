import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Home,
  LayoutGrid,
  MapPin,
  Search,
  Shield,
  Table2,
  X,
} from 'lucide-react';
import type { Bp2Route } from '../../types/botola2';

interface Bp2MobileBottomNavProps {
  route: Bp2Route;
  onNavigate: (hash: string) => void;
  onOpenSearch: () => void;
  onBackToPro1: () => void;
}

const MORE_ITEMS: Array<{
  label: string;
  desc: string;
  hash: string;
  key: string;
  icon: typeof CalendarDays;
}> = [
  {
    label: 'Calendar & Breaks',
    desc: '30 matchdays & FIFA windows',
    hash: '#/pro2/calendar',
    key: 'calendar',
    icon: CalendarDays,
  },
  {
    label: 'Venues & Stadiums',
    desc: 'Provisional grounds & status',
    hash: '#/pro2/venues',
    key: 'venues',
    icon: MapPin,
  },
  {
    label: 'About & Sources',
    desc: '12 planning notes & PDF audit',
    hash: '#/pro2/about',
    key: 'about',
    icon: FileText,
  },
];

export const Bp2MobileBottomNav: React.FC<Bp2MobileBottomNavProps> = ({
  route,
  onNavigate,
  onOpenSearch,
  onBackToPro1,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  const activeKey = route.page === 'club' ? 'clubs' : route.page;
  const isMoreActive = ['calendar', 'venues', 'about'].includes(activeKey);

  const go = (hash: string) => {
    setMoreOpen(false);
    onNavigate(hash);
  };

  return (
    <>
      {/* Fixed Bottom Tab Bar — luxury white + deep purple/violet matching Botola Pro 2 */}
      <nav
        aria-label="Botola Pro 2 mobile quick navigation"
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#C4B5FD]/60 bg-[linear-gradient(90deg,rgba(255,255,255,0.96)_0%,rgba(245,240,255,0.95)_50%,rgba(237,233,254,0.96)_100%)] shadow-[0_-10px_28px_-12px_rgba(76,29,149,0.22)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid h-[58px] max-w-lg grid-cols-5 items-center px-1">
          {[
            { key: 'home', label: 'Home', hash: '#/pro2', icon: Home },
            { key: 'fixtures', label: 'Fixtures', hash: '#/pro2/fixtures', icon: CalendarDays },
            { key: 'classement', label: 'Table', hash: '#/pro2/classement', icon: Table2 },
            { key: 'clubs', label: 'Clubs', hash: '#/pro2/clubs', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeKey === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => go(tab.hash)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                  active ? 'text-[#4C1D95]' : 'text-[#7A7191] hover:text-[#7C3AED]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-[3px] w-7 rounded-full bg-gradient-to-r from-[#4C1D95] to-[#7C3AED]"
                  />
                )}
                <Icon className="h-[20px] w-[20px]" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[10.5px] font-semibold tracking-tight">{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            aria-label="More Botola Pro 2 pages"
            className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
              isMoreActive || moreOpen ? 'text-[#4C1D95]' : 'text-[#7A7191] hover:text-[#7C3AED]'
            }`}
          >
            {isMoreActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 h-[3px] w-7 rounded-full bg-gradient-to-r from-[#4C1D95] to-[#7C3AED]"
              />
            )}
            <LayoutGrid className="h-[20px] w-[20px]" strokeWidth={isMoreActive ? 2.4 : 1.9} />
            <span className="text-[10.5px] font-semibold tracking-tight">More</span>
          </button>
        </div>
      </nav>

      {/* Luxury White Slide-Up Bottom Sheet */}
      {moreOpen && (
        <div
          className="animate-fade-scrim fixed inset-0 z-50 flex items-end bg-[#2E1065]/45 backdrop-blur-sm lg:hidden"
          onClick={() => setMoreOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Botola Pro 2 menu sheet"
        >
          <div
            className="pb-safe animate-sheet-up w-full rounded-t-[26px] border-t border-[#DDD6FE] bg-white px-4 pt-2.5 shadow-[0_-20px_50px_-10px_rgba(46,16,101,0.3)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#DDD6FE]" />

            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                  alt="Botola Pro 2 Inwi logo"
                  className="h-9 w-7 shrink-0 object-contain"
                />
                <div>
                  <h2 className="font-display text-lg font-extrabold leading-none text-[#4C1D95]">
                    BOTOLA PRO 2
                  </h2>
                  <p className="mt-0.5 font-mono text-[10px] font-semibold text-[#7C3AED]">
                    Season 2027/28 · All pages
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center rounded-xl border border-[#E5E0F3] bg-[#F8F7FC] text-[#4C1D95] active:scale-95"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-2">
              {MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeKey === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => go(item.hash)}
                    className={`flex min-h-[58px] w-full items-center gap-3.5 rounded-2xl border px-3.5 py-2.5 text-left transition active:scale-[0.98] ${
                      active
                        ? 'border-[#4C1D95] bg-gradient-to-r from-[#4C1D95] to-[#7C3AED] text-white shadow-sm'
                        : 'border-[#E5E0F3] bg-[#F8F7FC] text-[#201A2E]'
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        active ? 'bg-white/15 text-white' : 'bg-[#EDE9FE] text-[#4C1D95]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-bold leading-tight">{item.label}</div>
                      <div
                        className={`mt-0.5 text-[11.5px] ${
                          active ? 'text-[#EDE9FE]' : 'text-[#5B5270]'
                        }`}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onOpenSearch();
                }}
                className="flex min-h-[54px] w-full items-center gap-3.5 rounded-2xl border border-[#DDD6FE] bg-white px-3.5 py-2.5 text-left text-[#4C1D95] transition active:scale-[0.98]"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F3EEFF] text-[#7C3AED]">
                  <Search className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-[14px] font-bold leading-tight">Quick Search</div>
                  <div className="text-[11.5px] text-[#5B5270]">
                    Clubs, codes, Match IDs, stadiums &amp; rounds
                  </div>
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onBackToPro1();
              }}
              className="mt-3 mb-2 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#1e1038_0%,#4C1D95_100%)] px-4 py-3 text-sm font-bold text-white shadow-md transition active:scale-[0.98]"
            >
              <ArrowLeft className="h-4 w-4 text-[#f5dfa2]" />
              <span>Back to Botola Pro Inwi</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
