import { NHLPlayer, NHLTeam, PackDefinition, PackId, RarityTier, CollectedCard } from '../types/hockey';

export const ASSET_PATHS = {
  breakerMat: '/src/assets/images/breaker_mat_surface_1795793864068.jpg',
  packSeries: '/src/assets/images/pack_foil_series_1795793864037.jpg',
  packHobby: '/src/assets/images/pack_foil_hobby_1795793864859.jpg',
  packCup: '/src/assets/images/pack_foil_cup_1795793864866.jpg',
  artSkater: '/src/assets/images/hockey_action_skater_1795793865370.jpg',
  artGoalie: '/src/assets/images/hockey_action_goalie_1795793866637.jpg',
} as const;

export const RARITY_ORDER: RarityTier[] = [
  'Base',
  'Canvas Insert',
  'Young Ice RC',
  'Ice Refractor',
  'Jersey Relic',
  'Patch Auto',
  'Black Shield 1/1',
];

export const RARITY_META: Record<
  RarityTier,
  {
    multiplier: number;
    serialMax?: number;
    accentHex: string;
    shortLabel: string;
    isHit: boolean;
  }
> = {
  Base: { multiplier: 1, accentHex: '#94A3B8', shortLabel: 'Base', isHit: false },
  'Canvas Insert': { multiplier: 2.6, accentHex: '#E2E8F0', shortLabel: 'Canvas', isHit: false },
  'Young Ice RC': { multiplier: 5.5, accentHex: '#38BDF8', shortLabel: 'Young Ice', isHit: true },
  'Ice Refractor': { multiplier: 9.0, serialMax: 99, accentHex: '#A78BFA', shortLabel: 'Refractor /99', isHit: true },
  'Jersey Relic': { multiplier: 16.0, serialMax: 25, accentHex: '#F97316', shortLabel: 'Relic /25', isHit: true },
  'Patch Auto': { multiplier: 32.0, serialMax: 15, accentHex: '#EF4444', shortLabel: 'Patch Auto /15', isHit: true },
  'Black Shield 1/1': { multiplier: 85.0, serialMax: 1, accentHex: '#F59E0B', shortLabel: 'Shield 1/1', isHit: true },
};

export const NHL_TEAMS: Record<string, NHLTeam> = {
  EDM: { code: 'EDM', city: 'Edmonton', name: 'Oilers', primaryColor: '#041E42', secondaryColor: '#FF4C00', conference: 'Western', division: 'Pacific' },
  TOR: { code: 'TOR', city: 'Toronto', name: 'Maple Leafs', primaryColor: '#00205B', secondaryColor: '#FFFFFF', conference: 'Eastern', division: 'Atlantic' },
  COL: { code: 'COL', city: 'Colorado', name: 'Avalanche', primaryColor: '#6F263D', secondaryColor: '#236192', conference: 'Western', division: 'Central' },
  FLA: { code: 'FLA', city: 'Florida', name: 'Panthers', primaryColor: '#041E42', secondaryColor: '#C8102E', conference: 'Eastern', division: 'Atlantic' },
  NYR: { code: 'NYR', city: 'New York', name: 'Rangers', primaryColor: '#0038A8', secondaryColor: '#CE1126', conference: 'Eastern', division: 'Metropolitan' },
  CHI: { code: 'CHI', city: 'Chicago', name: 'Blackhawks', primaryColor: '#CF0A2C', secondaryColor: '#111111', conference: 'Western', division: 'Central' },
  SJS: { code: 'SJS', city: 'San Jose', name: 'Sharks', primaryColor: '#006D75', secondaryColor: '#EA7200', conference: 'Western', division: 'Pacific' },
  PIT: { code: 'PIT', city: 'Pittsburgh', name: 'Penguins', primaryColor: '#101820', secondaryColor: '#FCB514', conference: 'Eastern', division: 'Metropolitan' },
  WSH: { code: 'WSH', city: 'Washington', name: 'Capitals', primaryColor: '#041E42', secondaryColor: '#C8102E', conference: 'Eastern', division: 'Metropolitan' },
  TBL: { code: 'TBL', city: 'Tampa Bay', name: 'Lightning', primaryColor: '#002868', secondaryColor: '#FFFFFF', conference: 'Eastern', division: 'Atlantic' },
  MIN: { code: 'MIN', city: 'Minnesota', name: 'Wild', primaryColor: '#154734', secondaryColor: '#A6192E', conference: 'Western', division: 'Central' },
  WPG: { code: 'WPG', city: 'Winnipeg', name: 'Jets', primaryColor: '#041E42', secondaryColor: '#AC162C', conference: 'Western', division: 'Central' },
  VAN: { code: 'VAN', city: 'Vancouver', name: 'Canucks', primaryColor: '#00205B', secondaryColor: '#00843D', conference: 'Western', division: 'Pacific' },
  NJD: { code: 'NJD', city: 'New Jersey', name: 'Devils', primaryColor: '#CE1126', secondaryColor: '#111111', conference: 'Eastern', division: 'Metropolitan' },
  BOS: { code: 'BOS', city: 'Boston', name: 'Bruins', primaryColor: '#111111', secondaryColor: '#FFB81C', conference: 'Eastern', division: 'Atlantic' },
  VGK: { code: 'VGK', city: 'Vegas', name: 'Golden Knights', primaryColor: '#333F42', secondaryColor: '#B4975A', conference: 'Western', division: 'Pacific' },
  DAL: { code: 'DAL', city: 'Dallas', name: 'Stars', primaryColor: '#006847', secondaryColor: '#8F8F8C', conference: 'Western', division: 'Central' },
  MTL: { code: 'MTL', city: 'Montreal', name: 'Canadiens', primaryColor: '#AF1E2D', secondaryColor: '#192168', conference: 'Eastern', division: 'Atlantic' },
  PHI: { code: 'PHI', city: 'Philadelphia', name: 'Flyers', primaryColor: '#F74902', secondaryColor: '#111111', conference: 'Eastern', division: 'Metropolitan' },
  UTA: { code: 'UTA', city: 'Utah', name: 'Hockey Club', primaryColor: '#010101', secondaryColor: '#69B3E7', conference: 'Western', division: 'Central' },
  ANA: { code: 'ANA', city: 'Anaheim', name: 'Ducks', primaryColor: '#F47A38', secondaryColor: '#B9975B', conference: 'Western', division: 'Pacific' },
  CBJ: { code: 'CBJ', city: 'Columbus', name: 'Blue Jackets', primaryColor: '#002654', secondaryColor: '#CE1126', conference: 'Eastern', division: 'Metropolitan' },
  BUF: { code: 'BUF', city: 'Buffalo', name: 'Sabres', primaryColor: '#003087', secondaryColor: '#FFB81C', conference: 'Eastern', division: 'Atlantic' },
  OTT: { code: 'OTT', city: 'Ottawa', name: 'Senators', primaryColor: '#C52032', secondaryColor: '#C2912C', conference: 'Eastern', division: 'Atlantic' },
  DET: { code: 'DET', city: 'Detroit', name: 'Red Wings', primaryColor: '#CE1126', secondaryColor: '#FFFFFF', conference: 'Eastern', division: 'Atlantic' },
  NSH: { code: 'NSH', city: 'Nashville', name: 'Predators', primaryColor: '#FFB81C', secondaryColor: '#041E42', conference: 'Western', division: 'Central' },
  CAR: { code: 'CAR', city: 'Carolina', name: 'Hurricanes', primaryColor: '#CC0000', secondaryColor: '#111111', conference: 'Eastern', division: 'Metropolitan' },
  NYI: { code: 'NYI', city: 'New York', name: 'Islanders', primaryColor: '#00539B', secondaryColor: '#F47D30', conference: 'Eastern', division: 'Metropolitan' },
  LAK: { code: 'LAK', city: 'Los Angeles', name: 'Kings', primaryColor: '#111111', secondaryColor: '#A2AAAD', conference: 'Western', division: 'Pacific' },
  CGY: { code: 'CGY', city: 'Calgary', name: 'Flames', primaryColor: '#D2001C', secondaryColor: '#FAAF19', conference: 'Western', division: 'Pacific' },
  STL: { code: 'STL', city: 'St. Louis', name: 'Blues', primaryColor: '#002F87', secondaryColor: '#FCB514', conference: 'Western', division: 'Central' },
  SEA: { code: 'SEA', city: 'Seattle', name: 'Kraken', primaryColor: '#001628', secondaryColor: '#99D9D9', conference: 'Western', division: 'Pacific' },
};

export const NHL_PLAYERS: NHLPlayer[] = [
  // Superstars & Icons (2024-25 Series)
  { id: 'mcdavid', name: 'Connor McDavid', number: 97, position: 'C', teamCode: 'EDM', cardNumber: 1, seasonYear: '2024-25', baseValue: 55, stats: { label1: 'GP', val1: '76', label2: 'G', val2: '32', label3: 'PTS', val3: '132', scoutingNote: 'Generational edgework and breakaway acceleration; 5x Art Ross winner.' } },
  { id: 'matthews', name: 'Auston Matthews', number: 34, position: 'C', teamCode: 'TOR', cardNumber: 2, seasonYear: '2024-25', baseValue: 48, stats: { label1: 'GP', val1: '81', label2: 'G', val2: '69', label3: 'PTS', val3: '107', scoutingNote: 'Lethal drag-and-release wrist shot; 69-goal Rocket Richard campaign.' } },
  { id: 'mackinnon', name: 'Nathan MacKinnon', number: 29, position: 'C', teamCode: 'COL', cardNumber: 3, seasonYear: '2024-25', baseValue: 50, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '51', label3: 'PTS', val3: '140', scoutingNote: 'Explosive neutral-zone speed and relentless downhill drive; Hart Trophy MVP.' } },
  { id: 'makar', name: 'Cale Makar', number: 8, position: 'D', teamCode: 'COL', cardNumber: 4, seasonYear: '2024-25', baseValue: 44, stats: { label1: 'GP', val1: '77', label2: 'G', val2: '21', label3: 'PTS', val3: '90', scoutingNote: 'Norris and Conn Smythe defenseman quarterbacking from the blue line.' } },
  { id: 'kucherov', name: 'Nikita Kucherov', number: 86, position: 'RW', teamCode: 'TBL', cardNumber: 5, seasonYear: '2024-25', baseValue: 45, stats: { label1: 'GP', val1: '81', label2: 'A', val2: '100', label3: 'PTS', val3: '144', scoutingNote: '100-assist playmaking wizard with deceptive no-look seam passes.' } },
  { id: 'draisaitl', name: 'Leon Draisaitl', number: 29, position: 'C', teamCode: 'EDM', cardNumber: 6, seasonYear: '2024-25', baseValue: 42, stats: { label1: 'GP', val1: '81', label2: 'G', val2: '41', label3: 'PTS', val3: '106', scoutingNote: 'Deadly sharp-angle one-timer from the right circle; elite puck protection.' } },
  { id: 'crosby', name: 'Sidney Crosby', number: 87, position: 'C', teamCode: 'PIT', cardNumber: 7, seasonYear: '2024-25', baseValue: 50, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '42', label3: 'PTS', val3: '94', scoutingNote: 'Three-time Cup captain with unmatched backhand precision and corner work.' } },
  { id: 'ovechkin', name: 'Alex Ovechkin', number: 8, position: 'LW', teamCode: 'WSH', cardNumber: 8, seasonYear: '2024-25', baseValue: 50, stats: { label1: 'GP', val1: '79', label2: 'G', val2: '31', label3: 'PTS', val3: '65', scoutingNote: 'All-time power-play sniper chasing hockey history from the left office.' } },
  { id: 'kaprizov', name: 'Kirill Kaprizov', number: 97, position: 'LW', teamCode: 'MIN', cardNumber: 9, seasonYear: '2024-25', baseValue: 38, stats: { label1: 'GP', val1: '75', label2: 'G', val2: '46', label3: 'PTS', val3: '96', scoutingNote: 'Dynamic edgework and creative tight-space scoring touch.' } },
  { id: 'pastrnak', name: 'David Pastrnak', number: 88, position: 'RW', teamCode: 'BOS', cardNumber: 10, seasonYear: '2024-25', baseValue: 38, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '47', label3: 'PTS', val3: '110', scoutingNote: 'Electric goal-scorer capable of beating goalies clean off the rush.' } },
  { id: 'panarin', name: 'Artemi Panarin', number: 10, position: 'LW', teamCode: 'NYR', cardNumber: 11, seasonYear: '2024-25', baseValue: 35, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '49', label3: 'PTS', val3: '120', scoutingNote: 'Broadway playmaker with 120-point vision and high-corner snipes.' } },
  { id: 'q_hughes', name: 'Quinn Hughes', number: 43, position: 'D', teamCode: 'VAN', cardNumber: 12, seasonYear: '2024-25', baseValue: 38, stats: { label1: 'GP', val1: '82', label2: 'A', val2: '75', label3: 'PTS', val3: '92', scoutingNote: 'Norris Trophy captain gliding effortlessly through forecheck pressure.' } },
  { id: 'j_hughes', name: 'Jack Hughes', number: 86, position: 'C', teamCode: 'NJD', cardNumber: 13, seasonYear: '2024-25', baseValue: 36, stats: { label1: 'GP', val1: '62', label2: 'G', val2: '27', label3: 'PTS', val3: '74', scoutingNote: 'Silky hands and high-tempo zone entries down the middle.' } },
  { id: 'm_tkachuk', name: 'Matthew Tkachuk', number: 19, position: 'LW', teamCode: 'FLA', cardNumber: 14, seasonYear: '2024-25', baseValue: 36, stats: { label1: 'GP', val1: '80', label2: 'G', val2: '26', label3: 'PTS', val3: '88', scoutingNote: 'Playoff catalyst thriving in net-front battles and clutch overtime moments.' } },
  { id: 'barkov', name: 'Aleksander Barkov', number: 16, position: 'C', teamCode: 'FLA', cardNumber: 15, seasonYear: '2024-25', baseValue: 34, stats: { label1: 'GP', val1: '73', label2: 'G', val2: '23', label3: 'PTS', val3: '80', scoutingNote: 'Selke-winning two-way Stanley Cup captain who shuts down top lines.' } },
  { id: 'eichel', name: 'Jack Eichel', number: 9, position: 'C', teamCode: 'VGK', cardNumber: 16, seasonYear: '2024-25', baseValue: 32, stats: { label1: 'GP', val1: '63', label2: 'G', val2: '31', label3: 'PTS', val3: '68', scoutingNote: 'Long-stride center carrying transition play across all 200 feet.' } },
  { id: 'rantanen', name: 'Mikko Rantanen', number: 96, position: 'RW', teamCode: 'COL', cardNumber: 17, seasonYear: '2024-25', baseValue: 34, stats: { label1: 'GP', val1: '80', label2: 'G', val2: '42', label3: 'PTS', val3: '104', scoutingNote: 'Heavy power forward with back-to-back 100-point seasons.' } },
  { id: 'marner', name: 'Mitch Marner', number: 16, position: 'RW', teamCode: 'TOR', cardNumber: 18, seasonYear: '2024-25', baseValue: 30, stats: { label1: 'GP', val1: '69', label2: 'A', val2: '59', label3: 'PTS', val3: '85', scoutingNote: 'Shifty playmaker and shorthanded threat with elite defensive stick.' } },
  { id: 'nylander', name: 'William Nylander', number: 88, position: 'RW', teamCode: 'TOR', cardNumber: 19, seasonYear: '2024-25', baseValue: 30, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '40', label3: 'PTS', val3: '98', scoutingNote: 'Smooth neutral-zone speed and fearless playoff breakaway poise.' } },
  { id: 'pettersson', name: 'Elias Pettersson', number: 40, position: 'C', teamCode: 'VAN', cardNumber: 20, seasonYear: '2024-25', baseValue: 30, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '34', label3: 'PTS', val3: '89', scoutingNote: 'Laser-accurate slapshot and deceptive lateral puck movement.' } },
  { id: 'fox', name: 'Adam Fox', number: 23, position: 'D', teamCode: 'NYR', cardNumber: 21, seasonYear: '2024-25', baseValue: 30, stats: { label1: 'GP', val1: '72', label2: 'G', val2: '17', label3: 'PTS', val3: '73', scoutingNote: 'Calculated blue-line head fakes that open shooting lanes on demand.' } },
  { id: 'robertson', name: 'Jason Robertson', number: 21, position: 'LW', teamCode: 'DAL', cardNumber: 22, seasonYear: '2024-25', baseValue: 28, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '29', label3: 'PTS', val3: '80', scoutingNote: 'High-IQ scorer finding soft ice pockets inside the slot.' } },
  { id: 'heiskanen', name: 'Miro Heiskanen', number: 4, position: 'D', teamCode: 'DAL', cardNumber: 23, seasonYear: '2024-25', baseValue: 28, stats: { label1: 'GP', val1: '71', label2: 'G', val2: '9', label3: 'PTS', val3: '54', scoutingNote: 'Effortless minutes-eater shutting down opposing superstars.' } },
  { id: 'hedman', name: 'Victor Hedman', number: 77, position: 'D', teamCode: 'TBL', cardNumber: 24, seasonYear: '2024-25', baseValue: 28, stats: { label1: 'GP', val1: '78', label2: 'G', val2: '13', label3: 'PTS', val3: '76', scoutingNote: 'Towering reach and point blast anchoring Tampa Bay championships.' } },
  { id: 'josi', name: 'Roman Josi', number: 59, position: 'D', teamCode: 'NSH', cardNumber: 25, seasonYear: '2024-25', baseValue: 28, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '23', label3: 'PTS', val3: '85', scoutingNote: 'Fourth forward on the ice leading rushes deep into offensive territory.' } },
  { id: 'aho', name: 'Sebastian Aho', number: 20, position: 'C', teamCode: 'CAR', cardNumber: 26, seasonYear: '2024-25', baseValue: 28, stats: { label1: 'GP', val1: '78', label2: 'G', val2: '36', label3: 'PTS', val3: '89', scoutingNote: 'Relentless forecheck motor paired with clinical finishing.' } },
  { id: 'forsberg', name: 'Filip Forsberg', number: 9, position: 'LW', teamCode: 'NSH', cardNumber: 27, seasonYear: '2024-25', baseValue: 26, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '48', label3: 'PTS', val3: '94', scoutingNote: '48-goal sniper with toe-drag release and physical edge.' } },
  { id: 'b_tkachuk', name: 'Brady Tkachuk', number: 7, position: 'LW', teamCode: 'OTT', cardNumber: 28, seasonYear: '2024-25', baseValue: 27, stats: { label1: 'GP', val1: '81', label2: 'G', val2: '37', label3: 'PTS', val3: '74', scoutingNote: 'Tone-setting power captain dominating shots and hits.' } },
  { id: 'stutzle', name: 'Tim Stutzle', number: 18, position: 'C', teamCode: 'OTT', cardNumber: 29, seasonYear: '2024-25', baseValue: 26, stats: { label1: 'GP', val1: '75', label2: 'G', val2: '18', label3: 'PTS', val3: '70', scoutingNote: 'High-speed creative playmaker breaking ankles off the rush.' } },
  { id: 'larkin', name: 'Dylan Larkin', number: 71, position: 'C', teamCode: 'DET', cardNumber: 30, seasonYear: '2024-25', baseValue: 26, stats: { label1: 'GP', val1: '68', label2: 'G', val2: '33', label3: 'PTS', val3: '69', scoutingNote: 'Blistering straight-line speed leading Detroit up the middle.' } },
  { id: 'dahlin', name: 'Rasmus Dahlin', number: 26, position: 'D', teamCode: 'BUF', cardNumber: 31, seasonYear: '2024-25', baseValue: 27, stats: { label1: 'GP', val1: '81', label2: 'G', val2: '20', label3: 'PTS', val3: '59', scoutingNote: 'Former first-overall blue-liner blending poise with physical snarl.' } },
  { id: 'thompson', name: 'Tage Thompson', number: 72, position: 'C', teamCode: 'BUF', cardNumber: 32, seasonYear: '2024-25', baseValue: 24, stats: { label1: 'GP', val1: '71', label2: 'G', val2: '29', label3: 'PTS', val3: '56', scoutingNote: '6-foot-6 reach with blistering 100+ mph one-timers.' } },
  { id: 'suzuki', name: 'Nick Suzuki', number: 14, position: 'C', teamCode: 'MTL', cardNumber: 33, seasonYear: '2024-25', baseValue: 26, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '33', label3: 'PTS', val3: '77', scoutingNote: 'Ironman Montreal captain delivering in shootout and clutch spots.' } },
  { id: 'caufield', name: 'Cole Caufield', number: 13, position: 'RW', teamCode: 'MTL', cardNumber: 34, seasonYear: '2024-25', baseValue: 26, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '28', label3: 'PTS', val3: '65', scoutingNote: 'Compact sniper with deceptive release from anywhere in the offensive zone.' } },
  { id: 'barzal', name: 'Mathew Barzal', number: 13, position: 'C', teamCode: 'NYI', cardNumber: 35, seasonYear: '2024-25', baseValue: 24, stats: { label1: 'GP', val1: '80', label2: 'G', val2: '23', label3: 'PTS', val3: '80', scoutingNote: 'Elusive edge-skating wizard circling the zone to create space.' } },
  { id: 'kopitar', name: 'Anze Kopitar', number: 11, position: 'C', teamCode: 'LAK', cardNumber: 36, seasonYear: '2024-25', baseValue: 24, stats: { label1: 'GP', val1: '81', label2: 'G', val2: '26', label3: 'PTS', val3: '70', scoutingNote: 'Two-time Cup champion and perennial Selke standard.' } },
  { id: 'thomas', name: 'Robert Thomas', number: 18, position: 'C', teamCode: 'STL', cardNumber: 37, seasonYear: '2024-25', baseValue: 23, stats: { label1: 'GP', val1: '82', label2: 'A', val2: '60', label3: 'PTS', val3: '86', scoutingNote: 'Precision passer threading seam feeds through crowded boxes.' } },
  { id: 'stone', name: 'Mark Stone', number: 61, position: 'RW', teamCode: 'VGK', cardNumber: 38, seasonYear: '2024-25', baseValue: 24, stats: { label1: 'GP', val1: '56', label2: 'G', val2: '16', label3: 'PTS', val3: '53', scoutingNote: 'Takeaway king and Golden Knights Stanley Cup captain.' } },
  { id: 'svechnikov', name: 'Andrei Svechnikov', number: 37, position: 'RW', teamCode: 'CAR', cardNumber: 39, seasonYear: '2024-25', baseValue: 24, stats: { label1: 'GP', val1: '59', label2: 'G', val2: '19', label3: 'PTS', val3: '52', scoutingNote: 'Physical winger famous for lacrosse-style highlight goals.' } },
  { id: 'marchand', name: 'Brad Marchand', number: 63, position: 'LW', teamCode: 'BOS', cardNumber: 40, seasonYear: '2024-25', baseValue: 25, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '29', label3: 'PTS', val3: '67', scoutingNote: 'Gritty veteran agitator with championship playoff pedigree.' } },
  { id: 'beniers', name: 'Matty Beniers', number: 10, position: 'C', teamCode: 'SEA', cardNumber: 41, seasonYear: '2022-23', baseValue: 22, stats: { label1: 'GP', val1: '77', label2: 'G', val2: '15', label3: 'PTS', val3: '37', scoutingNote: 'Calder winner anchoring Seattle down the middle.' } },
  { id: 'weegar', name: 'MacKenzie Weegar', number: 52, position: 'D', teamCode: 'CGY', cardNumber: 42, seasonYear: '2024-25', baseValue: 21, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '20', label3: 'PTS', val3: '52', scoutingNote: '20-goal defenseman throwing heavy open-ice hits.' } },

  // Young Ice Rookies (RC)
  { id: 'bedard', name: 'Connor Bedard', number: 98, position: 'C', teamCode: 'CHI', cardNumber: 43, seasonYear: '2023-24', isRookie: true, baseValue: 62, stats: { label1: 'GP', val1: '68', label2: 'G', val2: '22', label3: 'PTS', val3: '61', scoutingNote: 'Calder Trophy phenom with a whip-fast curl-and-drag wrist shot.' } },
  { id: 'celebrini', name: 'Macklin Celebrini', number: 71, position: 'C', teamCode: 'SJS', cardNumber: 44, seasonYear: '2024-25', isRookie: true, baseValue: 58, stats: { label1: 'GP', val1: '38', label2: 'G', val2: '32', label3: 'PTS', val3: '64', scoutingNote: '2024 #1 overall pick and youngest Hobey Baker winner in history.' } },
  { id: 'michkov', name: 'Matvei Michkov', number: 39, position: 'RW', teamCode: 'PHI', cardNumber: 45, seasonYear: '2024-25', isRookie: true, baseValue: 46, stats: { label1: 'GP', val1: '47', label2: 'G', val2: '19', label3: 'PTS', val3: '41', scoutingNote: 'Creative scoring prodigy attacking net-front openings with flair.' } },
  { id: 'hutson', name: 'Lane Hutson', number: 48, position: 'D', teamCode: 'MTL', cardNumber: 46, seasonYear: '2024-25', isRookie: true, baseValue: 40, stats: { label1: 'GP', val1: '38', label2: 'G', val2: '15', label3: 'PTS', val3: '49', scoutingNote: 'Shifty blue-line wizard dancing along the offensive point.' } },
  { id: 'cooley', name: 'Logan Cooley', number: 92, position: 'C', teamCode: 'UTA', cardNumber: 47, seasonYear: '2023-24', isRookie: true, baseValue: 34, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '20', label3: 'PTS', val3: '44', scoutingNote: 'Electric speedster spearheading Utah offensive transitions.' } },
  { id: 'carlsson', name: 'Leo Carlsson', number: 91, position: 'C', teamCode: 'ANA', cardNumber: 48, seasonYear: '2023-24', isRookie: true, baseValue: 32, stats: { label1: 'GP', val1: '55', label2: 'G', val2: '12', label3: 'PTS', val3: '29', scoutingNote: 'Smooth 6-foot-3 centerman poised beyond his years.' } },
  { id: 'fantilli', name: 'Adam Fantilli', number: 19, position: 'C', teamCode: 'CBJ', cardNumber: 49, seasonYear: '2023-24', isRookie: true, baseValue: 32, stats: { label1: 'GP', val1: '49', label2: 'G', val2: '12', label3: 'PTS', val3: '27', scoutingNote: 'Explosive power center built for heavy playoff-style hockey.' } },
  { id: 'l_hughes', name: 'Luke Hughes', number: 43, position: 'D', teamCode: 'NJD', cardNumber: 50, seasonYear: '2023-24', isRookie: true, baseValue: 30, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '9', label3: 'PTS', val3: '47', scoutingNote: '47-point rookie campaign driving New Jersey power-play breakouts.' } },
  { id: 'faber', name: 'Brock Faber', number: 7, position: 'D', teamCode: 'MIN', cardNumber: 51, seasonYear: '2023-24', isRookie: true, baseValue: 28, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '8', label3: 'PTS', val3: '47', scoutingNote: 'Calder finalist logging 25+ minutes a night as a rookie.' } },
  { id: 'johnston', name: 'Wyatt Johnston', number: 53, position: 'C', teamCode: 'DAL', cardNumber: 52, seasonYear: '2022-23', isRookie: true, baseValue: 32, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '32', label3: 'PTS', val3: '65', scoutingNote: 'Clutch 32-goal young sniper thriving in big playoff moments.' } },
  { id: 'slafkovsky', name: 'Juraj Slafkovsky', number: 20, position: 'LW', teamCode: 'MTL', cardNumber: 53, seasonYear: '2022-23', isRookie: true, baseValue: 30, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '20', label3: 'PTS', val3: '50', scoutingNote: 'Former #1 overall pick breaking out with 20 goals at age 20.' } },
  { id: 'seider', name: 'Moritz Seider', number: 53, position: 'D', teamCode: 'DET', cardNumber: 54, seasonYear: '2021-22', isRookie: true, baseValue: 28, stats: { label1: 'GP', val1: '82', label2: 'G', val2: '9', label3: 'PTS', val3: '42', scoutingNote: 'Punishing shot-blocker and physical anchor on Detroit blue line.' } },

  // Elite Goaltenders (G)
  { id: 'shesterkin', name: 'Igor Shesterkin', number: 31, position: 'G', teamCode: 'NYR', cardNumber: 55, seasonYear: '2024-25', baseValue: 36, stats: { label1: 'W', val1: '36', label2: 'GAA', val2: '2.58', label3: 'SV%', val3: '.913', scoutingNote: 'Vezina-winning netminder stealing games with lateral post-to-post splits.' } },
  { id: 'hellebuyck', name: 'Connor Hellebuyck', number: 37, position: 'G', teamCode: 'WPG', cardNumber: 56, seasonYear: '2024-25', baseValue: 35, stats: { label1: 'W', val1: '37', label2: 'GAA', val2: '2.39', label3: 'SV%', val3: '.921', scoutingNote: 'Two-time Vezina winner dominating crease angles with calm positioning.' } },
  { id: 'vasilevskiy', name: 'Andrei Vasilevskiy', number: 88, position: 'G', teamCode: 'TBL', cardNumber: 57, seasonYear: '2024-25', baseValue: 35, stats: { label1: 'W', val1: '30', label2: 'GAA', val2: '2.90', label3: 'SV%', val3: '.900', scoutingNote: 'The Big Cat — Conn Smythe clutch goalie in series-clinching games.' } },
  { id: 'bobrovsky', name: 'Sergei Bobrovsky', number: 72, position: 'G', teamCode: 'FLA', cardNumber: 58, seasonYear: '2024-25', baseValue: 32, stats: { label1: 'W', val1: '36', label2: 'GAA', val2: '2.37', label3: 'SV%', val3: '.915', scoutingNote: 'Stanley Cup wall delivering highlight-reel diving glove robberies.' } },
  { id: 'swayman', name: 'Jeremy Swayman', number: 1, position: 'G', teamCode: 'BOS', cardNumber: 59, seasonYear: '2024-25', baseValue: 28, stats: { label1: 'W', val1: '25', label2: 'GAA', val2: '2.53', label3: 'SV%', val3: '.916', scoutingNote: 'Athletic young starter thriving under Garden playoff spotlights.' } },
  { id: 'oettinger', name: 'Jake Oettinger', number: 29, position: 'G', teamCode: 'DAL', cardNumber: 60, seasonYear: '2024-25', baseValue: 28, stats: { label1: 'W', val1: '35', label2: 'GAA', val2: '2.72', label3: 'SV%', val3: '.905', scoutingNote: 'Composed big-frame goaltender rising in overtime marathons.' } },

  // Hall of Fame Legends
  { id: 'gretzky', name: 'Wayne Gretzky', number: 99, position: 'C', teamCode: 'EDM', cardNumber: 61, seasonYear: '1984-85', isLegend: true, baseValue: 75, stats: { label1: 'GP', val1: '1487', label2: 'G', val2: '894', label3: 'PTS', val3: '2857', scoutingNote: 'The Great One — 2,857 NHL points and four Stanley Cups in Edmonton.' } },
  { id: 'lemieux', name: 'Mario Lemieux', number: 66, position: 'C', teamCode: 'PIT', cardNumber: 62, seasonYear: '1991-92', isLegend: true, baseValue: 68, stats: { label1: 'GP', val1: '915', label2: 'G', val2: '690', label3: 'PTS', val3: '1723', scoutingNote: 'Le Magnifique — unmatched combination of size, reach, and artistry.' } },
  { id: 'roy', name: 'Patrick Roy', number: 33, position: 'G', teamCode: 'MTL', cardNumber: 63, seasonYear: '1992-93', isLegend: true, baseValue: 60, stats: { label1: 'W', val1: '551', label2: 'GAA', val2: '2.54', label3: 'CUPS', val3: '4', scoutingNote: 'Three-time Conn Smythe pioneer of the modern butterfly style.' } },
  { id: 'orr', name: 'Bobby Orr', number: 4, position: 'D', teamCode: 'BOS', cardNumber: 64, seasonYear: '1970-71', isLegend: true, baseValue: 65, stats: { label1: 'GP', val1: '657', label2: '+/-', val2: '+582', label3: 'PTS', val3: '915', scoutingNote: 'Revolutionized defense forever; only blue-liner to win the Art Ross.' } },
];

export const PACK_DEFINITIONS: PackDefinition[] = [
  {
    id: 'series1',
    name: 'Series 1 Retail Pack',
    subtitle: 'Flagship Paper & Young Ice Chase',
    price: 150,
    cardCount: 6,
    imagePath: ASSET_PATHS.packSeries,
    accentColor: '#38BDF8',
    description: 'Standard hobby-shop foil pack stocked with current NHL veterans, Canvas inserts, and a chase shot at Young Ice rookies.',
    guarantee: '6 Cards · 1 Insert or RC',
    oddsSummary: 'Young Ice RC 1:4 · Refractor 1:14 · Relic 1:45',
  },
  {
    id: 'hobby',
    name: 'Master Hobby Pack',
    subtitle: 'Guaranteed Rookie or Insert Hit',
    price: 450,
    cardCount: 8,
    imagePath: ASSET_PATHS.packHobby,
    accentColor: '#EF4444',
    description: 'Thick hobby-exclusive foil pack featuring higher-tier rookie odds, numbered /99 Ice Refractors, and Rinkside Patch Autos.',
    guarantee: '8 Cards · 1 Guaranteed Hit',
    oddsSummary: 'Young Ice RC 1:2 · Refractor /99 1:5 · Auto 1:18',
  },
  {
    id: 'artifacts',
    name: 'Artifacts & Relics Box',
    subtitle: 'Game-Worn Swatches & Low Serials',
    price: 1100,
    cardCount: 5,
    imagePath: ASSET_PATHS.packHobby,
    accentColor: '#F97316',
    description: 'Curated memorabilia release built around multi-color jersey swatches, /25 parallels, and hard-signed rookie autographs.',
    guarantee: '5 Cards · Guaranteed Relic or /99',
    oddsSummary: 'Relic /25 1:2 · Patch Auto /15 1:6 · Shield 1/1 1:80',
  },
  {
    id: 'thecup',
    name: 'The Cup Collector Tin',
    subtitle: 'Ultra-High-End Championship Release',
    price: 2800,
    cardCount: 4,
    imagePath: ASSET_PATHS.packCup,
    accentColor: '#F59E0B',
    description: 'The pinnacle of NHL cardboard. Every brushed-gold tin delivers four heavy-stock hits including Patch Autos and 1/1 Shields.',
    guarantee: '4 Cards · All Hits + Patch Auto',
    oddsSummary: 'Patch Auto /15 1:1.6 · Relic /25 1:1.5 · Shield 1/1 1:24',
  },
];

export function getPlayerById(id: string): NHLPlayer {
  return NHL_PLAYERS.find((p) => p.id === id) || NHL_PLAYERS[0];
}

export function getPackById(id: PackId): PackDefinition {
  return PACK_DEFINITIONS.find((p) => p.id === id) || PACK_DEFINITIONS[0];
}

function rollWeightedRarity(weights: Array<[RarityTier, number]>): RarityTier {
  const total = weights.reduce((acc, [, w]) => acc + w, 0);
  let r = Math.random() * total;
  for (const [tier, weight] of weights) {
    r -= weight;
    if (r <= 0) return tier;
  }
  return weights[0][0];
}

function pickPlayerForRarity(rarity: RarityTier): NHLPlayer {
  if (rarity === 'Young Ice RC') {
    const rookies = NHL_PLAYERS.filter((p) => p.isRookie);
    // Slightly higher pull weight for regular rookies, Bedard/Celebrini slightly rarer
    return rookies[Math.floor(Math.random() * rookies.length)];
  }
  if (rarity === 'Black Shield 1/1' || rarity === 'Patch Auto') {
    // Stars, rookies, and legends
    const pool = NHL_PLAYERS.filter((p) => p.baseValue >= 28 || p.isRookie || p.isLegend);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  return NHL_PLAYERS[Math.floor(Math.random() * NHL_PLAYERS.length)];
}

export function createCardInstance(
  player: NHLPlayer,
  rarity: RarityTier,
  packType: PackId
): CollectedCard {
  const meta = RARITY_META[rarity];
  const serialMax = meta.serialMax;
  const serialNumber = serialMax ? Math.floor(Math.random() * serialMax) + 1 : undefined;
  // Jersey number match bonus or #1/X bonus
  let valueBoost = 1;
  if (serialNumber === 1) valueBoost = 1.45;
  else if (serialNumber === player.number) valueBoost = 1.6;

  const value = Math.max(8, Math.round(player.baseValue * meta.multiplier * valueBoost));

  return {
    instanceId: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    playerId: player.id,
    seasonYear: player.seasonYear,
    rarity,
    serialNumber,
    serialMax,
    pulledAt: Date.now(),
    packType,
    value,
    locked: rarity === 'Black Shield 1/1' || rarity === 'Patch Auto',
  };
}

export const SEASON_YEARS = Array.from(new Set(NHL_PLAYERS.map((p) => p.seasonYear))).sort((a, b) =>
  b.localeCompare(a)
);

export const PACK_ODDS_BREAKDOWN: Record<PackId, Array<{ rarity: RarityTier; slotNote: string; probability: string }>> = {
  series1: [
    { rarity: 'Base', slotNote: 'Slots 1–5', probability: '84.0%' },
    { rarity: 'Canvas Insert', slotNote: 'Anchor Slot', probability: '62.0%' },
    { rarity: 'Young Ice RC', slotNote: 'Anchor / Pull', probability: '28.0%' },
    { rarity: 'Ice Refractor', slotNote: 'Numbered /99', probability: '7.5%' },
    { rarity: 'Jersey Relic', slotNote: 'Numbered /25', probability: '2.2%' },
    { rarity: 'Patch Auto', slotNote: 'Numbered /15', probability: '0.3%' },
  ],
  hobby: [
    { rarity: 'Base', slotNote: 'Slots 1–6', probability: '70.0%' },
    { rarity: 'Canvas Insert', slotNote: 'Slots 1–7', probability: '20.0%–42.0%' },
    { rarity: 'Young Ice RC', slotNote: 'Slot 7–8', probability: '42.0%–48.0%' },
    { rarity: 'Ice Refractor', slotNote: 'Anchor /99', probability: '32.0%' },
    { rarity: 'Jersey Relic', slotNote: 'Anchor /25', probability: '14.0%' },
    { rarity: 'Patch Auto', slotNote: 'Anchor /15', probability: '5.5%' },
    { rarity: 'Black Shield 1/1', slotNote: 'Anchor 1/1', probability: '0.5%' },
  ],
  artifacts: [
    { rarity: 'Canvas Insert', slotNote: 'Slots 1–3', probability: '45.0%' },
    { rarity: 'Young Ice RC', slotNote: 'Slots 1–3', probability: '35.0%' },
    { rarity: 'Ice Refractor', slotNote: 'Slot 4 /99', probability: '55.0%' },
    { rarity: 'Jersey Relic', slotNote: 'Anchor /25', probability: '64.0%' },
    { rarity: 'Patch Auto', slotNote: 'Anchor /15', probability: '32.0%' },
    { rarity: 'Black Shield 1/1', slotNote: 'Anchor 1/1', probability: '4.0%' },
  ],
  thecup: [
    { rarity: 'Young Ice RC', slotNote: 'Slot 1', probability: '40.0%' },
    { rarity: 'Ice Refractor', slotNote: 'Slot 1–2 /99', probability: '45.0%–60.0%' },
    { rarity: 'Jersey Relic', slotNote: 'Slot 2–3 /25', probability: '55.0%–62.0%' },
    { rarity: 'Patch Auto', slotNote: 'Anchor /15', probability: '86.0%' },
    { rarity: 'Black Shield 1/1', slotNote: 'Anchor 1/1', probability: '14.0%' },
  ],
};

export function generatePackContents(packId: PackId): CollectedCard[] {
  const pack = getPackById(packId);
  const cards: CollectedCard[] = [];

  if (packId === 'series1') {
    for (let i = 0; i < pack.cardCount - 1; i++) {
      const rarity = rollWeightedRarity([
        ['Base', 84],
        ['Canvas Insert', 12],
        ['Young Ice RC', 3.5],
        ['Ice Refractor', 0.5],
      ]);
      cards.push(createCardInstance(pickPlayerForRarity(rarity), rarity, packId));
    }
    // Last slot in Series 1 guarantees Canvas or better
    const hitSlot = rollWeightedRarity([
      ['Canvas Insert', 62],
      ['Young Ice RC', 28],
      ['Ice Refractor', 7.5],
      ['Jersey Relic', 2.2],
      ['Patch Auto', 0.3],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(hitSlot), hitSlot, packId));
  } else if (packId === 'hobby') {
    for (let i = 0; i < pack.cardCount - 2; i++) {
      const rarity = rollWeightedRarity([
        ['Base', 70],
        ['Canvas Insert', 20],
        ['Young Ice RC', 8],
        ['Ice Refractor', 2],
      ]);
      cards.push(createCardInstance(pickPlayerForRarity(rarity), rarity, packId));
    }
    // Slot 7: Young Ice RC or Refractor
    const slot7 = rollWeightedRarity([
      ['Canvas Insert', 42],
      ['Young Ice RC', 42],
      ['Ice Refractor', 14],
      ['Jersey Relic', 2],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(slot7), slot7, packId));

    // Slot 8 (Anchor hit)
    const slot8 = rollWeightedRarity([
      ['Young Ice RC', 48],
      ['Ice Refractor', 32],
      ['Jersey Relic', 14],
      ['Patch Auto', 5.5],
      ['Black Shield 1/1', 0.5],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(slot8), slot8, packId));
  } else if (packId === 'artifacts') {
    for (let i = 0; i < 3; i++) {
      const rarity = rollWeightedRarity([
        ['Canvas Insert', 45],
        ['Young Ice RC', 35],
        ['Ice Refractor', 20],
      ]);
      cards.push(createCardInstance(pickPlayerForRarity(rarity), rarity, packId));
    }
    const slot4 = rollWeightedRarity([
      ['Ice Refractor', 55],
      ['Jersey Relic', 35],
      ['Patch Auto', 10],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(slot4), slot4, packId));

    const slot5 = rollWeightedRarity([
      ['Jersey Relic', 64],
      ['Patch Auto', 32],
      ['Black Shield 1/1', 4],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(slot5), slot5, packId));
  } else {
    // The Cup Collector Tin: 4 heavy hits
    const slot1 = rollWeightedRarity([
      ['Young Ice RC', 40],
      ['Ice Refractor', 60],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(slot1), slot1, packId));

    const slot2 = rollWeightedRarity([
      ['Ice Refractor', 45],
      ['Jersey Relic', 55],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(slot2), slot2, packId));

    const slot3 = rollWeightedRarity([
      ['Jersey Relic', 62],
      ['Patch Auto', 35],
      ['Black Shield 1/1', 3],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(slot3), slot3, packId));

    const slot4 = rollWeightedRarity([
      ['Patch Auto', 86],
      ['Black Shield 1/1', 14],
    ]);
    cards.push(createCardInstance(pickPlayerForRarity(slot4), slot4, packId));
  }

  // Sort stack so biggest hit is last (dramatic slow-roll climax!)
  return cards.sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity));
}
