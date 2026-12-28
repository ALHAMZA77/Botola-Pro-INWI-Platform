import { BotolaData } from '../types/botola';

interface OfficialsSectionProps {
  data: BotolaData;
}

export function OfficialsSection({ data }: OfficialsSectionProps) {
  return (
    <section
      id="officials"
      className="relative border-y border-[rgba(178,143,255,0.16)] bg-[linear-gradient(180deg,rgba(40,20,74,0.34),rgba(24,12,45,0.22))] py-[58px] sm:py-[82px]"
    >
      <div
        className="section-alt-pattern pointer-events-none absolute inset-0 opacity-55"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
        <div className="mb-8">
          <div className="mb-2.5 flex items-center gap-2 text-[10.5px] font-bold tracking-[0.2em] text-[#a78bfa]">
            <span className="text-[11px] text-[#e8c87a]">✦</span>
            <span>MATCH OFFICIALS</span>
          </div>
          <h2 className="font-[var(--font-display)] text-[clamp(30px,3.6vw,44px)] font-bold leading-[1.12] text-[#f6f2ff]">
            Moroccan Referee Pool
          </h2>
          <p className="mt-2.5 max-w-[680px] text-[14.5px] text-[#b1a3cc]">
            Real Moroccan officials from the published 2027 FIFA international list used for the
            simulated match-by-match assignments in this planner.
          </p>
        </div>

        <div className="rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] p-5 backdrop-blur-md sm:p-6">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {data.referees.map((name, i) => (
              <div
                key={name}
                className="flex items-center gap-3 rounded-[10px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.5)] px-3.5 py-3 text-[13px] font-semibold text-[#f6f2ff]"
              >
                <i className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[rgba(167,139,250,0.3)] bg-[rgba(139,92,246,0.18)] font-[var(--font-num)] text-[13px] font-bold not-italic text-[#d8c8ff]">
                  {String(i + 1).padStart(2, '0')}
                </i>
                <span>{name}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-[rgba(178,143,255,0.16)] pt-3.5 text-[12px] text-[#9a8bb8]">
            Individual 2027/28 Botola appointments are not official — FRMF designations must replace
            these proposed assignments before publication.
          </p>
        </div>
      </div>
    </section>
  );
}
