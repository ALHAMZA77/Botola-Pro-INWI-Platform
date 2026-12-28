export interface Bp2ClubTrophy {
  competition: string;
  count: string;
  years?: string;
}

export interface Bp2ClubHeritage {
  code: string;
  shortName: string;
  founded: string;
  foundedNote?: string;
  colorsLabel: string;
  swatches: [string, string, ...string[]];
  primaryColor: string;
  secondaryColor: string;
  botola1Titles: number;
  legacyCode?: string;
  story: string;
  milestones: Array<{ year: string; detail: string }>;
  trophies: Bp2ClubTrophy[];
  sourceNote: string;
}

export const BP2_CLUB_HERITAGE: Record<string, Bp2ClubHeritage> = {
  KAC: {
    code: 'KAC',
    shortName: 'KAC Kénitra',
    founded: '1938',
    foundedNote: 'Founded 5 December 1938',
    colorsLabel: 'Green & White',
    swatches: ['#15803D', '#FFFFFF'],
    primaryColor: '#15803D',
    secondaryColor: '#22C55E',
    botola1Titles: 4,
    legacyCode: 'KAC',
    story:
      'One of Morocco’s most storied football institutions, KAC Kénitra (Kénitra Athletic Club) captured four national league titles across three separate decades — 1959/60, 1972/73, and back-to-back crowns in 1980/81 and 1981/82. Its fierce Gharb heritage and famous Stade Municipal support keep it among the defining clubs of Moroccan football.',
    milestones: [
      { year: '1938', detail: 'KAC Kénitra is established on 5 December.' },
      { year: '1959/60', detail: 'Wins its first post-independence national championship.' },
      { year: '1960/61', detail: 'Lifts the Moroccan Throne Cup to cement its golden start.' },
      { year: '1980–1982', detail: 'Claims back-to-back Botola titles to reach four total crowns.' },
      { year: '2027/28', detail: 'Proposed Botola Pro 2 campaign across 30 rounds.' },
    ],
    trophies: [
      { competition: 'Botola Pro 1 / National League', count: '4', years: '1959/60, 1972/73, 1980/81, 1981/82' },
      { competition: 'Moroccan Throne Cup', count: '1', years: '1960/61' },
      { competition: 'Moroccan Super Cup', count: '1', years: '1960' },
      { competition: 'Botola Pro 2', count: '2', years: '1976, 2002' },
    ],
    sourceNote: 'Verified from national championship archive & club records.',
  },
  MCO: {
    code: 'MCO',
    shortName: 'MC Oujda',
    founded: '1946',
    foundedNote: 'Founded 16 March 1946',
    colorsLabel: 'Green & White',
    swatches: ['#065F46', '#FFFFFF'],
    primaryColor: '#059669',
    secondaryColor: '#10B981',
    botola1Titles: 1,
    legacyCode: 'MCO',
    story:
      'Mouloudia Club d’Oujda is the flagship historic club of eastern Morocco. Immediately after independence, MCO made Moroccan football history by winning the inaugural Throne Cup in 1957 — and captured four Throne Cups in the competition’s first six editions — before lifting the 1974/75 national league title.',
    milestones: [
      { year: '1946', detail: 'Founded on 16 March 1946 in Oujda.' },
      { year: '1957', detail: 'Wins the inaugural post-independence Moroccan Throne Cup.' },
      { year: '1957–1962', detail: 'Dominates the early cup era with four Throne Cup titles.' },
      { year: '1974/75', detail: 'Claims its first national championship title.' },
      { year: '2018', detail: 'Wins Botola Pro 2 promotion back to the top flight.' },
    ],
    trophies: [
      { competition: 'Botola Pro 1 / National League', count: '1', years: '1974/75' },
      { competition: 'Moroccan Throne Cup', count: '4', years: '1957, 1958, 1960, 1962' },
      { competition: 'Moroccan Super Cup', count: '2', years: '1958, 1960' },
      { competition: 'Botola Pro 2', count: '4', years: '1950, 1993, 2003, 2018' },
    ],
    sourceNote: 'Verified from Moroccan Throne Cup & national league archive.',
  },
  OCK: {
    code: 'OCK',
    shortName: 'OC Khouribga',
    founded: '1923',
    foundedNote: 'Founded 13 June 1923',
    colorsLabel: 'Green & White',
    swatches: ['#15803D', '#FFFFFF'],
    primaryColor: '#16A34A',
    secondaryColor: '#059669',
    botola1Titles: 1,
    legacyCode: 'OCK',
    story:
      'Founded in 1923, Olympique Club de Khouribga carries more than a century of Moroccan football heritage. Long respected for its youth development and mining-city passion, OCK enjoyed its modern golden era in 2006–2007 by lifting both the Moroccan Throne Cup and its first national league title, later adding a second Throne Cup in 2015.',
    milestones: [
      { year: '1923', detail: 'Established on 13 June 1923 in Khouribga.' },
      { year: '2006', detail: 'Wins its first Moroccan Throne Cup trophy.' },
      { year: '2006/07', detail: 'Lifts the national league championship for the first time.' },
      { year: '2015', detail: 'Adds a second Moroccan Throne Cup triumph.' },
    ],
    trophies: [
      { competition: 'Botola Pro 1 / National League', count: '1', years: '2006/07' },
      { competition: 'Moroccan Throne Cup', count: '2', years: '2006, 2015' },
      { competition: 'Botola Pro 2', count: '1', years: 'Second-tier champion' },
    ],
    sourceNote: 'Verified from post-independence championship & Throne Cup archive.',
  },
  SCCM: {
    code: 'SCCM',
    shortName: 'Chabab Mohammédia',
    founded: '1948',
    foundedNote: 'Originally founded as Fedala Sport',
    colorsLabel: 'Red & Black',
    swatches: ['#B91C1C', '#111827'],
    primaryColor: '#DC2626',
    secondaryColor: '#991B1B',
    botola1Titles: 1,
    legacyCode: 'SCCM',
    story:
      'Chabab Mohammédia rose to national prominence in the 1970s with an unforgettable generation led by Moroccan legend Ahmed Faras. Playing in striking red and black, SCCM captured two Throne Cups (1972 and 1975), the 1972/73 Maghreb Cup Winners Cup, and the 1979/80 Botola championship.',
    milestones: [
      { year: '1948', detail: 'Founded in Mohammédia as Fedala Sport.' },
      { year: '1972 & 1975', detail: 'Wins two Moroccan Throne Cup titles in four years.' },
      { year: '1972/73', detail: 'Captures the Maghreb Cup Winners Cup.' },
      { year: '1979/80', detail: 'Wins its first Moroccan national league championship.' },
    ],
    trophies: [
      { competition: 'Botola Pro 1 / National League', count: '1', years: '1979/80' },
      { competition: 'Moroccan Throne Cup', count: '2', years: '1972, 1975' },
      { competition: 'Moroccan Super Cup', count: '1', years: '1975' },
      { competition: 'Maghreb Cup Winners Cup', count: '1', years: '1972/73' },
    ],
    sourceNote: 'Verified from Moroccan league & cup historical records.',
  },
  OCS: {
    code: 'OCS',
    shortName: 'OC Safi',
    founded: '1921',
    foundedNote: 'Founded 6 September 1921',
    colorsLabel: 'Red & Blue',
    swatches: ['#1E3A8A', '#DC2626'],
    primaryColor: '#1D4ED8',
    secondaryColor: '#DC2626',
    botola1Titles: 0,
    story:
      'One of Morocco’s oldest active clubs, Olympique Club de Safi traces its roots to 6 September 1921 and adopted its current identity in 1988. Known for its roaring Atlantic-coast atmosphere at Stade El Massira, OCS broke through for major national silverware by winning the Moroccan Throne Cup (2023–24).',
    milestones: [
      { year: '1921', detail: 'Established on 6 September 1921 in Safi.' },
      { year: '1988', detail: 'Adopts the modern Olympique Club de Safi identity.' },
      { year: '2023/24', detail: 'Celebrates lifting the Moroccan Throne Cup.' },
      { year: '2027/28', detail: 'Scheduled in the proposed Botola Pro 2 calendar.' },
    ],
    trophies: [
      { competition: 'Moroccan Throne Cup', count: '1', years: '2023/24' },
      { competition: 'Botola Pro 2', count: '2', years: 'Second-tier honours' },
    ],
    sourceNote: 'Verified from published club & Throne Cup records.',
  },
  OD: {
    code: 'OD',
    shortName: 'Olympique Dcheira',
    founded: '1940',
    colorsLabel: 'Green & White',
    swatches: ['#166534', '#FFFFFF'],
    primaryColor: '#15803D',
    secondaryColor: '#22C55E',
    botola1Titles: 0,
    story:
      'Founded in 1940 in the Souss-Massa region, Olympique Dcheira built a strong reputation for technical football and resilience in the second tier. In 2025, the green-and-white club lifted the Coupe d’Excellence, marking a proud milestone in its modern sporting history.',
    milestones: [
      { year: '1940', detail: 'Olympique Dcheira is founded in Dcheira El Jihadia.' },
      { year: '2025', detail: 'Wins the Coupe d’Excellence.' },
      { year: '2027/28', detail: 'Proposed 30-round Botola Pro 2 campaign.' },
    ],
    trophies: [
      { competition: 'Coupe d’Excellence', count: '1', years: '2025' },
    ],
    sourceNote: 'Verified from published club records.',
  },
  IZK: {
    code: 'IZK',
    shortName: 'IZ Khémisset',
    founded: '1940',
    foundedNote: 'Cited as 1940 / 1941 in club records',
    colorsLabel: 'Red & Green',
    swatches: ['#B91C1C', '#15803D'],
    primaryColor: '#DC2626',
    secondaryColor: '#15803D',
    botola1Titles: 0,
    story:
      'Ittihad Zemmouri de Khémisset (IZK) has long been a tough competitor across Moroccan football’s top two tiers. The club famously reached the 1973 Moroccan Throne Cup final and finished as Botola Pro 1 runners-up in 2007–2008 — the greatest league season in its history.',
    milestones: [
      { year: '1940/41', detail: 'Founded in Khémisset.' },
      { year: '1973', detail: 'Reaches the Moroccan Throne Cup final.' },
      { year: '2007/08', detail: 'Finishes runners-up in the Moroccan top flight.' },
    ],
    trophies: [
      { competition: 'Botola Pro 1 Best Finish', count: '2nd', years: '2007/08 Runner-up' },
      { competition: 'Moroccan Throne Cup Best', count: 'Final', years: '1973 Runner-up' },
    ],
    sourceNote: 'Verified from Moroccan league & cup historical records.',
  },
  WAF: {
    code: 'WAF',
    shortName: 'Widad de Fès',
    founded: '1948',
    colorsLabel: 'Black & White',
    swatches: ['#111827', '#FFFFFF'],
    primaryColor: '#4338CA',
    secondaryColor: '#6366F1',
    botola1Titles: 0,
    story:
      'Founded in 1948, Wydad Athletic de Fès (WAF) represents the historic spiritual capital alongside cross-city rival MAS. Wearing black and white, WAF made headlines nationwide by reaching the 2018 Moroccan Throne Cup final.',
    milestones: [
      { year: '1948', detail: 'Founded in Fès.' },
      { year: '2018', detail: 'Reaches the Moroccan Throne Cup final.' },
      { year: '2027/28', detail: 'Listed in the proposed Botola Pro 2 season.' },
    ],
    trophies: [
      { competition: 'Moroccan Throne Cup Best', count: 'Final', years: '2018 Runner-up' },
      { competition: 'Botola Amateur 1', count: '1', years: 'Division title' },
    ],
    sourceNote: 'Verified from published Moroccan football records.',
  },
  USYM: {
    code: 'USYM',
    shortName: 'US Yacoub El Mansour',
    founded: '1989',
    foundedNote: 'Founded 17 July 1989',
    colorsLabel: 'Blue & White',
    swatches: ['#2563EB', '#FFFFFF'],
    primaryColor: '#2563EB',
    secondaryColor: '#6D28D9',
    botola1Titles: 0,
    story:
      'Established on 17 July 1989 in Rabat’s Yacoub El Mansour district, USYM grew steadily through the national amateur ranks, capturing Botola Amateurs D3 titles in 2003–04 and 2023–24 to establish itself on Morocco’s professional pyramid.',
    milestones: [
      { year: '1989', detail: 'Founded on 17 July 1989 in Rabat.' },
      { year: '2003/04', detail: 'Wins Botola Amateurs D3 title.' },
      { year: '2023/24', detail: 'Claims a second Botola Amateurs D3 championship.' },
    ],
    trophies: [
      { competition: 'Botola Amateurs D3', count: '2', years: '2003/04, 2023/24' },
    ],
    sourceNote: 'Verified from published national division records.',
  },
  USMO: {
    code: 'USMO',
    shortName: 'USM Oujda',
    founded: '1958',
    colorsLabel: 'Black & White',
    swatches: ['#1F2937', '#FFFFFF'],
    primaryColor: '#1D4ED8',
    secondaryColor: '#334155',
    botola1Titles: 0,
    story:
      'Union Sportive Musulmane d’Oujda (USMO), founded in 1958, carries deep roots in eastern Moroccan football. Competing alongside historic neighbor MC Oujda, USMO has built its legacy across Morocco’s second and national amateur divisions.',
    milestones: [
      { year: '1958', detail: 'Established in Oujda.' },
      { year: '2027/28', detail: 'Features in the proposed 16-club Botola Pro 2 calendar.' },
    ],
    trophies: [
      { competition: 'National Division Experience', count: 'Active', years: 'Second & amateur tiers' },
    ],
    sourceNote: 'Verified from published club directory records.',
  },
  SM: {
    code: 'SM',
    shortName: 'Stade Marocain',
    founded: '1919',
    colorsLabel: 'Red & White',
    swatches: ['#991B1B', '#FFFFFF'],
    primaryColor: '#B91C1C',
    secondaryColor: '#DC2626',
    botola1Titles: 0,
    story:
      'One of Morocco’s earliest sporting pioneers, Stade Marocain was founded in Rabat in 1919. During the pre-independence regional era, the club lifted multiple Morocco League championships (including 1928, 1931, and 1944) and remains one of the capital’s historic names.',
    milestones: [
      { year: '1919', detail: 'Stade Marocain is founded in Rabat.' },
      { year: '1928, 1931, 1944', detail: 'Claims pre-independence Morocco League titles.' },
      { year: '2027/28', detail: 'Proposed Botola Pro 2 season.' },
    ],
    trophies: [
      { competition: 'Pre-Independence Regional Titles', count: '3', years: '1928, 1931, 1944 (separate era)' },
    ],
    sourceNote: 'Pre-independence regional honours kept separate from post-1956 Botola ranking.',
  },
  CJBG: {
    code: 'CJBG',
    shortName: 'Chabab Benguérir',
    founded: '1952',
    colorsLabel: 'Blue & Purple',
    swatches: ['#5B21B6', '#1D4ED8'],
    primaryColor: '#5B21B6',
    secondaryColor: '#4338CA',
    botola1Titles: 0,
    story:
      'Club Jeunesse Ben Guerir (CJBG), founded in 1952 in the Marrakech-Safi region, climbed steadily into Morocco’s professional second tier following its 2016/17 Botola Amateur 1 triumph, becoming a regular Botola Pro 2 contender.',
    milestones: [
      { year: '1952', detail: 'Founded in Benguérir.' },
      { year: '2016/17', detail: 'Wins Botola Amateur 1 to earn promotion.' },
      { year: '2027/28', detail: 'Included in the proposed Botola Pro 2 schedule.' },
    ],
    trophies: [
      { competition: 'Botola Amateur 1', count: '1', years: '2016/17' },
    ],
    sourceNote: 'Verified from published Moroccan football records.',
  },
  JSM: {
    code: 'JSM',
    shortName: 'JS Massira',
    founded: '1940',
    foundedNote: 'Re-formed & renamed in 1977',
    colorsLabel: 'Yellow, Red & Green',
    swatches: ['#D97706', '#DC2626', '#15803D'],
    primaryColor: '#D97706',
    secondaryColor: '#DC2626',
    botola1Titles: 0,
    story:
      'Jeunesse Sportive d’El Massira represents Laâyoune and Morocco’s southern provinces in national football. Originally established in 1940 and restructured under its modern identity in 1977, JSM spent decades competing prominently across Botola Pro 1 and Botola Pro 2.',
    milestones: [
      { year: '1940', detail: 'Original club roots established.' },
      { year: '1977', detail: 'Merged and renamed Jeunesse Sportive d’El Massira.' },
      { year: '2027/28', detail: 'Scheduled across 30 rounds in proposed Botola Pro 2.' },
    ],
    trophies: [
      { competition: 'National Top-Two Tiers', count: 'Decades', years: 'Botola Pro 1 & 2 veteran' },
    ],
    sourceNote: 'Verified from published club history records.',
  },
  JSS: {
    code: 'JSS',
    shortName: 'JS Soualem',
    founded: '1984',
    colorsLabel: 'Teal, Red & White',
    swatches: ['#0F766E', '#FFFFFF'],
    primaryColor: '#0F766E',
    secondaryColor: '#0D9488',
    botola1Titles: 0,
    story:
      'Founded in 1984, Jeunesse Sportive Soualem achieved one of Morocco’s inspiring modern rises by finishing as Botola Pro 2 runners-up in 2020–21 to earn historic first-ever promotion to Botola Pro 1.',
    milestones: [
      { year: '1984', detail: 'Founded in Had Soualem.' },
      { year: '2020/21', detail: 'Botola Pro 2 runner-up — historic promotion to Botola Pro 1.' },
      { year: '2027/28', detail: 'Proposed Botola Pro 2 calendar.' },
    ],
    trophies: [
      { competition: 'Botola Pro 2 Promotion', count: '2nd', years: '2020/21 Runner-up' },
    ],
    sourceNote: 'Verified from published Botola Pro 2 standings.',
  },
  USB: {
    code: 'USB',
    shortName: 'US Béjaâd',
    founded: '1946',
    foundedNote: 'Finalized as US Bejaad in 1982',
    colorsLabel: 'Green & White',
    swatches: ['#15803D', '#334155'],
    primaryColor: '#0F766E',
    secondaryColor: '#334155',
    botola1Titles: 0,
    story:
      'Originating in 1946 as Al Warda de Bejaâd before adopting its current US Bejaad identity in 1982, the club earned historic promotion through the 2024–25 playoffs to compete in Botola Pro 2 for the very first time.',
    milestones: [
      { year: '1946', detail: 'Founded as Al Warda de Bejaâd.' },
      { year: '1982', detail: 'Unified under the modern Union Sportive de Béjaâd name.' },
      { year: '2024/25', detail: 'Wins promotion playoff to reach Botola Pro 2 for the first time.' },
    ],
    trophies: [
      { competition: 'Botola Pro 2 Promotion Playoff', count: '2025', years: 'Historic debut promotion' },
    ],
    sourceNote: 'Verified from published promotion playoff records.',
  },
  CAK: {
    code: 'CAK',
    shortName: 'CA Khénifra',
    founded: '1943',
    foundedNote: 'Originally Union Sportive de Khénifra',
    colorsLabel: 'Crimson & White',
    swatches: ['#9F1239', '#FFFFFF'],
    primaryColor: '#BE123C',
    secondaryColor: '#9F1239',
    botola1Titles: 0,
    story:
      'Founded in 1943 in the Middle Atlas, Chabab Atlas Khénifra (CAK) carries a proud regional identity and passionate home following. The club crowned its modern rise by winning the 2015–16 Botola Pro 2 championship.',
    milestones: [
      { year: '1943', detail: 'Established as Union Sportive de Khénifra.' },
      { year: '2015/16', detail: 'Wins the Botola Pro 2 championship title.' },
      { year: '2027/28', detail: 'Proposed Botola Pro 2 campaign across 30 rounds.' },
    ],
    trophies: [
      { competition: 'Botola Pro 2', count: '1', years: '2015/16 Champion' },
    ],
    sourceNote: 'Verified from published Botola Pro 2 championship records.',
  },
};
