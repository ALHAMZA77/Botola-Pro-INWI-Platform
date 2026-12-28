import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { bp2Data } from '../../data/botolaPro2Data';

interface AboutProps {
  onNavigate: (hash: string) => void;
}

export const Bp2About: React.FC<AboutProps> = ({ onNavigate }) => {
  const { overview, notes, validation } = bp2Data;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-bp-border pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-bp-violet">
            Documentation & Verification
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-wide text-bp-ink sm:text-5xl">
            About the Competition
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-bp-muted">
            Planning notes, fixture methodology, assumptions, official references, and automated
            validation results derived directly from the provided 2027/2028 PDF.
          </p>
        </div>

        <a
          href={overview.sourcePdfPath}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#4C1D95] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-bp-violet"
        >
          <FileText className="h-4 w-4" />
          Download / View Source PDF
        </a>
      </div>

      {/* Important Status Banner */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="space-y-1 text-sm">
            <h2 className="font-bold">Source of Truth — Proposed 2027/2028 Planning Calendar</h2>
            <p className="text-xs leading-relaxed text-amber-900">
              All clubs, match IDs, dates, kick-off times, stadium listings, and planning notes on
              this website come verbatim from{' '}
              <strong className="font-semibold">{overview.sourcePdfName}</strong>. This is not an
              official LNFP/FRMF announcement. No scores, referee names, player squads, managers, or
              formations have been invented.
            </p>
          </div>
        </div>
      </section>

      {/* Automated Data Validation Audit */}
      <section className="bp-card rounded-2xl p-6">
        <div className="flex items-center gap-2 border-b border-bp-border pb-3">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-bp-ink">
            Automated Data Integrity Audit
          </h2>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Total Clubs', `${validation.clubsCount} (expected 16)`, validation.clubsCount === 16],
            ['Total Rounds', `${validation.roundsCount} (expected 30)`, validation.roundsCount === 30],
            ['Total Matches', `${validation.matchesCount} (expected 240)`, validation.matchesCount === 240],
            ['Matches per Round', validation.allRoundsHaveEightMatches ? '8 in all 30 rounds' : 'Mismatch', validation.allRoundsHaveEightMatches],
            ['Unique Match IDs', `${validation.uniqueMatchIds} / 240`, validation.uniqueMatchIds === 240],
            ['Balanced Home / Away', validation.balancedHomeAway15x15 ? '15H / 15A every club' : 'Check', validation.balancedHomeAway15x15],
            ['Double Round-Robin', validation.doubleRoundRobinComplete ? '240 unique pairs' : 'Check', validation.doubleRoundRobinComplete],
            ['Leg Mirroring (R01–15 vs R16–30)', validation.firstAndSecondLegsMirrored ? 'Exact reverse' : 'Check', validation.firstAndSecondLegsMirrored],
          ].map(([label, value, ok]) => (
            <div key={label as string} className="flex items-start gap-2.5 rounded-xl bg-bp-soft p-3.5">
              <CheckCircle2
                className={`mt-0.5 h-4 w-4 shrink-0 ${ok ? 'text-emerald-600' : 'text-amber-600'}`}
              />
              <div>
                <div className="text-[11px] font-medium text-bp-subtle">{label}</div>
                <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-bp-ink">
                  {value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Page 10: Planning Notes, Assumptions & Sources */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-bp-ink">
            Planning Notes, Assumptions & Sources ({notes.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('#/calendar')}
            className="text-xs font-bold text-bp-violet hover:text-bp-deep hover:underline"
          >
            View Breaks Cross-Check
          </button>
        </div>

        <div className="bp-card overflow-hidden rounded-2xl">
          <div className="bp-scrollbar overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#4C1D95] text-[11px] font-bold uppercase tracking-wider text-white">
                  <th className="w-44 px-4 py-3">Topic</th>
                  <th className="px-4 py-3">Planning Rule / Note</th>
                  <th className="w-60 px-4 py-3">Source / Status</th>
                  <th className="w-28 px-4 py-3 text-right">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bp-border/70">
                {notes.map((n) => (
                  <tr key={n.topic} className="hover:bg-bp-soft">
                    <td className="px-4 py-3 font-bold text-bp-deep align-top">{n.topic}</td>
                    <td className="px-4 py-3 leading-relaxed text-bp-ink align-top">{n.rule}</td>
                    <td className="px-4 py-3 text-bp-muted align-top">{n.sourceStatus}</td>
                    <td className="px-4 py-3 text-right align-top">
                      {n.referenceUrl ? (
                        <a
                          href={n.referenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-bp-violet hover:text-bp-deep hover:underline"
                        >
                          Open
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-bp-subtle">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
