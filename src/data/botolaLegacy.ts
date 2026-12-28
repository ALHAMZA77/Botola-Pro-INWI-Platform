export interface LegacyLayer {
  period: string;
  title: string;
  description: string;
  reference: string;
  badge: string;
}

export interface LegacyTimelineEvent {
  date: string;
  title: string;
  details: string;
  highlight?: boolean;
}

export type LegacyEraKey =
  | '1956-1970'
  | '1970-1984'
  | '1984-1998'
  | '1998-2012'
  | '2012-2026';

export interface LegacyChampionSeason {
  season: string;
  champion: string;
  code: string;
  era: LegacyEraKey;
  note?: string;
  proEra?: boolean;
  streakTag?: string;
}

export interface LegacyTitleRecord {
  club: string;
  code: string;
  titles: number;
  context?: string;
}

export interface LegacyAllTimeRecord {
  club: string;
  code: string;
  titles: number;
  note?: string;
}

export interface LegacyClubOrigin {
  club: string;
  code: string;
  founding: string;
  note: string;
}

export interface LegacyCurrentClub {
  club: string;
  code: string;
  city: string;
  founding: string;
  note: string;
}

export interface LegacyIconProfile {
  name: string;
  initials: string;
  subtitle: string;
  era: string;
  summary: string;
  source: string;
  spotlight?: 'coach' | 'prewar' | 'icon';
}

export interface LegacyDataRule {
  title: string;
  detail: string;
}

export interface LegacySourceItem {
  id: number;
  title: string;
  detail: string;
}

export const LEGACY_PDF_URL =
  '/assets/aistudio/Botola_Legacy_Moroccan_Football_1957-2026_e279b479.pdf';

export const LEGACY_LAYERS: LegacyLayer[] = [
  {
    period: '1915/16 – 1954/55',
    title: 'Pre-Independence Morocco League',
    badge: 'Foundational Era',
    description:
      'The Morocco League under the colonial-era regional football structure. The first recorded champion was CA Casablanca. The 1955/56 season had no competition.',
    reference: 'Historical pre-independence record [1]',
  },
  {
    period: '1956/57 – 2010/11',
    title: 'National Championship Era',
    badge: 'Independence Era',
    description:
      'The national championship after independence and the creation of the new national football structure, forming the backbone of the 70-season record.',
    reference: '70-season post-independence record [1]',
  },
  {
    period: '2011/12 onward',
    title: 'Professional Botola Pro Era',
    badge: 'Modern Era',
    description:
      'The professional era, with the championship branded as Botola Pro. The LNFP was created in 2015 to manage professional competitions.',
    reference: 'Government record and LNFP [13][14]',
  },
];

export const LEGACY_EDITORIAL_RULES: string[] = [
  'A season is written as 1956/57, not simply 1957, because the football championship crosses two calendar years.',
  'The 2025/26 season is the latest completed season. The 2026/27 season is not assigned a champion in this archive.',
  'Club foundation dates and later mergers are distinguished where records differ.',
  'Pre-independence regional titles are not mixed into the 70-title post-independence ranking.',
];

export const LEGACY_TIMELINE: LegacyTimelineEvent[] = [
  {
    date: '1913',
    title: 'Early Organised Football',
    details:
      'Union Sportive Marocaine (USM) is established in Casablanca, one of the early pillars of organised football in Morocco.',
  },
  {
    date: '1915/16',
    title: 'First Recorded Morocco League',
    details:
      "The first recorded Morocco League season is played; CA Casablanca is listed as champion. FRMF's history page describes the league's start in 1916.",
    highlight: true,
  },
  {
    date: '1917–1949',
    title: 'Birth of Enduring Clubs',
    details:
      'Racing Casablanca (1917), Moghreb Tétouan (1922), Wydad (1937), KAC Kénitra (1938), FUS/MAS/Hassania (1946), Kawkab (1947), Chabab (1948) and Raja (1949) emerge.',
  },
  {
    date: '1955/56',
    title: 'Transition Year',
    details: 'No Morocco League competition is recorded for this season.',
  },
  {
    date: '1956/57',
    title: 'National Championship Begins',
    details:
      'The national championship after independence begins. Wydad Casablanca wins the first post-independence title.',
    highlight: true,
  },
  {
    date: '1960s',
    title: 'AS FAR Dynasty',
    details:
      'AS FAR becomes a major force, winning four consecutive championships from 1960/61 to 1963/64 and several more during the decade.',
  },
  {
    date: '1970s–1980s',
    title: 'Nationwide Champions',
    details:
      'Champions spread across the country: KAC, MAS, Raja Beni Mellal, MC Oujda, Chabab Mohammedia, Kawkab and others join Wydad and FAR on the honours roll.',
  },
  {
    date: '1990s–2000s',
    title: 'Raja’s Historic Six-in-a-Row',
    details:
      "Raja's run of six consecutive titles from 1995/96 to 2000/01 becomes a defining period. Wydad, Hassania, FAR and other clubs also win titles.",
    highlight: true,
  },
  {
    date: '2011/12',
    title: 'Professional Botola Era Begins',
    details:
      'The professional Botola format begins — the 55th season in the historical top-flight sequence. Moghreb Tétouan wins the inaugural professional-era season.',
    highlight: true,
  },
  {
    date: '2015',
    title: 'LNFP Created',
    details: 'The National Professional Football League (LNFP) is created by the FRMF.',
  },
  {
    date: '2017/18',
    title: 'Ittihad Tanger’s First Title',
    details: 'Ittihad Tanger wins its first national league championship.',
  },
  {
    date: '2024/25',
    title: 'RS Berkane’s Maiden Crown',
    details: 'RS Berkane wins its first national league championship.',
  },
  {
    date: '2025/26',
    title: 'MAS Fès Claims Fifth Title',
    details:
      'MAS Fès finishes first with 59 points and claims its fifth national league title on 5 July 2026 (announced by the Ministry on 6 July 2026 after a 2–0 win over Olympique Dcheira).',
    highlight: true,
  },
];

export const LEGACY_ERAS: Array<{
  key: LegacyEraKey;
  range: string;
  subtitle: string;
  callout?: string;
}> = [
  {
    key: '1956-1970',
    range: '1956/57 – 1969/70',
    subtitle: 'The first national championship era',
    callout:
      '1956/57 is the first post-independence season in this national record. It is not the first season of Moroccan organised league football; the historical Morocco League begins in 1915/16.',
  },
  {
    key: '1970-1984',
    range: '1970/71 – 1983/84',
    subtitle: 'A wider national honours roll',
  },
  {
    key: '1984-1998',
    range: '1984/85 – 1997/98',
    subtitle: 'Rivalries, dynasties and new champions',
  },
  {
    key: '1998-2012',
    range: '1998/99 – 2011/12',
    subtitle: "Raja's run and the start of professionalism",
    callout:
      'The 2011/12 season marks the beginning of the professional Botola format. It is the 55th season in the historical top-flight sequence, but the first under the professional-league format.',
  },
  {
    key: '2012-2026',
    range: '2012/13 – 2025/26',
    subtitle: 'The modern Botola era',
    callout:
      "MAS Fès won the 2025/26 title on 5 July 2026, finishing on 59 points. It was the club's fifth national league championship.",
  },
];

export const LEGACY_CHAMPIONS: LegacyChampionSeason[] = [
  // 1956/57 - 1969/70
  { season: '1956/57', champion: 'Wydad Casablanca', code: 'WAC', era: '1956-1970' },
  { season: '1957/58', champion: 'Kawkab Marrakech', code: 'KACM', era: '1956-1970', note: 'KAC Marrakech' },
  { season: '1958/59', champion: 'Etoile Jeunesse Sportive Casablanca', code: 'EJSC', era: '1956-1970', note: 'Etoile / EJS Casablanca' },
  { season: '1959/60', champion: 'KAC Kénitra', code: 'KAC', era: '1956-1970' },
  { season: '1960/61', champion: 'AS FAR', code: 'AS FAR', era: '1956-1970', note: 'FAR Rabat', streakTag: 'FAR 4-peat (1/4)' },
  { season: '1961/62', champion: 'AS FAR', code: 'AS FAR', era: '1956-1970', note: 'FAR Rabat', streakTag: 'FAR 4-peat (2/4)' },
  { season: '1962/63', champion: 'AS FAR', code: 'AS FAR', era: '1956-1970', note: 'FAR Rabat', streakTag: 'FAR 4-peat (3/4)' },
  { season: '1963/64', champion: 'AS FAR', code: 'AS FAR', era: '1956-1970', note: 'FAR Rabat', streakTag: 'FAR 4-peat (4/4)' },
  { season: '1964/65', champion: 'MAS Fès', code: 'MAS', era: '1956-1970', note: 'Maghreb Association Sportive' },
  { season: '1965/66', champion: 'Wydad Casablanca', code: 'WAC', era: '1956-1970' },
  { season: '1966/67', champion: 'AS FAR', code: 'AS FAR', era: '1956-1970', note: 'FAR Rabat' },
  { season: '1967/68', champion: 'AS FAR', code: 'AS FAR', era: '1956-1970', note: 'FAR Rabat' },
  { season: '1968/69', champion: 'Wydad Casablanca', code: 'WAC', era: '1956-1970' },
  { season: '1969/70', champion: 'AS FAR', code: 'AS FAR', era: '1956-1970', note: 'FAR Rabat' },

  // 1970/71 - 1983/84
  { season: '1970/71', champion: 'Renaissance Settat', code: 'RSS', era: '1970-1984' },
  { season: '1971/72', champion: 'Racing Casablanca (ADM)', code: 'RAC', era: '1970-1984', note: 'Recorded as ADM Casablanca (Racing)' },
  { season: '1972/73', champion: 'KAC Kénitra', code: 'KAC', era: '1970-1984' },
  { season: '1973/74', champion: 'Raja Beni Mellal', code: 'RBM', era: '1970-1984' },
  { season: '1974/75', champion: 'MC Oujda', code: 'MCO', era: '1970-1984' },
  { season: '1975/76', champion: 'Wydad Casablanca', code: 'WAC', era: '1970-1984', streakTag: 'WAC 3-peat (1/3)' },
  { season: '1976/77', champion: 'Wydad Casablanca', code: 'WAC', era: '1970-1984', streakTag: 'WAC 3-peat (2/3)' },
  { season: '1977/78', champion: 'Wydad Casablanca', code: 'WAC', era: '1970-1984', streakTag: 'WAC 3-peat (3/3)' },
  { season: '1978/79', champion: 'MAS Fès', code: 'MAS', era: '1970-1984', note: 'Maghreb Association Sportive' },
  { season: '1979/80', champion: 'Chabab Mohammedia', code: 'SCCM', era: '1970-1984' },
  { season: '1980/81', champion: 'KAC Kénitra', code: 'KAC', era: '1970-1984' },
  { season: '1981/82', champion: 'KAC Kénitra', code: 'KAC', era: '1970-1984' },
  { season: '1982/83', champion: 'MAS Fès', code: 'MAS', era: '1970-1984', note: 'Maghreb Association Sportive' },
  { season: '1983/84', champion: 'AS FAR', code: 'AS FAR', era: '1970-1984', note: 'FAR Rabat' },

  // 1984/85 - 1997/98
  { season: '1984/85', champion: 'MAS Fès', code: 'MAS', era: '1984-1998', note: 'Maghreb Association Sportive' },
  { season: '1985/86', champion: 'Wydad Casablanca', code: 'WAC', era: '1984-1998' },
  { season: '1986/87', champion: 'AS FAR', code: 'AS FAR', era: '1984-1998', note: 'FAR Rabat' },
  { season: '1987/88', champion: 'Raja Casablanca', code: 'RCA', era: '1984-1998' },
  { season: '1988/89', champion: 'AS FAR', code: 'AS FAR', era: '1984-1998', note: 'FAR Rabat' },
  { season: '1989/90', champion: 'Wydad Casablanca', code: 'WAC', era: '1984-1998' },
  { season: '1990/91', champion: 'Wydad Casablanca', code: 'WAC', era: '1984-1998' },
  { season: '1991/92', champion: 'Kawkab Marrakech', code: 'KACM', era: '1984-1998', note: 'KAC Marrakech' },
  { season: '1992/93', champion: 'Wydad Casablanca', code: 'WAC', era: '1984-1998' },
  { season: '1993/94', champion: 'Olympique Casablanca', code: 'COC', era: '1984-1998', note: 'Historic club; football section ended in 1995' },
  { season: '1994/95', champion: 'CODM Meknès', code: 'CODM', era: '1984-1998' },
  { season: '1995/96', champion: 'Raja Casablanca', code: 'RCA', era: '1984-1998', streakTag: 'RCA 6-peat (1/6)' },
  { season: '1996/97', champion: 'Raja Casablanca', code: 'RCA', era: '1984-1998', streakTag: 'RCA 6-peat (2/6)' },
  { season: '1997/98', champion: 'Raja Casablanca', code: 'RCA', era: '1984-1998', streakTag: 'RCA 6-peat (3/6)' },

  // 1998/99 - 2011/12
  { season: '1998/99', champion: 'Raja Casablanca', code: 'RCA', era: '1998-2012', streakTag: 'RCA 6-peat (4/6)' },
  { season: '1999/00', champion: 'Raja Casablanca', code: 'RCA', era: '1998-2012', streakTag: 'RCA 6-peat (5/6)' },
  { season: '2000/01', champion: 'Raja Casablanca', code: 'RCA', era: '1998-2012', streakTag: 'RCA 6-peat (6/6)' },
  { season: '2001/02', champion: 'Hassania Agadir', code: 'HUSA', era: '1998-2012' },
  { season: '2002/03', champion: 'Hassania Agadir', code: 'HUSA', era: '1998-2012' },
  { season: '2003/04', champion: 'Raja Casablanca', code: 'RCA', era: '1998-2012' },
  { season: '2004/05', champion: 'AS FAR', code: 'AS FAR', era: '1998-2012', note: 'FAR Rabat' },
  { season: '2005/06', champion: 'Wydad Casablanca', code: 'WAC', era: '1998-2012' },
  { season: '2006/07', champion: 'Olympique Khouribga', code: 'OCK', era: '1998-2012' },
  { season: '2007/08', champion: 'AS FAR', code: 'AS FAR', era: '1998-2012', note: 'FAR Rabat' },
  { season: '2008/09', champion: 'Raja Casablanca', code: 'RCA', era: '1998-2012' },
  { season: '2009/10', champion: 'Wydad Casablanca', code: 'WAC', era: '1998-2012' },
  { season: '2010/11', champion: 'Raja Casablanca', code: 'RCA', era: '1998-2012' },
  { season: '2011/12', champion: 'Moghreb Tétouan', code: 'MAT', era: '1998-2012', note: 'MA Tétouan / MAT · Inaugural Botola Pro', proEra: true },

  // 2012/13 - 2025/26
  { season: '2012/13', champion: 'Raja Casablanca', code: 'RCA', era: '2012-2026', proEra: true },
  { season: '2013/14', champion: 'Moghreb Tétouan', code: 'MAT', era: '2012-2026', note: 'MA Tétouan / MAT', proEra: true },
  { season: '2014/15', champion: 'Wydad Casablanca', code: 'WAC', era: '2012-2026', proEra: true },
  { season: '2015/16', champion: 'FUS Rabat', code: 'FUS', era: '2012-2026', proEra: true },
  { season: '2016/17', champion: 'Wydad Casablanca', code: 'WAC', era: '2012-2026', proEra: true },
  { season: '2017/18', champion: 'Ittihad Tanger', code: 'IRT', era: '2012-2026', note: 'IR Tanger / IRT', proEra: true },
  { season: '2018/19', champion: 'Wydad Casablanca', code: 'WAC', era: '2012-2026', proEra: true },
  { season: '2019/20', champion: 'Raja Casablanca', code: 'RCA', era: '2012-2026', proEra: true },
  { season: '2020/21', champion: 'Wydad Casablanca', code: 'WAC', era: '2012-2026', proEra: true },
  { season: '2021/22', champion: 'Wydad Casablanca', code: 'WAC', era: '2012-2026', proEra: true },
  { season: '2022/23', champion: 'AS FAR', code: 'AS FAR', era: '2012-2026', note: 'FAR Rabat', proEra: true },
  { season: '2023/24', champion: 'Raja Casablanca', code: 'RCA', era: '2012-2026', proEra: true },
  { season: '2024/25', champion: 'RS Berkane', code: 'RSB', era: '2012-2026', note: 'Renaissance Sportive de Berkane', proEra: true },
  { season: '2025/26', champion: 'MAS Fès', code: 'MAS', era: '2012-2026', note: 'Maghreb Association Sportive · 59 pts', proEra: true },
];

export const LEGACY_TITLE_RECORDS: LegacyTitleRecord[] = [
  { club: 'Wydad Casablanca', code: 'WAC', titles: 22, context: '22 Botola titles — the greatest team in Botola history' },
  { club: 'AS FAR', code: 'AS FAR', titles: 13 },
  { club: 'Raja Casablanca', code: 'RCA', titles: 13 },
  { club: 'MAS Fès', code: 'MAS', titles: 5 },
  { club: 'KAC Kénitra', code: 'KAC', titles: 4 },
  { club: 'Hassania Agadir', code: 'HUSA', titles: 2 },
  { club: 'Kawkab Marrakech', code: 'KACM', titles: 2 },
  { club: 'Moghreb Tétouan', code: 'MAT', titles: 2 },
  { club: '12 other clubs', code: 'OTH', titles: 1, context: 'Each won one post-independence title' },
];

export const LEGACY_ALL_TIME_RECORDS: LegacyAllTimeRecord[] = [
  { club: 'Wydad AC', code: 'WAC', titles: 22, note: 'All-time Botola record holder' },
  { club: 'US Marocaine', code: 'USM', titles: 16, note: 'Pre-independence powerhouse' },
  { club: 'AS FAR', code: 'AS FAR', titles: 13 },
  { club: 'Raja Casablanca', code: 'RCA', titles: 13 },
  { club: 'Olympique Marocaine', code: 'OM', titles: 6, note: 'Pre-independence era' },
  { club: 'MAS Fès', code: 'MAS', titles: 5 },
  { club: 'KAC Kénitra', code: 'KAC', titles: 4 },
];

export const LEGACY_CLUB_ORIGINS: LegacyClubOrigin[] = [
  { club: 'Wydad Casablanca (WAC)', code: 'WAC', founding: '1937', note: 'Club founded 8 May 1937; football section began in 1939.' },
  { club: 'Racing Casablanca (RAC / ADM)', code: 'RAC', founding: '1917', note: 'Racing Athletic Club founded in March 1917; 1971/72 listing appears as ADM (Racing).' },
  { club: 'Olympique Casablanca (COC)', code: 'COC', founding: '1904*', note: 'Commonly recorded club origin; football identity and corporate name changed over time; football section ended in 1995.' },
  { club: 'Moghreb Tétouan (MAT)', code: 'MAT', founding: '1922', note: 'Founded as Atlético Tetuán; later separated/reconstituted in 1956.' },
  { club: 'Olympique Khouribga (OCK)', code: 'OCK', founding: '1923', note: 'Club origin recorded in 1923.' },
  { club: 'KAC Kénitra', code: 'KAC', founding: '1938', note: 'Kénitra Athletic Club.' },
  { club: 'Etoile Jeunesse Sportive Casablanca', code: 'EJSC', founding: '1942', note: 'Founded as Sporting Club Trois Étoiles; name changed later.' },
  { club: 'MAS Fès', code: 'MAS', founding: '1946', note: 'Maghreb Association Sportive de Fès.' },
  { club: 'Hassania Agadir (HUSA)', code: 'HUSA', founding: '1946', note: "Hassania Union Sportive d'Agadir." },
  { club: 'FUS Rabat', code: 'FUS', founding: '1946', note: 'Founded 10 April 1946.' },
  { club: 'MC Oujda', code: 'MCO', founding: '1946', note: 'Mouloudia Club Oujda.' },
  { club: 'Renaissance Settat', code: 'RSS', founding: '1946', note: 'Renaissance Sportive de Settat.' },
  { club: 'Kawkab Marrakech', code: 'KACM', founding: '1947', note: 'Kawkab Athlétique Club de Marrakech.' },
  { club: 'Chabab Mohammedia', code: 'SCCM', founding: '1948', note: 'Sporting Club Chabab de Mohammedia.' },
  { club: 'Raja Casablanca', code: 'RCA', founding: '1949', note: 'Founded 20 March 1949.' },
  { club: 'Raja Beni Mellal', code: 'RBM', founding: '1956', note: 'Founded through a merger of local clubs.' },
  { club: 'Ittihad Tanger (IRT)', code: 'IRT', founding: '1957 / 1983', note: 'Official club history cites 1957; 1983 marks a later reorganisation/merger into IRT.' },
  { club: 'AS FAR Rabat', code: 'AS FAR', founding: '1958', note: 'Founded 1 September 1958.' },
  { club: 'CODM Meknès', code: 'CODM', founding: '1962', note: 'Created through a merger of local sporting entities.' },
  { club: 'RS Berkane', code: 'RSB', founding: '1970', note: 'Current identity formed by merger; predecessor AS Berkane dates to 1938.' },
];

export const LEGACY_CURRENT_CLUBS: LegacyCurrentClub[] = [
  { club: 'AS FAR', code: 'AS FAR', city: 'Rabat', founding: '1958', note: 'Founded 1 September 1958.' },
  { club: 'CODM Meknès', code: 'CODM', city: 'Meknès', founding: '1962', note: 'Formed through a merger of local sporting entities.' },
  { club: 'Difaâ Hassani El Jadida (DHJ)', code: 'DHJ', city: 'El Jadida', founding: '1956', note: 'Founded 6 June 1956.' },
  { club: 'FUS Rabat', code: 'FUS', city: 'Rabat', founding: '1946', note: 'Founded 10 April 1946.' },
  { club: 'Hassania Agadir (HUSA)', code: 'HUSA', city: 'Agadir', founding: '1946', note: "Hassania Union Sportive d'Agadir." },
  { club: 'Ittihad Tanger (IRT)', code: 'IRT', city: 'Tangier', founding: '1957 / 1983', note: 'Official history cites 1957; later reorganisation in 1983.' },
  { club: 'Kawkab Marrakech (KACM)', code: 'KACM', city: 'Marrakech', founding: '1947', note: 'Kawkab Athlétique Club de Marrakech.' },
  { club: 'MAS Fès', code: 'MAS', city: 'Fès', founding: '1946', note: 'Maghreb Association Sportive de Fès.' },
  { club: 'Moghreb Tétouan (MAT)', code: 'MAT', city: 'Tétouan', founding: '1922 / 1956', note: 'Roots as Atlético Tetuán; current Moroccan identity after 1956.' },
  { club: 'Raja Casablanca', code: 'RCA', city: 'Casablanca', founding: '1949', note: 'Founded 20 March 1949.' },
  { club: 'Renaissance Zemamra (RCAZ)', code: 'RCAZ', city: 'Zemamra', founding: '1977', note: 'Trademark/club badge records display 1977.' },
  { club: 'RS Berkane', code: 'RSB', city: 'Berkane', founding: '1970', note: 'Current identity formed by merger; predecessor AS Berkane dates to 1938.' },
  { club: 'US Amal Tiznit (USAT)', code: 'USAT', city: 'Tiznit', founding: '1948', note: 'Club channel describes the club as established in 1948.' },
  { club: 'Union Touarga Sport (UTS)', code: 'UTS', city: 'Rabat / Touarga', founding: '1970/71', note: 'Official UTS material has both 1970 and 1971 references; retain the year range until clarified.' },
  { club: 'Wydad Casablanca', code: 'WAC', city: 'Casablanca', founding: '1937 / 1939', note: 'Club founded in 1937; football section from 1939.' },
  { club: 'Widad Témara (WST)', code: 'WST', city: 'Témara', founding: '1993', note: 'Year reported in secondary club-history references.' },
];

export const LEGACY_DATE_QUALIFICATIONS: string[] = [
  "Wydad: FIFA records the club's foundation on 8 May 1937; FRMF's chronology separately records the football section from 1939 [3][5].",
  "Ittihad Tanger: the club's official site cites 1957; a later 1983 reorganisation brought together local clubs under the IRT identity [6].",
  'RS Berkane: the present club identity dates from the 1970 merger of Union Sportive de Berkane and Chabab Riadhi de Berkane; its predecessor AS Berkane dates to 1938 [2].',
  'Olympique Casablanca: 1904 is commonly reported for the wider Club Olympique de Casablanca institution; the precise history of its football section and name changes should be represented separately.',
  'Raja Beni Mellal: formed in 1956 through the union of local clubs; SNRT confirms the foundation and its 1973/74 title [16].',
];

export const LEGACY_ICONS: LegacyIconProfile[] = [
  {
    name: 'Larbi Benbarek',
    initials: 'LB',
    subtitle: 'THE BLACK PEARL | PIONEER OF THE PRE-WAR ERA',
    era: 'Pre-Independence',
    spotlight: 'prewar',
    summary:
      "A Casablanca-born forward whose technique and charisma carried him from US Marocaine to major clubs in France and Spain, including Olympique de Marseille and Atlético Madrid. His nickname, 'The Black Pearl', became part of football history across North Africa and Europe.",
    source: 'Source: FRMF tribute [11].',
  },
  {
    name: 'Ahmed Faras',
    initials: 'AF',
    subtitle: 'CHABAB MOHAMMEDIA | 1970s ICON',
    era: '1965 – 1982',
    spotlight: 'icon',
    summary:
      "Faras spent 17 years with Chabab Mohammedia (1965–1982), won the national league with the club in 1980 and became captain of Morocco's 1976 Africa Cup of Nations-winning team. He was named African Footballer of the Year in 1975. He died on 16 July 2025.",
    source: 'Sources: FIFA [7]; Yabiladi career tribute.',
  },
  {
    name: 'Badou Zaki',
    initials: 'BZ',
    subtitle: 'WYDAD CASABLANCA | GOALKEEPING ICON',
    era: '1978 – 1986',
    spotlight: 'icon',
    summary:
      "Zaki played for Wydad from 1978 to 1986, making 344 appearances and winning two league titles with the club. He was central to Morocco's landmark 1986 World Cup campaign and later coached the national team.",
    source: 'Source: FIFA Wydad profile and Zaki interview [5][10].',
  },
  {
    name: 'Mohamed Timoumi',
    initials: 'MT',
    subtitle: 'UNION TOUARGA / AS FAR | 1985 AFRICAN PLAYER OF THE YEAR',
    era: '1980s Icon',
    spotlight: 'icon',
    summary:
      'An attacking midfielder who emerged at Union Touarga before joining AS FAR. He won the African Player of the Year award in 1985, lifted the African Champions Club title with FAR and played for Morocco at the 1986 World Cup.',
    source: 'Source: Al Jazeera profile [9].',
  },
  {
    name: 'Abdelmajid Dolmy',
    initials: 'AD',
    subtitle: 'RAJA CASABLANCA | THE MAESTRO',
    era: '1970s – 1990s',
    spotlight: 'icon',
    summary:
      "A technically gifted midfielder and one of Raja's most respected figures. Dolmy played for Morocco at the 1976 AFCON and 1986 World Cup. SNRT records his three Throne Cup wins with Raja and the UNESCO Fair Play Prize awarded in 1992.",
    source: 'Source: SNRT tribute [8].',
  },
  {
    name: 'Mustapha Hadji',
    initials: 'MH',
    subtitle: 'MOROCCO | AFRICAN PLAYER OF THE YEAR 1998',
    era: '1990s Era',
    spotlight: 'icon',
    summary:
      "Hadji became one of Morocco's most recognisable international stars of the 1990s. His performances at the 1998 World Cup, including the memorable goal against Norway, helped define his generation. He won the African Player of the Year award in 1998.",
    source: "Source: Hadji's official website [12].",
  },
  {
    name: 'Aziz Bouderbala',
    initials: 'AB',
    subtitle: 'WYDAD / MOROCCO | 1986 WORLD CUP GENERATION',
    era: '1970s – 1990s',
    spotlight: 'icon',
    summary:
      "A creative attacking player who began his senior career with Wydad before moving to European clubs. He represented Morocco at the 1986 World Cup and was recognised by CAF among the continent's notable players of the previous half-century.",
    source: 'Source: Treccani sports encyclopedia [17].',
  },
  {
    name: 'Walid Regragui',
    initials: 'WR',
    subtitle: 'COACH SPOTLIGHT | WYDAD 2021/22',
    era: 'Modern Era',
    spotlight: 'coach',
    summary:
      "A modern coaching figure whose Wydad side won the 2021/22 Moroccan league and the 2022 CAF Champions League. His chapter connects the domestic Botola story to Morocco's later international success as national-team coach.",
    source: 'Source: FIFA retrospective [18].',
  },
];

export const LEGACY_DATA_RULES: LegacyDataRule[] = [
  {
    title: 'Wydad AC record total',
    detail:
      'Wydad AC is listed with 22 Botola titles — the all-time record in Moroccan football history.',
  },
  {
    title: 'Keep league and professional eras separate',
    detail:
      '1956/57 is the first post-independence national championship season. 2011/12 is the first season of the professional format.',
  },
  {
    title: 'Do not use calendar year alone',
    detail: 'Store season as a string such as 2025/26. Display a separate year label only where useful.',
  },
  {
    title: 'Store club identity changes',
    detail:
      "Examples: RS Berkane's 1970 merger; IRT's 1957 origin and later reorganisation; Wydad's club foundation and football-section dates.",
  },
  {
    title: 'Separate team honours',
    detail:
      'League titles, Throne Cup, continental trophies, super cups and regional pre-independence championships are separate competitions.',
  },
  {
    title: 'Source every statistic',
    detail:
      'Keep a source URL, retrieval date, and confidence note for every historic foundation date, appearance total, goal count and award.',
  },
  {
    title: 'No invented gaps',
    detail:
      "When a season's standings, coach, top scorer or exact foundation day cannot be verified, leave it blank or label the record as unknown.",
  },
];

export const LEGACY_SOURCES: LegacySourceItem[] = [
  { id: 1, title: 'RSSSF - Morocco: List of Champions', detail: 'Complete season-by-season winners and title totals, including pre- and post-independence records. Updated 16 July 2026.' },
  { id: 2, title: 'RSSSF - Morocco: List of Foundation Dates', detail: 'Club foundation dates and historical merger notes. Updated 1 October 2026.' },
  { id: 3, title: 'FRMF - History of football in Morocco', detail: 'Federation chronology: early Moroccan football, the Morocco League and club milestones.' },
  { id: 4, title: 'Ministry of Education, Preschool and Sports - MAS wins 2025/26', detail: "Official announcement dated 6 July 2026; MAS's fifth national league title." },
  { id: 5, title: 'FIFA - Wydad AC club profile', detail: "Wydad's 8 May 1937 foundation, historic 22 league-title total and Badou Zaki profile." },
  { id: 6, title: 'Ittihad Tanger - Official club presentation', detail: 'Official club history cites foundation in 1957 and the 2018 league title.' },
  { id: 7, title: 'FIFA - Ahmed Faras: Our generation is unique', detail: "Faras as captain of Morocco's 1976 AFCON-winning team." },
  { id: 8, title: 'SNRT - Tribute to Abdelmajid Dolmy', detail: "Dolmy's Raja and Morocco career, 1976 AFCON and 1992 UNESCO Fair Play Prize." },
  { id: 9, title: 'Al Jazeera - Mohamed Timoumi', detail: "Timoumi's career from Union Touarga to AS FAR and 1985 African Player of the Year award." },
  { id: 10, title: "FIFA - Badou Zaki and Morocco's 1986 World Cup", detail: "Zaki's role in Morocco's landmark 1986 World Cup campaign." },
  { id: 11, title: 'FRMF - Larbi Benbarek tribute', detail: 'FRMF tribute to the Black Pearl and his international career.' },
  { id: 12, title: 'Mustapha Hadji - Official website', detail: 'Profile and award record, including African Player of the Year 1998.' },
  { id: 13, title: 'Ligue Nationale de Football Professionnel', detail: 'Official organisation of Botola Pro 1 and Botola Pro 2.' },
  { id: 14, title: 'SNRT - LNFP created in 2015', detail: 'FRMF record confirming the creation of LNFP in 2015.' },
  { id: 15, title: 'EJSC Academy - club history', detail: "Etoile Jeunesse Sportive Casablanca's official academy site cites 1942 origins." },
  { id: 16, title: 'SNRT - Raja Beni Mellal background', detail: "Raja Beni Mellal's 1956 foundation and 1973/74 league title." },
  { id: 17, title: 'Treccani - Aziz Bouderbala', detail: "Bouderbala's Wydad career, 1977/78 league title and 1986 World Cup profile." },
  { id: 18, title: 'FIFA - Walid Regragui at Wydad', detail: "Regragui's 2021/22 Wydad championship and continental success." },
  { id: 19, title: 'LNFP - official professional clubs directory', detail: 'Official directory of the 16 Botola Pro 1 clubs for the 2026/27 season.' },
  { id: 20, title: 'Union Touarga Sport - official history', detail: "Official UTS history; the page cites 1970 as the club's founding year." },
  { id: 21, title: 'US Amal Tiznit - official club channel', detail: 'Club channel describes the club as established in 1948.' },
  { id: 22, title: 'OMPIC - Renaissance Zemamra trademark record', detail: 'Official Moroccan trademark gazette displays the club badge with 1977.' },
  { id: 23, title: 'Widad Témara - club history', detail: 'A secondary historical reference lists the club’s foundation in 1993; confirm with the club before using a precise day/month.' },
  { id: 24, title: 'MAS Fès - official club history', detail: 'Club history and title record; confirms the 1946 foundation and 2025/26 championship.' },
  { id: 25, title: 'Raja CA - official 77-year documentary', detail: 'Official Raja documentary confirms its Casablanca foundation on 20 March 1949.' },
  { id: 26, title: 'Difaâ Hassani El Jadida - club history', detail: "Historical profile gives the club's foundation date as 6 June 1956." },
];
