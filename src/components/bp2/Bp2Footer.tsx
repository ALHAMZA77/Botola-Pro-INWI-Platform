import React from 'react';
import { FileText } from 'lucide-react';
import { bp2Data } from '../../data/botolaPro2Data';

interface FooterProps {
  onNavigate: (hash: string) => void;
  onBackToPro1: () => void;
}

export const Bp2Footer: React.FC<FooterProps> = ({ onNavigate, onBackToPro1 }) => {
  return (
    <footer className="no-print relative mt-16 border-t border-[#C4B5FD]/55 bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(243,238,255,0.94)_60%,rgba(237,233,254,0.96)_100%)] text-[#5B4B7A]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7C3AED]/45 to-transparent" />
      <div className="mx-auto w-[min(1240px,calc(100%-28px))] py-10 sm:w-[min(1240px,calc(100%-48px))]">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg border border-bp-border bg-white p-0.5 shadow-sm">
                <img
                  src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                  alt="Botola Pro 2 Inwi logo"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="font-display text-lg font-extrabold tracking-wide text-bp-ink">
                BOTOLA PRO 2 — 2027/2028
              </span>
            </div>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-bp-muted">
              Proposed competition calendar and fixture reference derived directly from{' '}
              <span className="font-medium text-bp-ink">{bp2Data.overview.sourcePdfName}</span>.
              This is a planning draft, not an official LNFP/FRMF fixture publication.
            </p>
            <a
              href={bp2Data.overview.sourcePdfPath}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-bp-violet hover:text-bp-deep hover:underline"
            >
              <FileText className="h-3.5 w-3.5" />
              Open Source PDF (10 pages)
            </a>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-bp-ink">Navigation</h3>
            <ul className="mt-3 space-y-2 text-xs">
              {[
                ['Season Overview', '#/pro2'],
                ['Club Directory (16)', '#/pro2/clubs'],
                ['All Fixtures (240)', '#/pro2/fixtures'],
                ['Classement & Standings', '#/pro2/classement'],
                ['Season Calendar & Breaks', '#/pro2/calendar'],
                ['Venues & Stadiums', '#/pro2/venues'],
                ['About & Planning Notes', '#/pro2/about'],
              ].map(([label, hash]) => (
                <li key={hash}>
                  <button
                    type="button"
                    onClick={() => onNavigate(hash)}
                    className="transition-colors hover:text-bp-violet"
                  >
                    {label}
                  </button>
                </li>
              ))}
              <li className="pt-1">
                <button
                  type="button"
                  onClick={onBackToPro1}
                  className="font-bold text-[#4C1D95] transition-colors hover:text-bp-violet"
                >
                  ← Back to Botola Pro Inwi
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-bp-ink">Competition</h3>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-bp-subtle">Clubs / Rounds</dt>
                <dd className="font-mono font-semibold text-bp-ink">16 / 30</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-bp-subtle">Total Matches</dt>
                <dd className="font-mono font-semibold text-bp-ink">240</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-bp-subtle">Proposed Dates</dt>
                <dd className="font-mono font-semibold text-bp-ink">13 Aug – 13 May</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-bp-subtle">Status</dt>
                <dd className="font-semibold text-amber-700">Proposed / Not Official</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-bp-border pt-5 text-xs text-bp-subtle sm:flex-row sm:items-center">
          <span>© 2027/28 Hamza JAWAB. All rights reserved.</span>
          <span>Morocco Local Time · Referees TBC by FRMF · Provisional venues</span>
        </div>
      </div>
    </footer>
  );
};
