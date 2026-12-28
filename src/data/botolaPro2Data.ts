import rawData from './botolaPro2.json';
import type { Bp2Club, Bp2Dataset, Bp2Match } from '../types/botola2';

export const bp2Data = rawData as Bp2Dataset;

export const clubByCode: Record<string, Bp2Club> = Object.fromEntries(
  bp2Data.clubs.map((c) => [c.code, c]),
);

export const uniqueCities: string[] = Array.from(
  new Set(bp2Data.clubs.map((c) => c.city)),
).sort((a, b) => a.localeCompare(b));

export const uniqueStadiums: string[] = Array.from(
  new Set(bp2Data.clubs.map((c) => c.stadium)),
).sort((a, b) => a.localeCompare(b));

export const shortClubName = (fullName: string): string => {
  const idx = fullName.indexOf('(');
  return idx > 0 ? fullName.slice(0, idx).trim() : fullName;
};

export const parseMatchDate = (dateStr: string): Date => {
  const cleaned = dateStr.replace(/^[A-Za-z]{3},\s*/, '').trim();
  return new Date(`${cleaned} 12:00:00`);
};

export const getMatchesForRound = (round: number): Bp2Match[] =>
  bp2Data.matches.filter((m) => m.round === round);

export const getMatchesForClub = (code: string): Bp2Match[] =>
  bp2Data.matches.filter((m) => m.homeCode === code || m.awayCode === code);

export const formatShortDate = (dateStr: string): string => {
  const match = dateStr.match(/\d{2}\s+[A-Za-z]{3}\s+\d{4}/);
  return match ? match[0] : dateStr;
};

export interface MonogramStyle {
  bg: string;
  text: string;
  ring: string;
}

/**
 * Refined purple/violet/slate monogram styles — authentic typographic crests
 * used because no official PNG logos are included in the workspace for Botola Pro 2 clubs.
 */
export const CLUB_MONOGRAMS: Record<string, MonogramStyle> = {
  OD:   { bg: '#166534', text: '#FFFFFF', ring: '#BBF7D0' },
  IZK:  { bg: '#4C1D95', text: '#FFFFFF', ring: '#DDD6FE' },
  OCK:  { bg: '#15803D', text: '#FFFFFF', ring: '#BBF7D0' },
  WAF:  { bg: '#3730A3', text: '#FFFFFF', ring: '#C7D2FE' },
  USYM: { bg: '#6D28D9', text: '#FFFFFF', ring: '#DDD6FE' },
  USMO: { bg: '#1D4ED8', text: '#FFFFFF', ring: '#BFDBFE' },
  SM:   { bg: '#991B1B', text: '#FFFFFF', ring: '#FECACA' },
  OCS:  { bg: '#1E3A8A', text: '#FFFFFF', ring: '#BFDBFE' },
  MCO:  { bg: '#065F46', text: '#FFFFFF', ring: '#A7F3D0' },
  CJBG: { bg: '#5B21B6', text: '#FFFFFF', ring: '#DDD6FE' },
  KAC:  { bg: '#14532D', text: '#FFFFFF', ring: '#BBF7D0' },
  JSM:  { bg: '#B45309', text: '#FFFFFF', ring: '#FDE68A' },
  SCCM: { bg: '#7F1D1D', text: '#FFFFFF', ring: '#FECACA' },
  JSS:  { bg: '#0F766E', text: '#FFFFFF', ring: '#99F6E4' },
  USB:  { bg: '#334155', text: '#FFFFFF', ring: '#CBD5E1' },
  CAK:  { bg: '#881337', text: '#FFFFFF', ring: '#FECDD3' },
};

/**
 * Authentic official club crest assets provided by the user for all 16 Botola Pro 2 clubs.
 */
export const CLUB_LOGOS: Record<string, string> = {
  CAK:  '/assets/aistudio/CAK_logo_e9f30d24.gif',
  CJBG: '/assets/aistudio/CJBG-LOGO_page-0001-1_57d8a4b0.jpg',
  USB:  '/assets/aistudio/Logo_USB_Team_2025_8e3aed87.png',
  JSS:  '/assets/aistudio/image_886b03bf.webp',
  SCCM: '/assets/aistudio/SCC_Mohammedia_774e18f0.png',
  JSM:  '/assets/aistudio/medium_59e2efd5.png',
  KAC:  '/assets/aistudio/KAC_de_K_nitra__logo_.svg_a436c6b9.webp',
  MCO:  '/assets/aistudio/MO_Oujda__logo_.svg_2cbbca8a.webp',
  OCS:  '/assets/aistudio/Olympic_Club_Safi_logo.svg_1520ae7d.webp',
  SM:   '/assets/aistudio/Stade_Marocain__logo_.svg_df578067.webp',
  USMO: '/assets/aistudio/70k7L9xWhlFTSLNqmFovc82UwS6xgwQceQdCqHww_bfcfd9e6.png',
  USYM: '/assets/aistudio/Logo_Union_sportive_Yacoub_El_Mansour_a2d25fbb.jpg',
  WAF:  '/assets/aistudio/Wydad_de_F_s_Logo_df8b77ea.png',
  OCK:  '/assets/aistudio/olympique-club-khouribga-ock-logo-png_seeklogo-482278_e154d854.png',
  IZK:  '/assets/aistudio/blason-128_a2ccbe58.webp',
  OD:   '/assets/aistudio/Olympique_dcheira_logo_0bf8f434.jpg',
};

export const getMonogramStyle = (code: string): MonogramStyle =>
  CLUB_MONOGRAMS[code] ?? { bg: '#4C1D95', text: '#FFFFFF', ring: '#DDD6FE' };
