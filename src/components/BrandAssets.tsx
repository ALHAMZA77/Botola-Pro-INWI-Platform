import { useState } from 'react';
import { Team } from '../types/botola';

const BOTOLA_LOGO_URL = '/assets/aistudio/botola-pro_43a445bb.png';

const CLUB_LOGOS: Record<string, string> = {
  'AS FAR': '/assets/aistudio/AS_FAR_c3b52da7.png',
  CODM: '/assets/aistudio/CODM_7e12e75e.png',
  DHJ: '/assets/aistudio/DHJ_a4d7a176.png',
  FUS: '/assets/aistudio/FUS_d8ed5b77.png',
  HUSA: '/assets/aistudio/HUSA_a362a766.png',
  IRT: '/assets/aistudio/IRT_938883e5.png',
  KACM: '/assets/aistudio/KACM_fe012bf9.png',
  MAS: '/assets/aistudio/MAS_d9179084.png',
  MAT: '/assets/aistudio/MAT_crest_320.png',
  RCA: '/assets/aistudio/RCA_48fde713.png',
  RCAZ: '/assets/aistudio/RCAZ_451e88c0.png',
  RSB: '/assets/aistudio/RSB_0d777719.png',
  USAT: '/assets/aistudio/USAT_05163b35.png',
  UTS: '/assets/aistudio/UTS_6d3b32d8.png',
  WAC: '/assets/aistudio/WAC_6843b279.png',
  WST: '/assets/aistudio/WST_9df32606.png',
};

interface BotolaCrestProps {
  className?: string;
}

export function BotolaCrest({ className = 'w-10 h-11' }: BotolaCrestProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src={BOTOLA_LOGO_URL}
        alt="Botola Pro Inwi logo"
        decoding="async"
        onError={() => setImgFailed(true)}
        className={`object-contain ${className}`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 64 72"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="crestFill" x1="0" y1="0" x2="64" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="52%" stopColor="#6d28d9" />
          <stop offset="100%" stopColor="#3b0764" />
        </linearGradient>
        <linearGradient id="crestGold" x1="12" y1="8" x2="52" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5dfa2" />
          <stop offset="100%" stopColor="#d4aa52" />
        </linearGradient>
      </defs>
      <path
        d="M32 3L57 12V33C57 49.5 46.2 61.8 32 68.5C17.8 61.8 7 49.5 7 33V12L32 3Z"
        fill="url(#crestFill)"
        stroke="url(#crestGold)"
        strokeWidth="2.4"
      />
      <path
        d="M32 9L51 16V32.5C51 45.6 42.7 55.6 32 61.3C21.3 55.6 13 45.6 13 32.5V16L32 9Z"
        fill="#160a2e"
        fillOpacity="0.62"
        stroke="rgba(216,200,255,0.28)"
        strokeWidth="1.2"
      />
      <path
        d="M32 16L35.4 25.4L45.4 25.8L37.5 32L40.3 41.6L32 36L23.7 41.6L26.5 32L18.6 25.8L28.6 25.4L32 16Z"
        fill="none"
        stroke="url(#crestGold)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="49.5" r="4.8" fill="url(#crestGold)" fillOpacity="0.92" />
    </svg>
  );
}

interface ClubBadgeProps {
  code: string;
  team?: Team;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const CLUB_ACCENTS: Record<string, string> = {
  'AS FAR': 'from-[#581c2e]/90 to-[#1f1230]/95 border-[#d4af37]/50 text-[#f8f0d8]',
  CODM: 'from-[#7f1d1d]/85 to-[#2b102f]/95 border-[#fca5a5]/40 text-[#fee2e2]',
  DHJ: 'from-[#14532d]/85 to-[#172133]/95 border-[#86efac]/40 text-[#dcfce7]',
  FUS: 'from-[#991b1b]/85 to-[#261233]/95 border-[#fecaca]/40 text-[#fff1f2]',
  HUSA: 'from-[#b91c1c]/80 to-[#1f1236]/95 border-[#fca5a5]/45 text-[#fef2f2]',
  IRT: 'from-[#1e3a8a]/85 to-[#17163b]/95 border-[#93c5fd]/45 text-[#dbeafe]',
  KACM: 'from-[#9f1239]/85 to-[#281233]/95 border-[#fda4af]/40 text-[#ffe4e6]',
  MAT: 'from-[#1e40af]/80 to-[#4c1d3d]/90 border-[#f9a8d4]/40 text-[#f8fafc]',
  MAS: 'from-[#a16207]/85 to-[#23152e]/95 border-[#fde047]/45 text-[#fef9c3]',
  RCA: 'from-[#065f46]/90 to-[#142a2e]/95 border-[#6ee7b7]/50 text-[#d1fae5]',
  RCAZ: 'from-[#1d4ed8]/85 to-[#1e1b4b]/95 border-[#93c5fd]/40 text-[#e0e7ff]',
  RSB: 'from-[#c2410c]/90 to-[#271321]/95 border-[#fdba74]/55 text-[#ffedd5]',
  UTS: 'from-[#854d0e]/80 to-[#1a182f]/95 border-[#fde68a]/40 text-[#fef3c7]',
  USAT: 'from-[#0f766e]/85 to-[#171d38]/95 border-[#5eead4]/40 text-[#ccfbf1]',
  WST: 'from-[#334155]/90 to-[#1e1435]/95 border-[#cbd5e1]/40 text-[#f1f5f9]',
  WAC: 'from-[#b91c1c]/90 to-[#310f24]/95 border-[#e8c87a]/60 text-[#fff5e1]',
};

const LOGO_SIZE_CLASSES: Record<NonNullable<ClubBadgeProps['size']>, string> = {
  xs: 'h-6 w-6',
  sm: 'h-[26px] w-[26px]',
  md: 'h-[36px] w-[36px]',
  lg: 'h-[50px] w-[50px]',
  xl: 'h-14 w-14 sm:h-[70px] sm:w-[70px]',
};

const SIZE_CLASSES: Record<NonNullable<ClubBadgeProps['size']>, string> = {
  xs: 'h-6 w-6 rounded-[6px] text-[7px]',
  sm: 'h-[26px] w-[26px] rounded-[7px] text-[7.5px]',
  md: 'h-[36px] w-[36px] rounded-[9px] text-[8.5px]',
  lg: 'h-[50px] w-[50px] rounded-[14px] text-[11px]',
  xl: 'h-14 w-14 sm:h-[70px] sm:w-[70px] rounded-[18px] text-[13px] sm:text-[16px]',
};

export function ClubBadge({ code, team, size = 'md' }: ClubBadgeProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const logoSrc = CLUB_LOGOS[code] ?? CLUB_LOGOS[team?.code ?? ''];

  if (logoSrc && failedSrc !== logoSrc) {
    return (
      <span
        title={team?.name ?? code}
        className={`relative inline-grid shrink-0 place-items-center transition-transform duration-200 hover:scale-105 ${LOGO_SIZE_CLASSES[size]}`}
      >
        <img
          src={logoSrc}
          alt={`${team?.name ?? code} crest`}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(logoSrc)}
          className="block h-full w-full object-contain drop-shadow-[0_1px_2px_rgba(8,3,20,0.45)]"
        />
      </span>
    );
  }

  const displayCode = code === 'AS FAR' ? 'FAR' : code;
  const accent =
    CLUB_ACCENTS[code] ||
    (team?.competition === 'CAF Champions League'
      ? 'from-[#e8c87a]/30 to-[#7c3aed]/45 border-[#e8c87a]/50 text-[#fff4d8]'
      : team?.competition === 'CAF Confederation Cup'
        ? 'from-[#c026d3]/30 to-[#5b21b6]/50 border-[#d8b4fe]/45 text-[#f5d0fe]'
        : 'from-[#a78bfa]/25 to-[#5b21b6]/45 border-[#c4b5fd]/35 text-[#f3eaff]');

  const isUcl = team?.competition === 'CAF Champions League';
  const isCup = team?.competition === 'CAF Confederation Cup';

  return (
    <span
      title={team?.name ?? code}
      className={`relative inline-grid shrink-0 place-items-center border bg-gradient-to-br font-[var(--font-display)] font-extrabold tracking-[0.04em] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_12px_rgba(6,2,18,0.4)] transition-transform duration-200 ${accent} ${SIZE_CLASSES[size]}`}
    >
      <span className="leading-none">{displayCode}</span>
      {(isUcl || isCup) && size !== 'xs' && size !== 'sm' && (
        <span
          aria-hidden="true"
          className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-[#120921] ${
            isUcl ? 'bg-[#e8c87a]' : 'bg-[#f0abfc]'
          }`}
        />
      )}
    </span>
  );
}

export function AmbientBackground() {
  return (
    <div className="ambient-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-[120px] -top-[140px] h-[520px] w-[520px] rounded-full bg-[#6d28d9] opacity-40 blur-[90px]" />
      <div className="absolute -right-[180px] top-[320px] h-[460px] w-[460px] rounded-full bg-[#9333ea] opacity-25 blur-[90px]" />
      <div className="absolute -bottom-[260px] left-[28%] h-[600px] w-[600px] rounded-full bg-[#4c1d95] opacity-30 blur-[90px]" />
      <svg
        className="absolute inset-0 h-full w-full opacity-85"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="ambientPitchLine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a855f7" stopOpacity="0.16" />
            <stop offset="1" stopColor="#c084fc" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#ambientPitchLine)" strokeWidth="1">
          <circle cx="1220" cy="180" r="290" />
          <circle cx="1220" cy="180" r="180" />
          <circle cx="1220" cy="180" r="72" />
          <path d="M930 180h580M1220 -110v580" />
          <rect x="960" y="-80" width="520" height="520" rx="4" transform="rotate(12 1220 180)" />
          <path d="M-100 740L700 260M-160 860L640 380" />
        </g>
      </svg>
    </div>
  );
}
