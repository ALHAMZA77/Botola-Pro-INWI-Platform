import quizHeroImg from '../assets/images/quiz_hero_stadium_1798410757331.jpg';
import stadiumNightImg from '../assets/images/morocco_stadium_night_1798410757770.jpg';
import classicBallImg from '../assets/images/classic_leather_ball_1798410757597.jpg';
import supportersImg from '../assets/images/morocco_supporters_atmosphere_1798410758082.jpg';
import trophyHallImg from '../assets/images/championship_trophy_hall_1798410757773.jpg';

export type QuizCategoryId =
  | 'general'
  | 'history'
  | 'clubs_legends'
  | 'wydad'
  | 'raja'
  | 'as_far'
  | 'rs_berkane'
  | 'stadiums'
  | 'players'
  | 'coaches_referees'
  | 'caf'
  | 'records';

export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export interface QuizCategory {
  id: QuizCategoryId;
  name: string;
  shortName: string;
  description: string;
  clubCode?: string;
  image: string;
  accent: string;
}

export interface QuizQuestion {
  id: string;
  category: QuizCategoryId;
  difficulty: QuizDifficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  recordScope: 'Historical Record' | 'Competition Format';
  clubCode?: string;
}

export interface QuizRankTier {
  minPct: number;
  title: string;
  subtitle: string;
  accent: string;
}

export const QUIZ_MEDIA = {
  heroStadium: quizHeroImg,
  stadiumNight: stadiumNightImg,
  classicBall: classicBallImg,
  supporters: supportersImg,
  trophyHall: trophyHallImg,
};

export const QUIZ_DIFFICULTY_META: Record<
  QuizDifficulty,
  { label: QuizDifficulty; seconds: number; points: number; desc: string }
> = {
  Easy: { label: 'Easy', seconds: 25, points: 100, desc: 'Foundational facts & clubs' },
  Medium: { label: 'Medium', seconds: 20, points: 150, desc: 'Champions, venues & icons' },
  Hard: { label: 'Hard', seconds: 16, points: 220, desc: 'Specific seasons & finals' },
  Expert: { label: 'Expert', seconds: 12, points: 300, desc: 'Archive dates & deep records' },
};

export const QUIZ_RANK_TIERS: QuizRankTier[] = [
  {
    minPct: 90,
    title: 'Atlas Legend',
    subtitle: 'Encyclopaedic mastery of Moroccan football heritage.',
    accent: 'from-[#f5dfa2] to-[#c99b3b]',
  },
  {
    minPct: 75,
    title: 'Botola Historian',
    subtitle: 'Commanding knowledge of clubs, champions, and continental nights.',
    accent: 'from-[#a78bfa] to-[#7c3aed]',
  },
  {
    minPct: 60,
    title: 'Matchday Regular',
    subtitle: 'Strong command of the league, derbies, and iconic names.',
    accent: 'from-[#8b5cf6] to-[#6d28d9]',
  },
  {
    minPct: 40,
    title: 'Reserve Prospect',
    subtitle: 'Solid foundation — explore the Legacy tab to level up.',
    accent: 'from-[#6d28d9] to-[#4c1d95]',
  },
  {
    minPct: 0,
    title: 'Academy Rookie',
    subtitle: 'Every great campaign begins with a first kick-off.',
    accent: 'from-[#4c1d95] to-[#2e1065]',
  },
];

export function getQuizRank(pct: number): QuizRankTier {
  return QUIZ_RANK_TIERS.find((tier) => pct >= tier.minPct) ?? QUIZ_RANK_TIERS[QUIZ_RANK_TIERS.length - 1];
}

export const QUIZ_CATEGORIES: QuizCategory[] = [
  {
    id: 'general',
    name: 'Botola Pro General Knowledge',
    shortName: 'General',
    description: 'League format, LNFP era, seasons, rules, and competition structure.',
    image: quizHeroImg,
    accent: 'from-[#7c3aed] to-[#4c1d95]',
  },
  {
    id: 'history',
    name: 'Moroccan Football History',
    shortName: 'History',
    description: 'From the 1915/16 Morocco League to the modern 2025/26 season.',
    image: classicBallImg,
    accent: 'from-[#c99b3b] to-[#5b21b6]',
  },
  {
    id: 'clubs_legends',
    name: 'Moroccan Clubs & Their Legends',
    shortName: 'Clubs & Legends',
    description: 'Historic club foundations, mergers, nicknames, and club icons.',
    image: supportersImg,
    accent: 'from-[#8b5cf6] to-[#4c1d95]',
  },
  {
    id: 'wydad',
    name: 'Wydad AC History',
    shortName: 'Wydad AC',
    description: '22 Botola titles, 1937 foundation, and continental triumphs.',
    clubCode: 'WAC',
    image: trophyHallImg,
    accent: 'from-[#991b1b] to-[#3b0764]',
  },
  {
    id: 'raja',
    name: 'Raja CA History',
    shortName: 'Raja CA',
    description: 'The 6-peat dynasty, 1949 roots, and Club World Cup run.',
    clubCode: 'RCA',
    image: supportersImg,
    accent: 'from-[#065f46] to-[#2e1065]',
  },
  {
    id: 'as_far',
    name: 'AS FAR History',
    shortName: 'AS FAR',
    description: '1958 founding, 4-peat era, Throne Cup dominance, and 1985 glory.',
    clubCode: 'AS FAR',
    image: quizHeroImg,
    accent: 'from-[#581c2e] to-[#2e1065]',
  },
  {
    id: 'rs_berkane',
    name: 'RS Berkane History',
    shortName: 'RS Berkane',
    description: '1970 merger, maiden 2024/25 league crown, and CAF Confederation Cups.',
    clubCode: 'RSB',
    image: stadiumNightImg,
    accent: 'from-[#c2410c] to-[#3b0764]',
  },
  {
    id: 'stadiums',
    name: 'Moroccan Stadiums',
    shortName: 'Stadiums',
    description: 'Iconic arenas from Casablanca and Rabat to Agadir and Tangier.',
    image: stadiumNightImg,
    accent: 'from-[#6d28d9] to-[#3b0764]',
  },
  {
    id: 'players',
    name: 'Moroccan Football Players',
    shortName: 'Players',
    description: 'African Footballers of the Year, World Cup stars, and pioneers.',
    image: classicBallImg,
    accent: 'from-[#7c3aed] to-[#581c87]',
  },
  {
    id: 'coaches_referees',
    name: 'Coaches & Referees',
    shortName: 'Coaches & Refs',
    description: 'Tacticians behind historic runs and pioneering Moroccan officials.',
    image: quizHeroImg,
    accent: 'from-[#5b21b6] to-[#1e1b4b]',
  },
  {
    id: 'caf',
    name: 'CAF Competitions',
    shortName: 'CAF Glory',
    description: 'Champions League, Confederation Cup, Super Cup, and AFCON 1976.',
    image: trophyHallImg,
    accent: 'from-[#d4aa52] to-[#4c1d95]',
  },
  {
    id: 'records',
    name: 'Moroccan Football Records',
    shortName: 'Records',
    description: 'Title streaks, all-time rankings, and landmark milestones.',
    image: trophyHallImg,
    accent: 'from-[#e8c87a] to-[#6d28d9]',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ---- 1. Botola Pro General Knowledge ----
  {
    id: 'gen-1',
    category: 'general',
    difficulty: 'Easy',
    question: 'How many clubs compete in a single season of Botola Pro Inwi?',
    options: ['14 clubs', '16 clubs', '18 clubs', '20 clubs'],
    correctIndex: 1,
    explanation:
      'Botola Pro Inwi features 16 clubs playing a balanced double round-robin of 30 rounds (240 total matches).',
    recordScope: 'Competition Format',
  },
  {
    id: 'gen-2',
    category: 'general',
    difficulty: 'Easy',
    question: 'How many total matches are played during a 30-round Botola Pro season?',
    options: ['180 matches', '210 matches', '240 matches', '272 matches'],
    correctIndex: 2,
    explanation: 'With 8 fixtures per round across 30 rounds, a full Botola Pro season consists of 240 matches.',
    recordScope: 'Competition Format',
  },
  {
    id: 'gen-3',
    category: 'general',
    difficulty: 'Medium',
    question: 'Which season marked the beginning of the professional Botola Pro era?',
    options: ['2007/08', '2009/10', '2011/12', '2015/16'],
    correctIndex: 2,
    explanation:
      'The 2011/12 season inaugurated the professional Botola format, won by Moghreb Tétouan.',
    recordScope: 'Historical Record',
  },
  {
    id: 'gen-4',
    category: 'general',
    difficulty: 'Medium',
    question: 'In which year was the Ligue Nationale de Football Professionnel (LNFP) created by the FRMF?',
    options: ['2011', '2013', '2015', '2018'],
    correctIndex: 2,
    explanation:
      'The FRMF established the LNFP in 2015 to oversee Morocco’s professional divisions, Botola Pro 1 and Botola Pro 2.',
    recordScope: 'Historical Record',
  },
  {
    id: 'gen-5',
    category: 'general',
    difficulty: 'Hard',
    question: 'Which club won the 2025/26 Botola Pro championship on 5 July 2026?',
    options: ['Wydad AC', 'MAS Fès', 'RS Berkane', 'Raja CA'],
    correctIndex: 1,
    explanation:
      'MAS Fès won the 2025/26 title with 59 points, clinching its fifth national championship after a 2–0 victory over Olympique Dcheira.',
    recordScope: 'Historical Record',
    clubCode: 'MAS',
  },
  {
    id: 'gen-6',
    category: 'general',
    difficulty: 'Hard',
    question: 'Which club became the inaugural champion of the professional Botola Pro era in 2011/12?',
    options: ['FUS Rabat', 'Moghreb Tétouan', 'Raja CA', 'MAS Fès'],
    correctIndex: 1,
    explanation:
      'Moghreb Tétouan (MAT) lifted the trophy in 2011/12, winning their first top-flight league title in the debut professional season.',
    recordScope: 'Historical Record',
    clubCode: 'MAT',
  },

  // ---- 2. Moroccan Football History ----
  {
    id: 'his-1',
    category: 'history',
    difficulty: 'Easy',
    question: 'Which season is recorded as the first post-independence national championship?',
    options: ['1954/55', '1955/56', '1956/57', '1957/58'],
    correctIndex: 2,
    explanation:
      'The first post-independence national championship took place in 1956/57, won by Wydad Casablanca.',
    recordScope: 'Historical Record',
  },
  {
    id: 'his-2',
    category: 'history',
    difficulty: 'Medium',
    question: 'Which team is listed as the champion of the earliest recorded Morocco League season (1915/16)?',
    options: ['CA Casablanca', 'US Marocaine', 'Wydad AC', 'Racing Casablanca'],
    correctIndex: 0,
    explanation:
      'CA Casablanca is recorded as the winner of the 1915/16 Morocco League during the pre-independence era.',
    recordScope: 'Historical Record',
  },
  {
    id: 'his-3',
    category: 'history',
    difficulty: 'Medium',
    question: 'What happened during the 1955/56 Moroccan league season?',
    options: [
      'Two separate champions were crowned',
      'No Morocco League competition was recorded',
      'The league expanded to 24 teams',
      'It was won by AS FAR',
    ],
    correctIndex: 1,
    explanation:
      '1955/56 was a transition year ahead of independence, and no Morocco League competition is recorded for that season.',
    recordScope: 'Historical Record',
  },
  {
    id: 'his-4',
    category: 'history',
    difficulty: 'Hard',
    question: 'Which club won the first Moroccan Throne Cup (Coupe du Trône) final in 1956/57?',
    options: ['MC Oujda', 'Wydad AC', 'AS FAR', 'KAC Kénitra'],
    correctIndex: 0,
    explanation:
      'Mouloudia Club Oujda (MC Oujda) won the inaugural 1956/57 Throne Cup, defeating Wydad Casablanca in the final.',
    recordScope: 'Historical Record',
  },
  {
    id: 'his-5',
    category: 'history',
    difficulty: 'Expert',
    question: 'Which club won the 1973/74 Moroccan national league championship?',
    options: ['Renaissance Settat', 'Raja Beni Mellal', 'MC Oujda', 'Chabab Mohammedia'],
    correctIndex: 1,
    explanation:
      'Raja Beni Mellal, founded in 1956 through a union of local clubs, captured its lone national championship in 1973/74.',
    recordScope: 'Historical Record',
  },
  {
    id: 'his-6',
    category: 'history',
    difficulty: 'Expert',
    question: 'Which club won the 1993/94 national league before its football section ended in 1995?',
    options: ['Olympique Casablanca', 'Racing Casablanca', 'Etoile Jeunesse Sportive', 'US Marocaine'],
    correctIndex: 0,
    explanation:
      'Olympique Casablanca (COC) won the 1993/94 title before its football section dissolved in 1995.',
    recordScope: 'Historical Record',
  },

  // ---- 3. Moroccan Clubs & Their Legends ----
  {
    id: 'cl-1',
    category: 'clubs_legends',
    difficulty: 'Easy',
    question: 'Which Moroccan club is famously nicknamed "The Green Eagles" (Les Aigles Verts)?',
    options: ['Difaâ El Jadida', 'Raja CA', 'MAS Fès', 'KAC Kénitra'],
    correctIndex: 1,
    explanation:
      'Raja Club Athletic wears green and white and is celebrated across Africa as Les Aigles Verts.',
    recordScope: 'Historical Record',
    clubCode: 'RCA',
  },
  {
    id: 'cl-2',
    category: 'clubs_legends',
    difficulty: 'Easy',
    question: 'In which city is Hassania Union Sportive d’Agadir (HUSA) based?',
    options: ['Marrakech', 'Tiznit', 'Agadir', 'Safi'],
    correctIndex: 2,
    explanation: 'HUSA was founded in 1946 in Agadir and won back-to-back league titles in 2001/02 and 2002/03.',
    recordScope: 'Historical Record',
    clubCode: 'HUSA',
  },
  {
    id: 'cl-3',
    category: 'clubs_legends',
    difficulty: 'Medium',
    question: 'Which three Botola Pro clubs were all founded in 1946?',
    options: [
      'Wydad, Raja, and AS FAR',
      'FUS Rabat, MAS Fès, and Hassania Agadir',
      'KACM, DHJ, and IRT',
      'RS Berkane, UTS, and RCAZ',
    ],
    correctIndex: 1,
    explanation:
      '1946 was a landmark founding year that saw the birth of FUS Rabat, MAS Fès, Hassania Agadir, MC Oujda, and Renaissance Settat.',
    recordScope: 'Historical Record',
  },
  {
    id: 'cl-4',
    category: 'clubs_legends',
    difficulty: 'Medium',
    question: 'Which club won its maiden Moroccan national league championship in 2017/18?',
    options: ['FUS Rabat', 'Ittihad Tanger', 'COD Meknès', 'Kawkab Marrakech'],
    correctIndex: 1,
    explanation:
      'Ittihad Tanger (IRT) lifted its first Moroccan league trophy in the 2017/18 season.',
    recordScope: 'Historical Record',
    clubCode: 'IRT',
  },
  {
    id: 'cl-5',
    category: 'clubs_legends',
    difficulty: 'Hard',
    question: 'Which club did Moroccan icon Ahmed Faras spend 17 seasons with (1965–1982)?',
    options: ['Chabab Mohammedia', 'Wydad AC', 'FUS Rabat', 'AS FAR'],
    correctIndex: 0,
    explanation:
      'Ahmed Faras spent his entire club career with Chabab Mohammedia, leading them to the 1979/80 national league title.',
    recordScope: 'Historical Record',
  },
  {
    id: 'cl-6',
    category: 'clubs_legends',
    difficulty: 'Expert',
    question: 'In which season did CODM Meknès win its national league championship?',
    options: ['1991/92', '1994/95', '1998/99', '2006/07'],
    correctIndex: 1,
    explanation:
      'CODM Meknès — formed through a 1962 merger — won its post-independence league championship in 1994/95.',
    recordScope: 'Historical Record',
    clubCode: 'CODM',
  },

  // ---- 4. Wydad AC History ----
  {
    id: 'wac-1',
    category: 'wydad',
    difficulty: 'Easy',
    question: 'How many Botola titles has Wydad AC won in the post-independence era (through 2025/26)?',
    options: ['13', '16', '20', '22'],
    correctIndex: 3,
    explanation:
      'Wydad AC holds the all-time Moroccan league record with 22 Botola championships through the 2025/26 season.',
    recordScope: 'Historical Record',
    clubCode: 'WAC',
  },
  {
    id: 'wac-2',
    category: 'wydad',
    difficulty: 'Easy',
    question: 'In which year was Wydad Athletic Club founded?',
    options: ['1930', '1937', '1946', '1949'],
    correctIndex: 1,
    explanation:
      'FIFA records Wydad’s foundation on 8 May 1937, while its football section began competing in 1939.',
    recordScope: 'Historical Record',
    clubCode: 'WAC',
  },
  {
    id: 'wac-3',
    category: 'wydad',
    difficulty: 'Medium',
    question: 'In which years did Wydad AC win the CAF Champions League (African Cup of Champions Clubs)?',
    options: ['1989, 1997, 1999', '1992, 2017, 2022', '1985, 2005, 2022', '1992, 2011, 2020'],
    correctIndex: 1,
    explanation:
      'Wydad AC lifted Africa’s premier club trophy in 1992, 2017, and 2022 (winning the 2022 final at Complexe Sportif Mohammed V).',
    recordScope: 'Historical Record',
    clubCode: 'WAC',
  },
  {
    id: 'wac-4',
    category: 'wydad',
    difficulty: 'Hard',
    question: 'How many appearances did goalkeeping legend Badou Zaki make for Wydad AC between 1978 and 1986?',
    options: ['210 appearances', '288 appearances', '344 appearances', '412 appearances'],
    correctIndex: 2,
    explanation:
      'Badou Zaki played 344 matches for Wydad AC across 1978–1986, winning two league titles before starring at the 1986 World Cup.',
    recordScope: 'Historical Record',
    clubCode: 'WAC',
  },
  {
    id: 'wac-5',
    category: 'wydad',
    difficulty: 'Hard',
    question: 'During which consecutive seasons did Wydad AC achieve its historic league 3-peat?',
    options: ['1965/66–1967/68', '1975/76–1977/78', '1989/90–1991/92', '2019/20–2021/22'],
    correctIndex: 1,
    explanation:
      'Wydad won three consecutive championships in 1975/76, 1976/77, and 1977/78.',
    recordScope: 'Historical Record',
    clubCode: 'WAC',
  },
  {
    id: 'wac-6',
    category: 'wydad',
    difficulty: 'Expert',
    question: 'Which coach guided Wydad AC to the 2021/22 Botola Pro and CAF Champions League double?',
    options: ['Badou Zaki', 'Walid Regragui', 'José Faria', 'Houcine Ammouta'],
    correctIndex: 1,
    explanation:
      'Walid Regragui led Wydad AC to both the 2021/22 domestic title and the 2022 CAF Champions League before taking charge of Morocco.',
    recordScope: 'Historical Record',
    clubCode: 'WAC',
  },

  // ---- 5. Raja CA History ----
  {
    id: 'rca-1',
    category: 'raja',
    difficulty: 'Easy',
    question: 'On what date was Raja Club Athletic founded in Casablanca?',
    options: ['8 May 1937', '10 April 1946', '20 March 1949', '1 September 1958'],
    correctIndex: 2,
    explanation:
      'Raja CA was founded on 20 March 1949 in Casablanca’s Derb Sultan district.',
    recordScope: 'Historical Record',
    clubCode: 'RCA',
  },
  {
    id: 'rca-2',
    category: 'raja',
    difficulty: 'Medium',
    question: 'How many consecutive Moroccan league titles did Raja CA win during their record streak (1995/96–2000/01)?',
    options: ['4 consecutive titles', '5 consecutive titles', '6 consecutive titles', '7 consecutive titles'],
    correctIndex: 2,
    explanation:
      'Raja CA captured six straight championships from 1995/96 through 2000/01 — the longest winning streak in Moroccan league history.',
    recordScope: 'Historical Record',
    clubCode: 'RCA',
  },
  {
    id: 'rca-3',
    category: 'raja',
    difficulty: 'Medium',
    question: 'Which global tournament final did Raja CA famously reach in 2013 in Marrakech?',
    options: [
      'Intercontinental Cup Final',
      'FIFA Club World Cup Final',
      'Arab Club Champions Final',
      'CAF-OFC Challenge Cup',
    ],
    correctIndex: 1,
    explanation:
      'Raja CA reached the 2013 FIFA Club World Cup final in Marrakech, becoming the first African club to contest the final (against Bayern Munich).',
    recordScope: 'Historical Record',
    clubCode: 'RCA',
  },
  {
    id: 'rca-4',
    category: 'raja',
    difficulty: 'Hard',
    question: 'In which season did Raja CA win its first post-independence national league title?',
    options: ['1973/74', '1987/88', '1991/92', '1995/96'],
    correctIndex: 1,
    explanation:
      'Raja CA lifted its first Moroccan league championship in 1987/88, beginning its rise to 13 total league titles through 2025/26.',
    recordScope: 'Historical Record',
    clubCode: 'RCA',
  },
  {
    id: 'rca-5',
    category: 'raja',
    difficulty: 'Hard',
    question: 'Which Raja CA icon earned the nickname "The Maestro" and received the 1992 UNESCO Fair Play Prize?',
    options: ['Abdelmajid Dolmy', 'Aziz Bouderbala', 'Mohamed Timoumi', 'Mustapha Hadji'],
    correctIndex: 0,
    explanation:
      'Abdelmajid Dolmy starred for Raja CA and Morocco (1976 AFCON & 1986 World Cup) and was awarded the UNESCO Fair Play Prize in 1992.',
    recordScope: 'Historical Record',
    clubCode: 'RCA',
  },
  {
    id: 'rca-6',
    category: 'raja',
    difficulty: 'Expert',
    question: 'How many Botola titles does Raja CA hold through the completed 2025/26 season?',
    options: ['11', '12', '13', '15'],
    correctIndex: 2,
    explanation:
      'Raja CA won its 13th Botola title in 2023/24, tying AS FAR for second-most post-independence league crowns behind Wydad AC (22).',
    recordScope: 'Historical Record',
    clubCode: 'RCA',
  },

  // ---- 6. AS FAR History ----
  {
    id: 'far-1',
    category: 'as_far',
    difficulty: 'Easy',
    question: 'In which city is AS FAR based?',
    options: ['Casablanca', 'Rabat', 'Meknès', 'Kénitra'],
    correctIndex: 1,
    explanation: 'Association Sportive des Forces Armées Royales (AS FAR) is based in Morocco’s capital, Rabat.',
    recordScope: 'Historical Record',
    clubCode: 'AS FAR',
  },
  {
    id: 'far-2',
    category: 'as_far',
    difficulty: 'Medium',
    question: 'When was AS FAR founded?',
    options: ['20 March 1949', '6 June 1956', '1 September 1958', '10 April 1962'],
    correctIndex: 2,
    explanation: 'AS FAR was founded on 1 September 1958 and quickly dominated Moroccan football in the 1960s.',
    recordScope: 'Historical Record',
    clubCode: 'AS FAR',
  },
  {
    id: 'far-3',
    category: 'as_far',
    difficulty: 'Medium',
    question: 'What historic African milestone did AS FAR achieve in 1985?',
    options: [
      'First Moroccan club to win the African Cup of Champions Clubs',
      'First club to win the CAF Super Cup',
      'First club to reach the FIFA Club World Cup',
      'First club to win five straight league titles',
    ],
    correctIndex: 0,
    explanation:
      'In 1985, AS FAR became the first Moroccan club ever to lift Africa’s top club championship (now the CAF Champions League).',
    recordScope: 'Historical Record',
    clubCode: 'AS FAR',
  },
  {
    id: 'far-4',
    category: 'as_far',
    difficulty: 'Hard',
    question: 'Which consecutive seasons saw AS FAR claim a historic 4-peat in the Moroccan league?',
    options: ['1957/58–1960/61', '1960/61–1963/64', '1966/67–1969/70', '1983/84–1986/87'],
    correctIndex: 1,
    explanation:
      'AS FAR won four consecutive national championships from 1960/61 through 1963/64.',
    recordScope: 'Historical Record',
    clubCode: 'AS FAR',
  },
  {
    id: 'far-5',
    category: 'as_far',
    difficulty: 'Expert',
    question: 'From which Rabat club did Mohamed Timoumi emerge before joining AS FAR?',
    options: ['FUS Rabat', 'Union Touarga Sport', 'Stade Marocain', 'Widad Témara'],
    correctIndex: 1,
    explanation:
      '1985 African Footballer of the Year Mohamed Timoumi began his senior rise at Union Touarga Sport before starring for AS FAR.',
    recordScope: 'Historical Record',
    clubCode: 'AS FAR',
  },
  {
    id: 'far-6',
    category: 'as_far',
    difficulty: 'Hard',
    question: 'In which season did AS FAR win its 13th Botola Pro championship?',
    options: ['2007/08', '2018/19', '2022/23', '2024/25'],
    correctIndex: 2,
    explanation: 'AS FAR won its 13th national league title in the 2022/23 Botola Pro season.',
    recordScope: 'Historical Record',
    clubCode: 'AS FAR',
  },

  // ---- 7. RS Berkane History ----
  {
    id: 'rsb-1',
    category: 'rs_berkane',
    difficulty: 'Easy',
    question: 'Which landmark domestic trophy did RS Berkane win for the very first time in 2024/25?',
    options: ['Moroccan Throne Cup', 'Botola Pro Championship', 'CAF Super Cup', 'North African Cup'],
    correctIndex: 1,
    explanation:
      'Renaissance Sportive de Berkane claimed its maiden Botola Pro league title in the 2024/25 season.',
    recordScope: 'Historical Record',
    clubCode: 'RSB',
  },
  {
    id: 'rsb-2',
    category: 'rs_berkane',
    difficulty: 'Medium',
    question: 'How was the present RS Berkane identity formed in 1970?',
    options: [
      'Direct renaming of AS Berkane',
      'Merger of Union Sportive de Berkane and Chabab Riadhi de Berkane',
      'Split from MC Oujda',
      'Founded as a university club',
    ],
    correctIndex: 1,
    explanation:
      'The modern RS Berkane was established through the 1970 merger of Union Sportive de Berkane and Chabab Riadhi de Berkane (predecessor AS Berkane dates to 1938).',
    recordScope: 'Historical Record',
    clubCode: 'RSB',
  },
  {
    id: 'rsb-3',
    category: 'rs_berkane',
    difficulty: 'Medium',
    question: 'Which stadium serves as RS Berkane’s home ground?',
    options: [
      "Stade d'Honneur d'Oujda",
      'Stade Municipal de Berkane',
      'Stade Ben M’Hamed El Abdi',
      'Stade Ahmed Choukri',
    ],
    correctIndex: 1,
    explanation: 'RS Berkane plays its home Botola Pro and CAF matches at the Stade Municipal de Berkane.',
    recordScope: 'Historical Record',
    clubCode: 'RSB',
  },
  {
    id: 'rsb-4',
    category: 'rs_berkane',
    difficulty: 'Hard',
    question: 'In which years did RS Berkane lift the CAF Confederation Cup?',
    options: ['2018, 2020, 2023', '2020, 2022, 2025', '2019, 2021, 2024', '2017, 2020, 2022'],
    correctIndex: 1,
    explanation:
      'RS Berkane became a modern CAF Confederation Cup powerhouse, winning the competition in 2020, 2022, and 2025.',
    recordScope: 'Historical Record',
    clubCode: 'RSB',
  },
  {
    id: 'rsb-5',
    category: 'rs_berkane',
    difficulty: 'Expert',
    question: 'To what year does RS Berkane’s historical predecessor AS Berkane trace its origins?',
    options: ['1922', '1938', '1946', '1956'],
    correctIndex: 1,
    explanation:
      'While RS Berkane’s current identity dates to the 1970 merger, RSSSF records its predecessor AS Berkane back to 1938.',
    recordScope: 'Historical Record',
    clubCode: 'RSB',
  },

  // ---- 8. Moroccan Stadiums ----
  {
    id: 'sta-1',
    category: 'stadiums',
    difficulty: 'Easy',
    question: 'Which iconic Casablanca stadium is shared by both Wydad AC and Raja CA?',
    options: [
      'Stade Prince Moulay Abdellah',
      'Complexe Sportif Mohammed V',
      'Stade Adrar',
      'Stade El Bachir',
    ],
    correctIndex: 1,
    explanation:
      'Complexe Sportif Mohammed V ("Donor") in Casablanca is the historic home shared by Wydad AC and Raja CA.',
    recordScope: 'Historical Record',
  },
  {
    id: 'sta-2',
    category: 'stadiums',
    difficulty: 'Easy',
    question: 'What is the alternative name of the Grand Stade de Tanger?',
    options: ['Stade Saniat Rmel', 'Stade Ibn Batouta', 'Stade Adrar', 'Stade Al Medina'],
    correctIndex: 1,
    explanation:
      'The Grand Stade de Tanger is named after the celebrated Moroccan explorer Ibn Batouta and hosts IR Tanger.',
    recordScope: 'Historical Record',
    clubCode: 'IRT',
  },
  {
    id: 'sta-3',
    category: 'stadiums',
    difficulty: 'Medium',
    question: 'Which stadium is the home ground of Hassania Agadir (HUSA)?',
    options: ['Stade Adrar', 'Stade El Harti', 'Stade Ben M’Hamed El Abdi', 'Stade Moulay Hassan'],
    correctIndex: 0,
    explanation: 'Stade Adrar (Grand Stade d’Agadir) hosts Hassania Union Sportive d’Agadir.',
    recordScope: 'Historical Record',
    clubCode: 'HUSA',
  },
  {
    id: 'sta-4',
    category: 'stadiums',
    difficulty: 'Medium',
    question: 'Stade Saniat Rmel is the historic home ground of which northern Moroccan club?',
    options: ['IR Tanger', 'MA Tétouan', 'COD Meknès', 'MAS Fès'],
    correctIndex: 1,
    explanation: 'Moghreb Tétouan (MAT) plays its home matches at the atmospheric Stade Saniat Rmel.',
    recordScope: 'Historical Record',
    clubCode: 'MAT',
  },
  {
    id: 'sta-5',
    category: 'stadiums',
    difficulty: 'Hard',
    question: 'Which stadium in El Jadida serves as the home ground of Difaâ Hassani El Jadidi (DHJ)?',
    options: [
      'Stade Ahmed Choukri',
      "Stade Ben M'Hamed El Abdi",
      'Stade El Bachir',
      'Stade Yacoub El Mansour',
    ],
    correctIndex: 1,
    explanation: 'Stade Ben M’Hamed El Abdi in El Jadida is the longstanding home of Difaâ Hassani El Jadidi.',
    recordScope: 'Historical Record',
    clubCode: 'DHJ',
  },
  {
    id: 'sta-6',
    category: 'stadiums',
    difficulty: 'Expert',
    question: 'In the 2027/28 proposed fixture model, which stadium hosts RCA Zemamra?',
    options: ['Stade Ahmed Choukri', 'Stade Al Medina', 'Stade El Bachir', 'Complexe Sportif de Fès'],
    correctIndex: 0,
    explanation:
      'Stade Ahmed Choukri in Zemamra is the listed home venue for Renaissance Zemamra (RCAZ).',
    recordScope: 'Competition Format',
    clubCode: 'RCAZ',
  },

  // ---- 9. Moroccan Football Players ----
  {
    id: 'ply-1',
    category: 'players',
    difficulty: 'Easy',
    question: 'Which Casablanca-born pioneer earned the nickname "The Black Pearl" across Morocco, France, and Spain?',
    options: ['Ahmed Faras', 'Larbi Benbarek', 'Badou Zaki', 'Noureddine Naybet'],
    correctIndex: 1,
    explanation:
      'Larbi Benbarek shone for US Marocaine, Olympique de Marseille, and Atlético Madrid, becoming one of football’s earliest global stars.',
    recordScope: 'Historical Record',
  },
  {
    id: 'ply-2',
    category: 'players',
    difficulty: 'Medium',
    question: 'Who won the African Footballer of the Year award in 1975 and captained Morocco to the 1976 AFCON title?',
    options: ['Mohamed Timoumi', 'Ahmed Faras', 'Aziz Bouderbala', 'Mustapha Hadji'],
    correctIndex: 1,
    explanation:
      'Ahmed Faras became the first Moroccan player to be crowned African Footballer of the Year in 1975 before lifting the 1976 AFCON trophy.',
    recordScope: 'Historical Record',
  },
  {
    id: 'ply-3',
    category: 'players',
    difficulty: 'Medium',
    question: 'Which Moroccan midfielder won the African Player of the Year award in 1985?',
    options: ['Abdelmajid Dolmy', 'Mohamed Timoumi', 'Aziz Bouderbala', 'Badou Zaki'],
    correctIndex: 1,
    explanation:
      'Mohamed Timoumi won the 1985 African Player of the Year after lifting the continental club title with AS FAR.',
    recordScope: 'Historical Record',
  },
  {
    id: 'ply-4',
    category: 'players',
    difficulty: 'Hard',
    question: 'Which Moroccan player famously scored against Norway at the 1998 World Cup and won African Player of the Year that same year?',
    options: ['Salaheddine Bassir', 'Mustapha Hadji', 'Youssef Chippo', 'Abdeljalil Hadda'],
    correctIndex: 1,
    explanation:
      'Mustapha Hadji was named African Player of the Year in 1998, highlighted by his memorable goal against Norway in France.',
    recordScope: 'Historical Record',
  },
  {
    id: 'ply-5',
    category: 'players',
    difficulty: 'Expert',
    question: 'In which year did Moroccan defender/captain Abdelmajid Dolmy receive the UNESCO Fair Play Prize?',
    options: ['1986', '1988', '1992', '1996'],
    correctIndex: 2,
    explanation:
      'SNRT archives record that Abdelmajid Dolmy received the prestigious UNESCO Fair Play Prize in 1992.',
    recordScope: 'Historical Record',
  },

  // ---- 10. Coaches & Referees ----
  {
    id: 'cr-1',
    category: 'coaches_referees',
    difficulty: 'Easy',
    question: 'Which Moroccan coach led Morocco to the 2022 FIFA World Cup semi-finals in Qatar?',
    options: ['Badou Zaki', 'Walid Regragui', 'Hervé Renard', 'Vahid Halilhodžić'],
    correctIndex: 1,
    explanation:
      'Shortly after winning the 2021/22 Botola and CAF Champions League double with Wydad AC, Walid Regragui guided Morocco to a historic World Cup semi-final.',
    recordScope: 'Historical Record',
  },
  {
    id: 'cr-2',
    category: 'coaches_referees',
    difficulty: 'Medium',
    question: 'Which legendary Moroccan referee became the first African official to referee a FIFA World Cup Final (1998)?',
    options: ['Redouane Jiyed', 'Said Belqola', 'Abderrahim El Arjoun', 'Bouchra Karboubi'],
    correctIndex: 1,
    explanation:
      'Said Belqola officiated the 1998 FIFA World Cup Final between France and Brazil in Saint-Denis — a landmark moment for African refereeing.',
    recordScope: 'Historical Record',
  },
  {
    id: 'cr-3',
    category: 'coaches_referees',
    difficulty: 'Hard',
    question: 'Which Brazilian-born coach guided AS FAR to the 1985 African Cup of Champions Clubs AND Morocco to the 1986 World Cup Round of 16?',
    options: ['José Faria', 'Oscar Fulloné', 'Henri Michel', 'Philippe Troussier'],
    correctIndex: 0,
    explanation:
      'José Faria (Mehdi Faria) led both AS FAR’s 1985 continental triumph and Morocco’s breakthrough 1986 World Cup campaign.',
    recordScope: 'Historical Record',
  },
  {
    id: 'cr-4',
    category: 'coaches_referees',
    difficulty: 'Hard',
    question: 'Who became the first female referee to officiate a match in Morocco’s top-flight Botola Pro?',
    options: ['Salima Mukansanga', 'Bouchra Karboubi', 'Fatima El Mouden', 'Khadija El Hafi'],
    correctIndex: 1,
    explanation:
      'Bouchra Karboubi broke barriers by officiating in Botola Pro and becoming a leading FIFA referee on the African continent.',
    recordScope: 'Historical Record',
  },
  {
    id: 'cr-5',
    category: 'coaches_referees',
    difficulty: 'Expert',
    question: 'Which former Wydad goalkeeper later coached Morocco to the 2004 Africa Cup of Nations final?',
    options: ['Aziz Bouderbala', 'Badou Zaki', 'Noureddine Naybet', 'Mohamed Timoumi'],
    correctIndex: 1,
    explanation:
      'Badou Zaki transitioned from goalkeeping legend to national coach, steering Morocco to the 2004 AFCON final in Tunisia.',
    recordScope: 'Historical Record',
  },

  // ---- 11. CAF Competitions ----
  {
    id: 'caf-1',
    category: 'caf',
    difficulty: 'Easy',
    question: 'In which year did the Moroccan national team win the Africa Cup of Nations (AFCON)?',
    options: ['1970', '1976', '1986', '2004'],
    correctIndex: 1,
    explanation:
      'Morocco won the 1976 Africa Cup of Nations in Ethiopia, captained by Ahmed Faras.',
    recordScope: 'Historical Record',
  },
  {
    id: 'caf-2',
    category: 'caf',
    difficulty: 'Medium',
    question: 'Which Fès club achieved a memorable continental double by winning the 2011 CAF Confederation Cup and 2012 CAF Super Cup?',
    options: ['Wydad de Fès', 'MAS Fès', 'FUS Rabat', 'RS Berkane'],
    correctIndex: 1,
    explanation:
      'MAS Fès won the 2011 Throne Cup, 2011 CAF Confederation Cup, and 2012 CAF Super Cup in one of Moroccan club football’s finest eras.',
    recordScope: 'Historical Record',
    clubCode: 'MAS',
  },
  {
    id: 'caf-3',
    category: 'caf',
    difficulty: 'Hard',
    question: 'Which Rabat club won the 2010 CAF Confederation Cup?',
    options: ['AS FAR', 'FUS Rabat', 'Union Touarga Sport', 'Stade Marocain'],
    correctIndex: 1,
    explanation:
      'FUS Rabat lifted the 2010 CAF Confederation Cup after defeating CS Sfaxien over two legs.',
    recordScope: 'Historical Record',
    clubCode: 'FUS',
  },
  {
    id: 'caf-4',
    category: 'caf',
    difficulty: 'Expert',
    question: 'Which Moroccan club lifted the 1996 CAF Cup?',
    options: ['Kawkab Marrakech', 'COD Meknès', 'Hassania Agadir', 'DHJ'],
    correctIndex: 0,
    explanation:
      'Kawkab Marrakech (KACM) captured the 1996 CAF Cup, adding continental silverware to its two Botola titles.',
    recordScope: 'Historical Record',
    clubCode: 'KACM',
  },
  {
    id: 'caf-5',
    category: 'caf',
    difficulty: 'Medium',
    question: 'Which three Moroccan clubs have won the CAF Champions League (formerly African Cup of Champions Clubs)?',
    options: [
      'AS FAR, Raja CA, and Wydad AC',
      'Wydad AC, RS Berkane, and MAS Fès',
      'Raja CA, FUS Rabat, and KACM',
      'AS FAR, MAS Fès, and MA Tétouan',
    ],
    correctIndex: 0,
    explanation:
      'AS FAR (1985), Raja CA (1989, 1997, 1999), and Wydad AC (1992, 2017, 2022) have lifted Africa’s premier club trophy.',
    recordScope: 'Historical Record',
  },

  // ---- 12. Moroccan Football Records ----
  {
    id: 'rec-1',
    category: 'records',
    difficulty: 'Easy',
    question: 'How many different clubs won the Moroccan post-independence league between 1956/57 and 2025/26?',
    options: ['12 clubs', '16 clubs', '20 clubs', '24 clubs'],
    correctIndex: 2,
    explanation:
      'Across 70 completed post-independence seasons (1956/57 through 2025/26), 20 distinct clubs have lifted the league title.',
    recordScope: 'Historical Record',
  },
  {
    id: 'rec-2',
    category: 'records',
    difficulty: 'Medium',
    question: 'How many completed post-independence league seasons span from 1956/57 through 2025/26?',
    options: ['65 seasons', '68 seasons', '70 seasons', '72 seasons'],
    correctIndex: 2,
    explanation: 'There are exactly 70 completed post-independence seasons archived between 1956/57 and 2025/26.',
    recordScope: 'Historical Record',
  },
  {
    id: 'rec-3',
    category: 'records',
    difficulty: 'Hard',
    question: 'Which pre-independence Casablanca powerhouse won 16 Morocco League titles?',
    options: ['Olympique Marocaine', 'US Marocaine', 'Racing Casablanca', 'CA Casablanca'],
    correctIndex: 1,
    explanation:
      'Union Sportive Marocaine (USM, founded 1913) won 16 pre-independence Morocco League titles — kept separate from the post-independence Botola record.',
    recordScope: 'Historical Record',
  },
  {
    id: 'rec-4',
    category: 'records',
    difficulty: 'Hard',
    question: 'Which club holds the record for the most Moroccan Throne Cup titles (12)?',
    options: ['Wydad AC', 'Raja CA', 'AS FAR', 'KAC Kénitra'],
    correctIndex: 2,
    explanation:
      'AS FAR leads all Moroccan clubs with 12 Moroccan Throne Cup (Coupe du Trône) triumphs.',
    recordScope: 'Historical Record',
    clubCode: 'AS FAR',
  },
  {
    id: 'rec-5',
    category: 'records',
    difficulty: 'Expert',
    question: 'Which club completed its fourth consecutive league title in 1963/64?',
    options: ['Wydad AC', 'AS FAR', 'KAC Kénitra', 'MAS Fès'],
    correctIndex: 1,
    explanation:
      'AS FAR’s four consecutive titles from 1960/61 to 1963/64 stood as the league’s longest winning streak until Raja CA’s six-in-a-row in the late 1990s.',
    recordScope: 'Historical Record',
    clubCode: 'AS FAR',
  },
];

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDailyQuizQuestions(dateKey = getTodayKey()): QuizQuestion[] {
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return seededShuffle(QUIZ_QUESTIONS, seed).slice(0, 10);
}

export function buildQuizSet(
  category: QuizCategoryId | 'all',
  difficulty: QuizDifficulty | 'Mixed',
  count: 10 | 20 | 30,
): QuizQuestion[] {
  const shuffle = <T,>(arr: T[]) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const exact = QUIZ_QUESTIONS.filter(
    (q) =>
      (category === 'all' || q.category === category) &&
      (difficulty === 'Mixed' || q.difficulty === difficulty),
  );
  const sameCategory = QUIZ_QUESTIONS.filter(
    (q) =>
      (category === 'all' || q.category === category) &&
      !exact.some((e) => e.id === q.id),
  );
  const sameDifficulty = QUIZ_QUESTIONS.filter(
    (q) =>
      (difficulty === 'Mixed' || q.difficulty === difficulty) &&
      !exact.some((e) => e.id === q.id) &&
      !sameCategory.some((c) => c.id === q.id),
  );
  const remainder = QUIZ_QUESTIONS.filter(
    (q) =>
      !exact.some((e) => e.id === q.id) &&
      !sameCategory.some((c) => c.id === q.id) &&
      !sameDifficulty.some((d) => d.id === q.id),
  );

  return [
    ...shuffle(exact),
    ...shuffle(sameCategory),
    ...shuffle(sameDifficulty),
    ...shuffle(remainder),
  ].slice(0, Math.min(count, QUIZ_QUESTIONS.length));
}
