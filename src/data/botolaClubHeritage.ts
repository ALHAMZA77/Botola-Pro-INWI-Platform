import quizHeroImg from '../assets/images/quiz_hero_stadium_1798410757331.jpg';
import stadiumNightImg from '../assets/images/morocco_stadium_night_1798410757770.jpg';
import classicBallImg from '../assets/images/classic_leather_ball_1798410757597.jpg';
import supportersImg from '../assets/images/morocco_supporters_atmosphere_1798410758082.jpg';
import trophyHallImg from '../assets/images/championship_trophy_hall_1798410757773.jpg';

export type TimelineCategory = 'clubs' | 'botola' | 'throne' | 'derby' | 'caf' | 'national';

export interface HeritageTimelineItem {
  id: string;
  date: string;
  title: string;
  category: TimelineCategory;
  categoryLabel: string;
  summary: string;
  highlight?: boolean;
  clubCode?: string;
}

export interface ClubTrophyItem {
  competition: string;
  count: string;
  years?: string;
}

export interface ClubHeritageProfile {
  code: string;
  fullName: string;
  shortName: string;
  nickname: string;
  founded: string;
  foundedNote?: string;
  city: string;
  stadium: string;
  colorsLabel: string;
  swatches: [string, string, ...string[]];
  bannerImage: string;
  history: string;
  milestones: Array<{ year: string; detail: string }>;
  trophies: ClubTrophyItem[];
  legends: string[];
  coaches: string[];
  memorableMatches: string[];
  sourceNote: string;
}

export const TIMELINE_CATEGORIES: Array<{ id: 'all' | TimelineCategory; label: string }> = [
  { id: 'all', label: 'All Milestones' },
  { id: 'clubs', label: 'Club Foundations' },
  { id: 'botola', label: 'Botola Titles' },
  { id: 'throne', label: 'Throne Cup' },
  { id: 'derby', label: 'Derbies' },
  { id: 'caf', label: 'CAF Glory' },
  { id: 'national', label: 'National Team' },
];

export const HERITAGE_TIMELINE: HeritageTimelineItem[] = [
  {
    id: 'tl-1913',
    date: '1913',
    title: 'Union Sportive Marocaine Founded',
    category: 'clubs',
    categoryLabel: 'Club Foundations',
    summary:
      'US Marocaine (USM) is established in Casablanca, becoming the dominant pre-independence club with 16 Morocco League titles.',
  },
  {
    id: 'tl-1915',
    date: '1915/16',
    title: 'First Recorded Morocco League',
    category: 'botola',
    categoryLabel: 'Botola Titles',
    summary:
      'The earliest recorded Morocco League season takes place under the regional structure, with CA Casablanca listed as champion.',
    highlight: true,
  },
  {
    id: 'tl-1937',
    date: '1937 – 1939',
    title: 'Birth of Wydad Athletic Club',
    category: 'clubs',
    categoryLabel: 'Club Foundations',
    summary:
      'Wydad AC is founded on 8 May 1937 in Casablanca (water polo first); its football section begins competing in 1939.',
    clubCode: 'WAC',
  },
  {
    id: 'tl-1946',
    date: '1946',
    title: 'Golden Founding Year',
    category: 'clubs',
    categoryLabel: 'Club Foundations',
    summary:
      'FUS Rabat (10 April), MAS Fès, Hassania Agadir, MC Oujda, and Renaissance Settat are all established in a defining year for Moroccan sport.',
  },
  {
    id: 'tl-1949',
    date: '20 Mar 1949',
    title: 'Raja Club Athletic Founded',
    category: 'clubs',
    categoryLabel: 'Club Foundations',
    summary:
      'Raja CA is established in Casablanca’s Derb Sultan district, setting the stage for Morocco’s most famous sporting rivalry.',
    clubCode: 'RCA',
  },
  {
    id: 'tl-1956',
    date: '1956/57',
    title: 'First Post-Independence Championship & Throne Cup',
    category: 'throne',
    categoryLabel: 'Throne Cup',
    summary:
      'Following independence, Wydad AC wins the first national league (1956/57), while MC Oujda lifts the inaugural Moroccan Throne Cup over Wydad.',
    highlight: true,
  },
  {
    id: 'tl-derby-1957',
    date: '1957',
    title: 'First Post-Independence Casablanca Derby',
    category: 'derby',
    categoryLabel: 'Derbies',
    summary:
      'Raja CA and Wydad AC face off in the inaugural post-independence league derby, beginning one of Africa’s most celebrated football rivalries.',
    highlight: true,
  },
  {
    id: 'tl-1958',
    date: '1 Sep 1958',
    title: 'AS FAR Established in Rabat',
    category: 'clubs',
    categoryLabel: 'Club Foundations',
    summary:
      'Association Sportive des Forces Armées Royales (AS FAR) is founded in Rabat and soon transforms the domestic balance of power.',
    clubCode: 'AS FAR',
  },
  {
    id: 'tl-1960s',
    date: '1960/61 – 1963/64',
    title: 'AS FAR’s Historic 4-Peat',
    category: 'botola',
    categoryLabel: 'Botola Titles',
    summary:
      'AS FAR wins four consecutive national league titles — establishing the Rabat powerhouse and igniting the classic Rabat derby against FUS Rabat.',
    clubCode: 'AS FAR',
    highlight: true,
  },
  {
    id: 'tl-1970',
    date: '1970',
    title: 'RS Berkane Merger Era Begins',
    category: 'clubs',
    categoryLabel: 'Club Foundations',
    summary:
      'Union Sportive de Berkane and Chabab Riadhi de Berkane merge to create the modern RS Berkane identity (predecessor AS Berkane dates to 1938).',
    clubCode: 'RSB',
  },
  {
    id: 'tl-1976',
    date: '1976',
    title: 'Morocco Wins the Africa Cup of Nations',
    category: 'national',
    categoryLabel: 'National Team',
    summary:
      'Captained by 1975 African Footballer of the Year Ahmed Faras, the Atlas Lions triumph in Ethiopia to claim Morocco’s continental AFCON crown.',
    highlight: true,
  },
  {
    id: 'tl-1985',
    date: '1985',
    title: 'AS FAR Conquers Africa',
    category: 'caf',
    categoryLabel: 'CAF Glory',
    summary:
      'Coached by José Faria and inspired by 1985 African Player of the Year Mohamed Timoumi, AS FAR becomes the first Moroccan club to win the African Cup of Champions Clubs.',
    clubCode: 'AS FAR',
    highlight: true,
  },
  {
    id: 'tl-1986',
    date: '1986',
    title: 'First African Team to Reach World Cup Round of 16',
    category: 'national',
    categoryLabel: 'National Team',
    summary:
      'In Mexico, Morocco tops its group ahead of England, Poland, and Portugal — starring Badou Zaki, Aziz Bouderbala, Abdelmajid Dolmy, and Mohamed Timoumi.',
    highlight: true,
  },
  {
    id: 'tl-1989',
    date: '1989 & 1992',
    title: 'Casablanca Rules Africa',
    category: 'caf',
    categoryLabel: 'CAF Glory',
    summary:
      'Raja CA wins the 1989 African Cup of Champions Clubs, followed by Wydad AC claiming the trophy in 1992 — cementing Casablanca’s continental stature.',
  },
  {
    id: 'tl-1996',
    date: '1995/96 – 2000/01',
    title: 'Raja CA’s Record Six-in-a-Row',
    category: 'botola',
    categoryLabel: 'Botola Titles',
    summary:
      'Raja CA captures six consecutive Moroccan championships alongside CAF Champions League crowns in 1997 and 1999.',
    clubCode: 'RCA',
    highlight: true,
  },
  {
    id: 'tl-derby-2000s',
    date: '2000s – Present',
    title: 'Complexe Mohammed V & Rabat Derbies',
    category: 'derby',
    categoryLabel: 'Derbies',
    summary:
      'The Casablanca Derby (WAC vs RCA) and Rabat Derby (AS FAR vs FUS Rabat) remain centerpieces of Moroccan football culture, uniting packed stands and historic club rivalries.',
  },
  {
    id: 'tl-2010',
    date: '2010 – 2012',
    title: 'FUS & MAS Confederation Cup Glory',
    category: 'caf',
    categoryLabel: 'CAF Glory',
    summary:
      'FUS Rabat lifts the 2010 CAF Confederation Cup, and MAS Fès completes an unforgettable 2011/12 sweep winning the Throne Cup, CAF Confederation Cup, and CAF Super Cup.',
  },
  {
    id: 'tl-2011',
    date: '2011/12',
    title: 'Professional Botola Pro Era Begins',
    category: 'botola',
    categoryLabel: 'Botola Titles',
    summary:
      'The championship transitions into the professional Botola Pro format; Moghreb Tétouan wins the inaugural professional-era crown.',
    clubCode: 'MAT',
  },
  {
    id: 'tl-2013',
    date: 'Dec 2013',
    title: 'Raja CA Reaches FIFA Club World Cup Final',
    category: 'caf',
    categoryLabel: 'CAF Glory',
    summary:
      'In Marrakech, Raja CA becomes the first African club to reach the FIFA Club World Cup final, facing Bayern Munich after stunning Atlético Mineiro.',
    clubCode: 'RCA',
    highlight: true,
  },
  {
    id: 'tl-2017',
    date: '2017 & 2022',
    title: 'Wydad’s Modern Continental Era',
    category: 'caf',
    categoryLabel: 'CAF Glory',
    summary:
      'Wydad AC wins two more CAF Champions League crowns (2017 and 2022), reaching 22 Botola titles in 2021/22 under Walid Regragui.',
    clubCode: 'WAC',
  },
  {
    id: 'tl-2022-wc',
    date: 'Dec 2022',
    title: 'Morocco Reaches World Cup Semi-Finals',
    category: 'national',
    categoryLabel: 'National Team',
    summary:
      'The Atlas Lions defeat Belgium, Spain, and Portugal in Qatar to become the first African and Arab nation in history to reach a FIFA World Cup semi-final.',
    highlight: true,
  },
  {
    id: 'tl-2024',
    date: '2024/25',
    title: 'RS Berkane Wins Maiden League & 3rd CAF Confed Cup',
    category: 'botola',
    categoryLabel: 'Botola Titles',
    summary:
      'Following Confederation Cup triumphs in 2020 and 2022, RS Berkane clinches its first-ever Botola Pro championship alongside a third CAF Confederation Cup in 2025.',
    clubCode: 'RSB',
    highlight: true,
  },
  {
    id: 'tl-2025',
    date: '5 Jul 2026',
    title: 'MAS Fès Claims Fifth National Title',
    category: 'botola',
    categoryLabel: 'Botola Titles',
    summary:
      'MAS Fès finishes top of the 2025/26 Botola Pro table with 59 points, sealing its fifth league crown with a 2–0 victory over Olympique Dcheira.',
    clubCode: 'MAS',
    highlight: true,
  },
];

export const CLUB_HERITAGE_PROFILES: ClubHeritageProfile[] = [
  {
    code: 'WAC',
    fullName: 'Wydad Athletic Club',
    shortName: 'Wydad AC',
    nickname: 'Wydad Al Oumma · Les Rouges et Blancs',
    founded: '1937',
    foundedNote: 'Club founded 8 May 1937; football section began in 1939 (FIFA & FRMF records).',
    city: 'Casablanca',
    stadium: 'Complexe Sportif Mohammed V',
    colorsLabel: 'Red & White',
    swatches: ['#DC2626', '#FFFFFF', '#991B1B'],
    bannerImage: trophyHallImg,
    history:
      'Founded on 8 May 1937 during the pre-independence era, Wydad AC holds the all-time record of 22 post-independence Botola titles. From lifting the first national championship in 1956/57 to modern CAF Champions League glory in 2017 and 2022, Wydad stands as Morocco’s most decorated league club.',
    milestones: [
      { year: '1937 / 1939', detail: 'Club founded (8 May 1937); football section enters competition in 1939.' },
      { year: '1956/57', detail: 'Wins the inaugural post-independence Moroccan league championship.' },
      { year: '1975/76–1977/78', detail: 'Completes a historic three-in-a-row league championship streak.' },
      { year: '1992', detail: 'Wins its first African Cup of Champions Clubs trophy.' },
      { year: '2017 & 2022', detail: 'Adds two CAF Champions League crowns, including the 2021/22 domestic-continental double.' },
    ],
    trophies: [
      { competition: 'Botola Pro / National League', count: '22', years: 'Record holder (1956/57 – 2021/22)' },
      { competition: 'Moroccan Throne Cup', count: '9', years: 'Separate cup competition' },
      { competition: 'CAF Champions League', count: '3', years: '1992, 2017, 2022' },
      { competition: 'CAF Super Cup', count: '1', years: '2018' },
    ],
    legends: ['Badou Zaki (344 apps, 1978–1986)', 'Aziz Bouderbala', 'Noureddine Naybet'],
    coaches: ['Walid Regragui (2021/22 double)', 'Houcine Ammouta (2017 CAF Champions League)'],
    memorableMatches: [
      'Wydad AC 2–0 Al Ahly — 2022 CAF Champions League Final (Casablanca)',
      'Casablanca Derby fixtures vs Raja CA at Complexe Sportif Mohammed V',
    ],
    sourceNote: 'Verified via FIFA club profile, FRMF chronology, and RSSSF archive.',
  },
  {
    code: 'RCA',
    fullName: 'Raja Club Athletic',
    shortName: 'Raja CA',
    nickname: 'Les Aigles Verts · Green Eagles',
    founded: '1949',
    foundedNote: 'Founded 20 March 1949 in Derb Sultan, Casablanca.',
    city: 'Casablanca',
    stadium: 'Complexe Sportif Mohammed V',
    colorsLabel: 'Emerald Green & White',
    swatches: ['#059669', '#FFFFFF', '#065F46'],
    bannerImage: supportersImg,
    history:
      'Born on 20 March 1949 in Casablanca’s Derb Sultan neighborhood, Raja CA forged an identity built on technical flair and passionate support. Raja set the benchmark for league dominance with six consecutive Botola titles (1995/96–2000/01) and captured global attention by reaching the 2013 FIFA Club World Cup final.',
    milestones: [
      { year: '20 Mar 1949', detail: 'Club founded in Derb Sultan, Casablanca.' },
      { year: '1987/88', detail: 'Wins first post-independence national league title.' },
      { year: '1989, 1997, 1999', detail: 'Conquers Africa three times in the Champions Cup / Champions League.' },
      { year: '1995/96–2000/01', detail: 'Establishes the all-time record of 6 consecutive Moroccan championships.' },
      { year: 'Dec 2013', detail: 'Becomes the first African club to reach the FIFA Club World Cup final.' },
    ],
    trophies: [
      { competition: 'Botola Pro / National League', count: '13', years: '1987/88 – 2023/24' },
      { competition: 'Moroccan Throne Cup', count: '9', years: 'Includes 2023/24 triumph' },
      { competition: 'CAF Champions League', count: '3', years: '1989, 1997, 1999' },
      { competition: 'CAF Confederation Cup', count: '2', years: '2018, 2021 (plus 2003 CAF Cup)' },
    ],
    legends: ['Abdelmajid Dolmy (The Maestro, 1992 UNESCO Fair Play Prize)', 'Salaheddine Bassir'],
    coaches: ['Oscar Fulloné', 'Faouzi Benzarti (2013 Club World Cup run)', 'Josef Zinnbauer (2023/24 unbeaten league)'],
    memorableMatches: [
      'Raja CA 3–1 Atlético Mineiro — 2013 FIFA Club World Cup Semi-Final (Marrakech)',
      'Casablanca Derby fixtures vs Wydad AC at Complexe Sportif Mohammed V',
    ],
    sourceNote: 'Verified via Raja CA 77-year documentary, SNRT archive, and RSSSF.',
  },
  {
    code: 'AS FAR',
    fullName: 'Association Sportive des Forces Armées Royales',
    shortName: 'AS FAR',
    nickname: 'Al Zaeem · The Military Club',
    founded: '1958',
    foundedNote: 'Founded 1 September 1958 in Rabat.',
    city: 'Rabat',
    stadium: 'Stade Prince Moulay Abdellah',
    colorsLabel: 'Black, Red & Green',
    swatches: ['#111827', '#DC2626', '#15803D'],
    bannerImage: quizHeroImg,
    history:
      'Founded on 1 September 1958, AS FAR swiftly became the defining dynasty of post-independence Moroccan football. The Rabat club achieved the league’s first four-peat (1960/61–1963/64), holds the all-time Throne Cup record (12), and in 1985 became the first Moroccan side to win the African Cup of Champions Clubs.',
    milestones: [
      { year: '1 Sep 1958', detail: 'Established in Rabat as the Royal Armed Forces club.' },
      { year: '1960/61–1963/64', detail: 'Captures four consecutive national league championships.' },
      { year: '1985', detail: 'First Moroccan club to lift the African Cup of Champions Clubs.' },
      { year: '2005', detail: 'Wins the CAF Confederation Cup.' },
      { year: '2022/23', detail: 'Secures 13th Botola Pro championship on the final matchday.' },
    ],
    trophies: [
      { competition: 'Botola Pro / National League', count: '13', years: '1960/61 – 2022/23' },
      { competition: 'Moroccan Throne Cup', count: '12', years: 'All-time record holder' },
      { competition: 'CAF Champions League', count: '1', years: '1985' },
      { competition: 'CAF Confederation Cup', count: '1', years: '2005' },
    ],
    legends: ['Mohamed Timoumi (1985 African Player of the Year)'],
    coaches: ['José Faria (Mehdi Faria, 1985 African title)', 'Mhamed Fakhir'],
    memorableMatches: [
      'AS FAR vs AS Bilima — 1985 African Cup of Champions Clubs Final',
      'Rabat Derby fixtures vs FUS Rabat',
    ],
    sourceNote: 'Verified via RSSSF champions/foundation records and FRMF archives.',
  },
  {
    code: 'MAS',
    fullName: 'Maghreb Association Sportive de Fès',
    shortName: 'MAS Fès',
    nickname: 'Al-Nimr Al-Fassi · The Tigers of Fès',
    founded: '1946',
    foundedNote: 'Founded in 1946 in Fès.',
    city: 'Fès',
    stadium: 'Complexe Sportif de Fès',
    colorsLabel: 'Yellow & Black',
    swatches: ['#EAB308', '#111827'],
    bannerImage: trophyHallImg,
    history:
      'One of the pillars of the historic 1946 founding wave, MAS Fès blends royal-city prestige with continental pedigree. Celebrated for its unforgettable 2011/12 sweep (Throne Cup, CAF Confederation Cup, CAF Super Cup), MAS claimed its fifth national league title in 2025/26.',
    milestones: [
      { year: '1946', detail: 'Maghreb Association Sportive founded in Fès.' },
      { year: '1964/65', detail: 'Wins its first post-independence national league title.' },
      { year: '2011', detail: 'Lifts both the Moroccan Throne Cup and CAF Confederation Cup.' },
      { year: '2012', detail: 'Defeats Espérance de Tunis to win the CAF Super Cup.' },
      { year: '5 Jul 2026', detail: 'Clinches 5th national title (2025/26) with 59 points.' },
    ],
    trophies: [
      { competition: 'Botola Pro / National League', count: '5', years: '1964/65, 1978/79, 1982/83, 1984/85, 2025/26' },
      { competition: 'Moroccan Throne Cup', count: '4', years: '1980, 1988, 2011, 2016' },
      { competition: 'CAF Confederation Cup', count: '1', years: '2011' },
      { competition: 'CAF Super Cup', count: '1', years: '2012' },
    ],
    legends: ['Records across golden generations — verified club archive pending individual cap tables'],
    coaches: ['Rachid Taoussi (2011 Confederation Cup & 2012 Super Cup)'],
    memorableMatches: [
      'MAS Fès 2–0 Olympique Dcheira — 2025/26 Botola Pro title-clincher (5 July 2026)',
      'MAS Fès vs Club Africain — 2011 CAF Confederation Cup Final',
    ],
    sourceNote: 'Verified via MAS Fès official history, Ministry release (6 July 2026), and RSSSF.',
  },
  {
    code: 'RSB',
    fullName: 'Renaissance Sportive de Berkane',
    shortName: 'RS Berkane',
    nickname: 'The Orange Boys',
    founded: '1970',
    foundedNote: 'Present identity formed by 1970 merger; predecessor AS Berkane dates to 1938.',
    city: 'Berkane',
    stadium: 'Stade Municipal de Berkane',
    colorsLabel: 'Orange & Black',
    swatches: ['#EA580C', '#111827'],
    bannerImage: stadiumNightImg,
    history:
      'Born from the 1970 merger of Union Sportive de Berkane and Chabab Riadhi de Berkane (tracing roots to AS Berkane in 1938), RS Berkane transformed Eastern Moroccan football into a continental force — capturing three CAF Confederation Cups and its maiden Botola Pro championship in 2024/25.',
    milestones: [
      { year: '1938', detail: 'Predecessor club AS Berkane is established.' },
      { year: '1970', detail: 'Merger forms the modern RS Berkane identity.' },
      { year: '2018', detail: 'Wins its first Moroccan Throne Cup.' },
      { year: '2020 & 2022', detail: 'Captures two CAF Confederation Cup titles and the 2022 CAF Super Cup.' },
      { year: '2024/25', detail: 'Lifts maiden Botola Pro title and a third CAF Confederation Cup (2025).' },
    ],
    trophies: [
      { competition: 'Botola Pro', count: '1', years: '2024/25' },
      { competition: 'Moroccan Throne Cup', count: '3', years: '2018, 2021, 2022' },
      { competition: 'CAF Confederation Cup', count: '3', years: '2020, 2022, 2025' },
      { competition: 'CAF Super Cup', count: '1', years: '2022' },
    ],
    legends: ['Modern era club icons — documented in club archive'],
    coaches: ['Tarik Sektioui (2020 CAF Confed Cup)', 'Florent Ibenge (2022)', 'Mouin Chaâbani (2024/25 league)'],
    memorableMatches: [
      'RS Berkane vs Orlando Pirates — 2022 CAF Confederation Cup Final (won on penalties)',
      '2024/25 Botola Pro championship-clinching campaign',
    ],
    sourceNote: 'Verified via RSSSF foundation/champions records.',
  },
  {
    code: 'FUS',
    fullName: 'Fath Union Sport de Rabat',
    shortName: 'FUS Rabat',
    nickname: 'Les Fussistes',
    founded: '1946',
    foundedNote: 'Founded 10 April 1946 in Rabat.',
    city: 'Rabat',
    stadium: 'Stade Moulay Hassan',
    colorsLabel: 'Red & White',
    swatches: ['#DC2626', '#FFFFFF'],
    bannerImage: stadiumNightImg,
    history:
      'Established on 10 April 1946, FUS Rabat is renowned across Morocco for youth development, stability, and attractive football. After winning the 2010 CAF Confederation Cup, FUS captured its first post-independence Botola Pro championship in 2015/16.',
    milestones: [
      { year: '10 Apr 1946', detail: 'Founded in Rabat.' },
      { year: '1967', detail: 'Wins its first Moroccan Throne Cup.' },
      { year: '2010', detail: 'Lifts the CAF Confederation Cup.' },
      { year: '2015/16', detail: 'Wins its maiden Botola Pro league title.' },
    ],
    trophies: [
      { competition: 'Botola Pro', count: '1', years: '2015/16' },
      { competition: 'Moroccan Throne Cup', count: '6', years: '1967, 1973, 1976, 1995, 2010, 2014' },
      { competition: 'CAF Confederation Cup', count: '1', years: '2010' },
    ],
    legends: ['Historic Rabat academy graduates — verified roster held in club records'],
    coaches: ['Houcine Ammouta (2010 CAF Confed Cup)', 'Walid Regragui (2015/16 Botola Pro)'],
    memorableMatches: [
      'CS Sfaxien vs FUS Rabat — 2010 CAF Confederation Cup Final (Sfax)',
      'Rabat Derby fixtures vs AS FAR',
    ],
    sourceNote: 'Verified via RSSSF archives.',
  },
  {
    code: 'HUSA',
    fullName: "Hassania Union Sportive d'Agadir",
    shortName: 'Hassania Agadir',
    nickname: 'Gazelle of Souss',
    founded: '1946',
    foundedNote: 'Founded in 1946 in Agadir.',
    city: 'Agadir',
    stadium: "Stade Adrar (Grand Stade d'Agadir)",
    colorsLabel: 'Red & White',
    swatches: ['#B91C1C', '#FFFFFF'],
    bannerImage: stadiumNightImg,
    history:
      'Representing the Souss-Massa region since 1946, Hassania Agadir made Moroccan league history by winning back-to-back national championships in 2001/02 and 2002/03, playing in front of passionate southern crowds now hosted at Stade Adrar.',
    milestones: [
      { year: '1946', detail: 'Established in Agadir.' },
      { year: '2001/02', detail: 'Wins first national league championship.' },
      { year: '2002/03', detail: 'Defends the title for consecutive league crowns.' },
      { year: '2013', detail: 'Moves into the modern Grand Stade d’Agadir (Stade Adrar).' },
    ],
    trophies: [
      { competition: 'Botola Pro / National League', count: '2', years: '2001/02, 2002/03' },
    ],
    legends: ['Historic Souss-era captains — see official club record for full cap statistics'],
    coaches: ['Mhamed Fakhir (2001/02 & 2002/03 league titles)'],
    memorableMatches: [
      '2001/02 & 2002/03 back-to-back championship seasons',
    ],
    sourceNote: 'Verified via RSSSF champions and foundation archives.',
  },
  {
    code: 'KACM',
    fullName: 'Kawkab Athlétique Club de Marrakech',
    shortName: 'KAC Marrakech',
    nickname: 'Les Bahja · Red City Club',
    founded: '1947',
    foundedNote: 'Founded in 1947 in Marrakech.',
    city: 'Marrakech',
    stadium: 'Grand Stade de Marrakech',
    colorsLabel: 'Red & White',
    swatches: ['#BE123C', '#FFFFFF'],
    bannerImage: classicBallImg,
    history:
      'Founded in 1947, Kawkab Marrakech brought the Ochre City its first national title immediately in 1957/58. A proud cup and continental competitor, KACM added a second league crown in 1991/92 and won the 1996 CAF Cup.',
    milestones: [
      { year: '1947', detail: 'Founded in Marrakech.' },
      { year: '1957/58', detail: 'Wins its first post-independence national championship.' },
      { year: '1991/92', detail: 'Lifts its second Moroccan league title.' },
      { year: '1996', detail: 'Wins the continental CAF Cup.' },
    ],
    trophies: [
      { competition: 'Botola Pro / National League', count: '2', years: '1957/58, 1991/92' },
      { competition: 'Moroccan Throne Cup', count: '6', years: '1963, 1964, 1965, 1987, 1991, 1993' },
      { competition: 'CAF Cup', count: '1', years: '1996' },
    ],
    legends: ['Verified historical rosters maintained in club archives'],
    coaches: ['Verified historical managers maintained in club archives'],
    memorableMatches: [
      'KACM vs Étoile Sportive du Sahel — 1996 CAF Cup Final',
    ],
    sourceNote: 'Verified via RSSSF champions/foundation records.',
  },
  {
    code: 'MAT',
    fullName: 'Moghreb Athlétic de Tétouan',
    shortName: 'MA Tétouan',
    nickname: 'La Paloma · Los Rojiblancos',
    founded: '1922',
    foundedNote: 'Roots as Atlético Tetuán (1922); current Moroccan identity reconstituted in 1956.',
    city: 'Tétouan',
    stadium: 'Stade Saniat Rmel',
    colorsLabel: 'Red, White & Blue',
    swatches: ['#DC2626', '#FFFFFF', '#1D4ED8'],
    bannerImage: supportersImg,
    history:
      'Tracing its origins to 1922 as Atlético Tetuán before adopting its Moroccan identity in 1956, Moghreb Tétouan etched its name permanently into modern history by winning the inaugural professional Botola Pro championship in 2011/12, followed by a second crown in 2013/14.',
    milestones: [
      { year: '1922 / 1956', detail: 'Founded as Atlético Tetuán; reconstituted in Morocco in 1956.' },
      { year: '2011/12', detail: 'Wins the first-ever professional Botola Pro season.' },
      { year: '2013/14', detail: 'Captures a second Botola Pro championship in three years.' },
    ],
    trophies: [
      { competition: 'Botola Pro', count: '2', years: '2011/12, 2013/14' },
    ],
    legends: ['2011–2014 golden-generation squad'],
    coaches: ['Aziz El Amri (2011/12 & 2013/14 Botola Pro titles)'],
    memorableMatches: [
      'FUS Rabat 0–1 MA Tétouan — 2011/12 title decider in Rabat',
    ],
    sourceNote: 'Verified via RSSSF archives.',
  },
  {
    code: 'IRT',
    fullName: 'Ittihad Riadhi de Tanger',
    shortName: 'IR Tanger',
    nickname: 'Al-Boughaz · Knights of Tangier',
    founded: '1957 / 1983',
    foundedNote: 'Official club history cites 1957; 1983 marks a later reorganisation/merger into IRT.',
    city: 'Tanger',
    stadium: 'Grand Stade de Tanger (Ibn Batouta)',
    colorsLabel: 'Royal Blue & White',
    swatches: ['#1E3A8A', '#FFFFFF'],
    bannerImage: stadiumNightImg,
    history:
      'Pride of the Strait of Gibraltar, Ittihad Tanger’s official history cites 1957 origins, reorganised under the IRT banner in 1983. Backed by massive crowds at Grand Stade de Tanger, IRT captured its maiden Botola Pro title in 2017/18.',
    milestones: [
      { year: '1957', detail: 'Origin year cited by the official club presentation.' },
      { year: '1983', detail: 'Reorganisation uniting local Tangier sides under the IRT identity.' },
      { year: '2017/18', detail: 'Clinches its first national league championship.' },
    ],
    trophies: [
      { competition: 'Botola Pro', count: '1', years: '2017/18' },
    ],
    legends: ['2017/18 title-winning generation'],
    coaches: ['Driss El Mrabet (2017/18 Botola Pro title)'],
    memorableMatches: [
      'IR Tanger 2–1 MA Tétouan — 2017/18 Northern Derby title celebration',
    ],
    sourceNote: 'Verified via official IRT club presentation and RSSSF.',
  },
  {
    code: 'CODM',
    fullName: 'Club Omnisports de Meknès',
    shortName: 'COD Meknès',
    nickname: 'CODM · The Imperial City Club',
    founded: '1962',
    foundedNote: 'Created in 1962 through a merger of local Meknès sporting entities.',
    city: 'Meknès',
    stadium: "Stade d'Honneur de Meknès",
    colorsLabel: 'Red & White',
    swatches: ['#B91C1C', '#FFFFFF'],
    bannerImage: classicBallImg,
    history:
      'Born in 1962 from the merger of local clubs in the imperial city of Meknès, CODM holds one of the most memorable underdog stories in Moroccan league history — winning the 1994/95 national championship alongside its historic 1966 Throne Cup triumph.',
    milestones: [
      { year: '1962', detail: 'Formed through a merger of local Meknès sporting entities.' },
      { year: '1966', detail: 'Wins the Moroccan Throne Cup.' },
      { year: '1994/95', detail: 'Lifts its first post-independence national league title.' },
    ],
    trophies: [
      { competition: 'Botola / National League', count: '1', years: '1994/95' },
      { competition: 'Moroccan Throne Cup', count: '1', years: '1966' },
    ],
    legends: ['Historic Meknès club figures retained in verified archive notes'],
    coaches: ['Historic coaching records pending full primary verification'],
    memorableMatches: [
      '1994/95 Botola championship-winning campaign',
    ],
    sourceNote: 'Verified via RSSSF champions and foundation records.',
  },
  {
    code: 'DHJ',
    fullName: "Difaâ Hassani d'El Jadida",
    shortName: 'Difaâ El Jadida',
    nickname: 'Les Doukkalis',
    founded: '1956',
    foundedNote: 'Founded 6 June 1956 in El Jadida.',
    city: 'El Jadida',
    stadium: "Stade Ben M'Hamed El Abdi",
    colorsLabel: 'Green & White',
    swatches: ['#15803D', '#FFFFFF'],
    bannerImage: classicBallImg,
    history:
      'Established on 6 June 1956, shortly after Morocco’s independence, Difaâ Hassani El Jadida is the flagship club of the Doukkala region. Known for steadfast top-flight heritage, DHJ captured a cherished Moroccan Throne Cup triumph in 2013.',
    milestones: [
      { year: '6 Jun 1956', detail: 'Club founded in El Jadida.' },
      { year: '2013', detail: 'Lifts the Moroccan Throne Cup.' },
    ],
    trophies: [
      { competition: 'Moroccan Throne Cup', count: '1', years: '2013' },
    ],
    legends: ['Club records maintained in DHJ historical archives'],
    coaches: ['Abdelhak Benchikha (2013 Throne Cup)'],
    memorableMatches: [
      'DHJ vs Raja CA — 2013 Moroccan Throne Cup Final (won on penalties)',
    ],
    sourceNote: 'Verified via DHJ historical profile and FRMF/RSSSF records.',
  },
  {
    code: 'RCAZ',
    fullName: 'Renaissance Club Athletic Zemamra',
    shortName: 'RCA Zemamra',
    nickname: 'The Falcons of Doukkala',
    founded: '1977',
    foundedNote: 'Official Moroccan trademark gazette (OMPIC) displays club badge with 1977.',
    city: 'Zemamra',
    stadium: 'Stade Ahmed Choukri',
    colorsLabel: 'Blue & White',
    swatches: ['#1D4ED8', '#FFFFFF'],
    bannerImage: stadiumNightImg,
    history:
      'Established in 1977, Renaissance Zemamra has emerged as a modern story of steady ambition from the Doukkala plain, competing in Morocco’s top flight and hosting matches at Stade Ahmed Choukri.',
    milestones: [
      { year: '1977', detail: 'Club badge foundation year documented in OMPIC trademark record.' },
      { year: 'Modern Era', detail: 'Promoted to compete regularly in Botola Pro 1.' },
    ],
    trophies: [
      { competition: 'Top-Flight Honours', count: '—', years: 'No Botola Pro 1 or Throne Cup title yet' },
    ],
    legends: ['Modern club identity still writing its top-flight history'],
    coaches: ['Recent Botola Pro era coaches — verify current season in Clubs tab'],
    memorableMatches: ['Top-flight fixtures hosted at Stade Ahmed Choukri'],
    sourceNote: 'Verified via OMPIC trademark record and LNFP directory.',
  },
  {
    code: 'UTS',
    fullName: 'Union Touarga Sportif',
    shortName: 'Union Touarga',
    nickname: 'UTS Rabat',
    founded: '1970/71',
    foundedNote: 'Official UTS material includes both 1970 and 1971 references; retained as range.',
    city: 'Rabat / Touarga',
    stadium: 'Stade Al Medina',
    colorsLabel: 'Yellow & Green',
    swatches: ['#CA8A04', '#15803D'],
    bannerImage: quizHeroImg,
    history:
      'Union Touarga Sport holds an enduring place in Moroccan football history as the club from which 1985 African Player of the Year Mohamed Timoumi emerged. Its youth-driven identity continues to represent Rabat/Touarga in Botola Pro 1.',
    milestones: [
      { year: '1970/71', detail: 'Club foundation period cited in official UTS history.' },
      { year: 'Late 1970s', detail: 'Develops Mohamed Timoumi prior to his move to AS FAR.' },
      { year: 'Modern Era', detail: 'Re-establishes presence in Botola Pro 1.' },
    ],
    trophies: [
      { competition: 'Top-Flight Honours', count: '—', years: 'Known for player development & Botola Pro 1 status' },
    ],
    legends: ['Mohamed Timoumi (emerged at UTS before AS FAR & 1985 African Player of the Year)'],
    coaches: ['See current-season squad sheet for present staff'],
    memorableMatches: ['Rabat fixtures against AS FAR and FUS Rabat'],
    sourceNote: 'Verified via official UTS history and Al Jazeera profile of Mohamed Timoumi.',
  },
  {
    code: 'USAT',
    fullName: 'Union Sportive Amal Tiznit',
    shortName: 'US Amal Tiznit',
    nickname: 'Amal Tiznit',
    founded: '1948',
    foundedNote: 'Official club channel describes the club as established in 1948.',
    city: 'Tiznit',
    stadium: 'Stade El Bachir (Mohammedia — proposed interim)',
    colorsLabel: 'Teal & White',
    swatches: ['#0F766E', '#FFFFFF'],
    bannerImage: classicBallImg,
    history:
      'Founded in 1948 in southern Morocco, US Amal Tiznit carries decades of regional football heritage into the 2027/28 Botola Pro programme. Venue homologation notes indicate interim hosting at Stade El Bachir in Mohammedia while verifying 2027/28 approval.',
    milestones: [
      { year: '1948', detail: 'Club established in Tiznit.' },
      { year: '2026/27–2027/28', detail: 'Listed among the 16 clubs of the Botola Pro directory.' },
    ],
    trophies: [
      { competition: 'Top-Flight Honours', count: '—', years: 'No Botola Pro 1 or Throne Cup title recorded' },
    ],
    legends: ['Historical player statistics not yet digitized in primary archives'],
    coaches: ['See Clubs tab for current-season coaching staff'],
    memorableMatches: ['Matches representing the Souss region in the national pyramid'],
    sourceNote: 'Verified via US Amal Tiznit official club channel and LNFP directory.',
  },
  {
    code: 'WST',
    fullName: 'Widad Sportive Témara',
    shortName: 'Widad Témara',
    nickname: 'WST',
    founded: '1993',
    foundedNote: 'Year reported in secondary club-history references; confirm day/month with club.',
    city: 'Témara / Rabat',
    stadium: 'Stade Yacoub El Mansour',
    colorsLabel: 'Slate Blue & White',
    swatches: ['#334155', '#FFFFFF'],
    bannerImage: supportersImg,
    history:
      'Among the youngest clubs in the 16-team Botola Pro programme, Widad Témara represents the Rabat–Témara corridor. Secondary historical references place its foundation in 1993.',
    milestones: [
      { year: '1993', detail: 'Reported foundation year in secondary club-history references.' },
      { year: '2026/27–2027/28', detail: 'Competes in the 16-club Botola Pro structure.' },
    ],
    trophies: [
      { competition: 'Top-Flight Honours', count: '—', years: 'No Botola Pro 1 or Throne Cup title recorded' },
    ],
    legends: ['Young club history — no archived pre-2000 top-flight legends'],
    coaches: ['See Clubs tab for current-season coaching staff'],
    memorableMatches: ['Capital-region encounters in the national league structure'],
    sourceNote: 'Secondary reference (1993) and LNFP 16-club directory.',
  },
];
