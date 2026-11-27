export type RarityTier =
  | 'Base'
  | 'Young Ice RC'
  | 'Canvas Insert'
  | 'Ice Refractor'
  | 'Jersey Relic'
  | 'Patch Auto'
  | 'Black Shield 1/1';

export type Position = 'C' | 'LW' | 'RW' | 'D' | 'G';

export type PackId = 'series1' | 'hobby' | 'artifacts' | 'thecup';

export interface NHLTeam {
  code: string;
  city: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  conference: 'Eastern' | 'Western';
  division: 'Atlantic' | 'Metropolitan' | 'Central' | 'Pacific';
}

export interface PlayerStats {
  label1: string;
  val1: string;
  label2: string;
  val2: string;
  label3: string;
  val3: string;
  scoutingNote: string;
}

export interface NHLPlayer {
  id: string;
  name: string;
  number: number;
  position: Position;
  teamCode: string;
  cardNumber: number;
  seasonYear: string;
  isRookie?: boolean;
  isLegend?: boolean;
  baseValue: number;
  stats: PlayerStats;
}

export interface CollectedCard {
  instanceId: string;
  playerId: string;
  seasonYear: string;
  rarity: RarityTier;
  serialNumber?: number;
  serialMax?: number;
  pulledAt: number;
  packType: PackId;
  value: number;
  locked?: boolean;
  tradeId?: string;
  fromTradeId?: string;
}

export interface PackDefinition {
  id: PackId;
  name: string;
  subtitle: string;
  price: number;
  cardCount: number;
  imagePath: string;
  accentColor: string;
  description: string;
  guarantee: string;
  oddsSummary: string;
}

export type AppTab = 'shop' | 'rip' | 'binder' | 'trade' | 'leaderboard';

export type PayoutMethod = 'paypal' | 'venmo' | 'apple_pay' | 'google_pay';
export type PaymentMethod = PayoutMethod | 'wallet';

export interface SavedPaymentMethods {
  paypal?: string;
  venmo?: string;
  apple_pay?: string;
  google_pay?: string;
  defaultPayment?: PaymentMethod;
  defaultPayout?: PayoutMethod;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  bankroll: number;
  totalSpent: number;
  rewardsEarned: number;
  totalCashedOut: number;
  stash: PackId[];
  savedMethods: SavedPaymentMethods;
  muted: boolean;
}

export interface WalletTransaction {
  id: string;
  ownerId?: string;
  type: 'purchase' | 'sale' | 'deposit' | 'cashout' | 'reward';
  method: PaymentMethod;
  amount: number;
  description: string;
  recipient?: string;
  timestamp: number;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  collectionValue: number;
  totalCards: number;
  uniquePlayers: number;
  hitsCount: number;
  bestCardSummary: string;
  bestCardValue: number;
  updatedAt?: number;
}

export interface TradeCardSnapshot {
  instanceId: string;
  playerId: string;
  seasonYear: string;
  rarity: RarityTier;
  serialNumber?: number;
  serialMax?: number;
  pulledAt: number;
  packType: PackId;
  value: number;
}

export interface PlatformTrade {
  id: string;
  creatorId: string;
  creatorName: string;
  offeredCard: TradeCardSnapshot;
  requestedPlayerId: string;
  requestedMinRarity: RarityTier;
  note?: string;
  status: 'open' | 'completed' | 'cancelled';
  acceptedByUid?: string;
  acceptedByName?: string;
  receivedCard?: TradeCardSnapshot;
  timestamp: number;
}
