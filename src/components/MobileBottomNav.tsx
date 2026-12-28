import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Crown,
  FileText,
  Home,
  LayoutGrid,
  Newspaper,
  Shield,
  Table2,
  Users,
  X,
} from 'lucide-react';
import type { AppPage } from './Header';

interface MobileBottomNavProps {
  currentPage: AppPage;
  onNavigatePage: (page: AppPage) => void;
  onOpenPro2: () => void;
}

const MORE_PAGES: Array<{
  id: AppPage;
  label: string;
  desc: string;
  icon: typeof CalendarDays;
  accent?: boolean;
}> = [
  { id: 'calendar', label: 'Calendar', desc: 'Big Round, CAF & FIFA', icon: CalendarDays },
  { id: 'news', label: 'News', desc: 'Editorial desk & previews', icon: Newspaper },
  { id: 'officials', label: 'Officials', desc: 'Proposed referee pool', icon: Users },
  { id: 'notes', label: 'Notes', desc: 'Assumptions & sources', icon: FileText },
  { id: 'legacy', label: 'Quiz & Legacy', desc: 'Quiz, Legacy & Fantasy', icon: Crown, accent: true },
];

export function MobileBottomNav({
  currentPage,
  onNavigatePage,
  onOpenPro2,
}: MobileBottomNavProps) {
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

  const isMoreActive = ['calendar', 'news', 'officials', 'notes', 'legacy'].includes(currentPage);

  const navigate = (page: AppPage) => {
    setMoreOpen(false);
    onNavigatePage(page);
  };

  return (
    <>
      {/* Fixed Bottom Tab Bar — dark plum/violet/gold theme matching Botola Pro 1 */}
      <nav
        aria-label="Mobile quick navigation"
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(196,181,253,0.2)] bg-[rgba(13,7,24,0.92)] shadow-[0_-10px_30px_rgba(4,1,12,0.55)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid h-[58px] max-w-lg grid-cols-5 items-center px-1">
          {[
            { id: 'home' as const, label: 'Home', icon: Home, active: currentPage === 'home' },
            {
              id: 'schedule' as const,
              label: 'Matches',
              icon: CalendarDays,
              active: currentPage === 'schedule',
            },
            {
              id: 'classement' as const,
              label: 'Table',
              icon: Table2,
              active: currentPage === 'classement',
            },
            {
              id: 'clubs' as const,
              label: 'Clubs',
              icon: Shield,
              active: currentPage === 'clubs',
            },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
                aria-current={tab.active ? 'page' : undefined}
                className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                  tab.active ? 'text-[#f5dfa2]' : 'text-[#a998c9] hover:text-[#f6f2ff]'
                }`}
              >
                {tab.active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-[2.5px] w-7 rounded-full bg-gradient-to-r from-[#a78bfa] via-[#e8c87a] to-[#f5dfa2]"
                  />
                )}
                <Icon className="h-[20px] w-[20px]" strokeWidth={tab.active ? 2.4 : 1.9} />
                <span className="text-[10.5px] font-semibold tracking-tight">{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            aria-label="More pages and Botola Pro 2"
            className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
              isMoreActive || moreOpen ? 'text-[#f5dfa2]' : 'text-[#a998c9] hover:text-[#f6f2ff]'
            }`}
          >
            {isMoreActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 h-[2.5px] w-7 rounded-full bg-gradient-to-r from-[#a78bfa] via-[#e8c87a] to-[#f5dfa2]"
              />
            )}
            <LayoutGrid className="h-[20px] w-[20px]" strokeWidth={isMoreActive ? 2.4 : 1.9} />
            <span className="text-[10.5px] font-semibold tracking-tight">More</span>
          </button>
        </div>
      </nav>

      {/* Slide-Up Bottom Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-[rgba(5,2,14,0.72)] backdrop-blur-sm animate-fade-scrim lg:hidden"
          onClick={() => setMoreOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Botola Pro navigation sheet"
        >
          <div
            className="pb-safe animate-sheet-up w-full rounded-t-[26px] border-t border-[rgba(196,181,253,0.3)] bg-[linear-gradient(180deg,#1a0e36_0%,#100820_100%)] px-4 pt-2.5 shadow-[0_-20px_60px_rgba(0,0,0,0.7)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[rgba(196,181,253,0.3)]" />

            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <h2 className="font-[var(--font-display)] text-base font-extrabold tracking-tight text-[#f6f2ff]">
                  Botola Pro Inwi
                </h2>
                <p className="text-[11px] text-[#a998c9]">Season 2027/28 · All sections</p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center rounded-xl border border-[rgba(196,181,253,0.22)] bg-[rgba(139,92,246,0.14)] text-[#f6f2ff] active:scale-95"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {MORE_PAGES.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex min-h-[64px] items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                      active
                        ? 'border-[#e8c87a]/65 bg-[linear-gradient(135deg,rgba(124,58,237,0.45),rgba(46,24,78,0.92))] text-white'
                        : item.accent
                          ? 'col-span-2 border-[rgba(232,200,122,0.38)] bg-[linear-gradient(135deg,rgba(46,24,78,0.86),rgba(24,13,45,0.94))] text-[#f6f2ff]'
                          : 'border-[rgba(178,143,255,0.18)] bg-[rgba(31,18,56,0.68)] text-[#f6f2ff]'
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        item.accent || active
                          ? 'bg-[rgba(232,200,122,0.16)] text-[#f5dfa2]'
                          : 'bg-[rgba(139,92,246,0.18)] text-[#d8c8ff]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-bold leading-tight">
                        {item.label}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#b1a3cc]">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Switch to Botola Pro 2 */}
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onOpenPro2();
              }}
              className="mt-3 mb-2 flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border border-[#C4B5FD] bg-white px-4 py-3 text-left shadow-lg transition active:scale-[0.98]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                  alt="Botola Pro 2 Inwi"
                  className="h-9 w-7 shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <div className="truncate font-[var(--font-display)] text-sm font-extrabold text-[#4C1D95]">
                    Switch to Botola Pro 2
                  </div>
                  <div className="truncate text-[11px] font-medium text-[#5B5270]">
                    16 clubs · 30 rounds · 240 matches
                  </div>
                </div>
              </div>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#4C1D95]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
