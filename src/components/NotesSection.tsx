import { BotolaData } from '../types/botola';
import { parseSourceUrl } from '../utils/format';

interface NotesSectionProps {
  data: BotolaData;
}

export function NotesSection({ data }: NotesSectionProps) {
  const planningNotes = data.notes.filter((n) => n.topic !== 'Sources');
  const sourceNotes = data.notes.filter((n) => n.topic === 'Sources');

  return (
    <section id="notes" className="relative py-[58px] sm:py-[82px]">
      <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
        <div className="mb-8">
          <div className="mb-2.5 flex items-center gap-2 text-[10.5px] font-bold tracking-[0.2em] text-[#a78bfa]">
            <span className="text-[11px] text-[#e8c87a]">✦</span>
            <span>BEFORE YOU USE THIS SCHEDULE</span>
          </div>
          <h2 className="font-[var(--font-display)] text-[clamp(30px,3.6vw,44px)] font-bold leading-[1.12] text-[#f6f2ff]">
            Planning Notes &amp; Sources
          </h2>
          <p className="mt-2.5 max-w-[680px] text-[14.5px] text-[#b1a3cc]">
            Key assumptions behind the fixture model, carried directly from the source workbook.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {planningNotes.map((note, idx) => {
            const isStatus = note.topic === 'STATUS';
            return (
              <article
                key={`${note.topic}-${idx}`}
                className={`rounded-xl border px-[18px] py-[17px] ${
                  isStatus
                    ? 'border-[rgba(232,200,122,0.4)] bg-[rgba(232,200,122,0.07)]'
                    : 'border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)]'
                }`}
              >
                <div
                  className={`mb-1.5 font-[var(--font-display)] text-[13.5px] font-bold ${
                    isStatus ? 'text-[#e8c87a]' : 'text-[#d8c8ff]'
                  }`}
                >
                  {note.topic}
                </div>
                <div className="text-[12.5px] leading-[1.6] text-[#b1a3cc]">{note.details}</div>
              </article>
            );
          })}
        </div>

        <div className="mt-4 rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] p-6 backdrop-blur-md">
          <h3 className="mb-3.5 font-[var(--font-display)] text-[15px] font-bold text-[#f6f2ff]">
            Source References
          </h3>
          <ul className="grid gap-2">
            {sourceNotes.map((src, idx) => {
              const { label, url } = parseSourceUrl(src.details);
              return (
                <li key={idx} className="relative pl-4">
                  <span className="absolute left-0 top-0 text-[12px] text-[#9a8bb8]" aria-hidden="true">
                    ↗
                  </span>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-words text-[12px] text-[#a78bfa] transition hover:text-[#e8c87a] hover:underline"
                  >
                    {label !== url ? (
                      <>
                        <span className="text-[#d8c8ff]">{label}: </span>
                        {url}
                      </>
                    ) : (
                      url
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
