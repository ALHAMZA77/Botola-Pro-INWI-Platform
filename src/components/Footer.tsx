import { BotolaCrest } from './BrandAssets';
import { AppPage } from './Header';

interface FooterProps {
  sourceFile: string;
  onNavigatePage?: (page: AppPage) => void;
  onOpenPro2?: () => void;
}

const FOOTER_PAGES: Array<{ id: AppPage; label: string }> = [
  { id: 'schedule', label: 'Schedule' },
  { id: 'classement', label: 'Classement' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'clubs', label: 'Clubs' },
  { id: 'news', label: 'News' },
  { id: 'officials', label: 'Officials' },
  { id: 'notes', label: 'Notes' },
  { id: 'legacy', label: 'Quiz & Legacy' },
];

export function Footer({ sourceFile, onNavigatePage, onOpenPro2 }: FooterProps) {
  return (
    <footer className="border-t border-[rgba(178,143,255,0.16)] bg-[rgba(10,5,20,0.75)] py-9">
      <div className="mx-auto flex w-[min(1240px,calc(100%-32px))] flex-wrap items-center justify-between gap-6 sm:w-[min(1240px,calc(100%-48px))]">
        <div>
          <span className="inline-flex items-center gap-2.5 font-[var(--font-display)] text-[16px] font-extrabold tracking-[0.1em] text-[#f6f2ff]">
            <BotolaCrest className="h-7 w-6" />
            <span>
              BOTOLA PRO INWI <em className="not-italic text-[#e8c87a]">27/28</em>
            </span>
          </span>
          <p className="mt-2 text-[11.5px] text-[#9a8bb8]">
            Proposed fixture programme · 16 clubs · 30 rounds · 240 matches.
            <br />
            Not an official FRMF / LNFP fixture announcement.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-[11.5px] text-[#9a8bb8]">
          {onNavigatePage && (
            <nav aria-label="Footer pages" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {FOOTER_PAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigatePage(p.id)}
                  className={`cursor-pointer font-semibold transition hover:text-white ${
                    p.id === 'legacy' ? 'text-[#e8c87a]' : 'text-[#cbbde4]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              {onOpenPro2 && (
                <button
                  type="button"
                  onClick={onOpenPro2}
                  className="cursor-pointer font-bold text-[#c4b5fd] transition hover:text-white"
                >
                  Botola Pro 2 ↗
                </button>
              )}
            </nav>
          )}
          <span>Source workbook: {sourceFile}</span>
        </div>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="cursor-pointer text-[12px] font-semibold text-[#a78bfa] transition hover:text-[#e8c87a]"
        >
          Back to top ↑
        </button>
      </div>

      <div className="mx-auto mt-6 w-[min(1240px,calc(100%-32px))] border-t border-[rgba(178,143,255,0.12)] pt-4 text-center text-[11.5px] text-[#9a8bb8] sm:w-[min(1240px,calc(100%-48px))]">
        © 2027/28 <span className="font-semibold text-[#e8c87a]">Hamza JAWAB</span> · All rights
        reserved.
      </div>
    </footer>
  );
}
