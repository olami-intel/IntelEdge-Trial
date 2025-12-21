
export type SequenceType = 'Ascend' | 'Descend' | 'Consolidation';
export type EnvironmentType = 'BBE' | 'SBE' | 'Neutral';
export type SetupType = 'RPE' | 'MBE' | 'STE';
export type ViewType = 'IUAS_PROTOCOL' | 'CONFIG' | 'LOGIN' | 'REGISTER' | 'PROFILE' | 'ABOUT' | 'ADMIN_PANEL';
export type AnalysisMode = 'STANDARD' | 'RAPID' | 'LIVE_INTEL' | 'DEEP_THINK';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  tier: 'STANDARD' | 'PRO' | 'INSTITUTIONAL' | 'ADMIN';
  isAdmin?: boolean;
  status: 'ACTIVE' | 'SUSPENDED';
  joinDate: string;
  avatar?: string;
  lastLogin: string;
  // Security & Preferences
  hasPin: boolean;
  biometricEnabled: boolean;
  notifications: {
      email: boolean;
      push: boolean;
  };
}

export interface MarketLevel {
  price: number;
  type: 'Price Base' | 'Price Cap' | 'PIZ' | 'BAZ' | 'ADZ' | 'BRB' | 'ARB' | 'OCZ';
  timeframe: string;
}

export interface TacticalExecution {
  model: SetupType;
  entryZone: number;
  invalidation: number;
  target: number;
  riskProfile: string;
  notes: string;
}

export interface IUASScore {
  technical: 'ALIGNED' | 'CONFLICT' | 'NEUTRAL';
  fundamental: 'ALIGNED' | 'CONFLICT' | 'NEUTRAL';
  sentiment: 'ALIGNED' | 'CONFLICT' | 'NEUTRAL';
  totalScore: number;
}

export interface MarketAsset {
  ticker: string;
  name: string;
  price: number;
  changePercent: number;
  sequence: SequenceType;
  environment: EnvironmentType;
  timeframe: string;
  iuas: IUASScore;
  levels: MarketLevel[];
  tactics: TacticalExecution;
  analysisText: {
    structure: string;
    liquidity: string;
    note: string;
  };
}

export interface MacroEvent {
  id: string;
  time: string;
  event: string;
  impact: 'High' | 'Medium' | 'Low';
  actual?: string;
  forecast?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface PolicyData {
    id: string;
    currency: string;
    name: string;
    rate: string;
    stance: string;
    bias: 'Hawkish' | 'Dovish' | 'Neutral';
    sentiment: 'Risk-On' | 'Risk-Off' | 'Neutral';
    nextMeeting: string;
}

export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';

// --- Fundamental Analysis Types ---
export interface EconomicIndicator {
    name: string;
    value: string;
    impact: 'Positive' | 'Negative' | 'Neutral';
    description: string;
}

export interface EconomicCalendarItem {
    time: string;
    event: string;
    actual: string;
    forecast: string;
    impact: 'High' | 'Medium' | 'Low';
    effect: string;
}

export interface RiskSentiment {
    score: number; // 0-100
    label: 'Risk-On' | 'Risk-Off' | 'Neutral';
    context: string;
}

export interface CentralBankPolicy {
    bankName: string;
    rate: string;
    stance: string;
    nextMeeting: string;
    summary: string;
}

export interface CurrencyBias {
    currency: string;
    grade: 'Strong Buy' | 'Buy' | 'Neutral' | 'Sell' | 'Strong Sell';
    score: number; // 0-100
    summary: string;
    reasoning: string;
}

export interface FundamentalReport {
    region: string;
    lastUpdated: string;
    indicators: EconomicIndicator[];
    calendar: EconomicCalendarItem[];
    risk: RiskSentiment;
    policy: CentralBankPolicy;
    bias: CurrencyBias;
}

export interface RateDifferential {
    pair: string;
    gap: string; // e.g. "125 bps"
    usYield: string;
    foreignYield: string;
    sentiment: 'USD Stronger' | 'Foreign Stronger' | 'Neutral';
    analysis: string;
}

export interface CentralBankEvent {
    date: string;
    event: string;
    volatility: 'High' | 'Very High' | 'Extreme';
}

export interface WatchlistAnalysis {
    title: string;
    events: CentralBankEvent[];
    recommendation: string;
}

// --- COT Types ---
export interface COTAssetData {
    market: string;
    netPosition: number; // Non-Commercial Long - Short
    change1W: number;
    cotIndex: number; // 0-100
    sentiment: 'Bearish Reversal' | 'Bullish Reversal' | 'Neutral / Trending';
    longs: number;
    shorts: number;
}

export interface ChartSynthesisResult {
  technicalAnalysis: string;
  confluenceStatus: 'Aligned' | 'Divergent' | 'Neutral';
  finalBias: 'Bullish' | 'Bearish' | 'Neutral';
  rationale: string;
  setup: {
    model: 'RPE' | 'MBE' | 'STE';
    entry: string;
    invalidation: string;
    target: string;
  };
}

export interface SEPAnalysisResult {
  meeting_date: string;
  fed_funds_rate_2026: {
    new_value: number;
    previous_value: number;
    delta_bps: number;
    sentiment: "Hawkish" | "Dovish" | "Neutral";
  };
  latest_projections: {
      metric: string;
      value: string;
  }[];
  dot_plot_analysis: {
    median_shift: "Up" | "Down" | "Unchanged";
    summary: string;
  };
  trading_signal: {
    usd: "Bullish" | "Bearish";
    gold: "Bullish" | "Bearish";
    stocks: "Bullish" | "Bearish";
  };
}

// --- Macro Ranking Types ---
export interface MacroIndicatorDetails {
  name: string;
  value: string;
  raw: number;
  unit: string;
  timestamp: string;
  source: string;
}

export interface MacroCurrencyData {
  rank: number;
  currency: string;
  compositeScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  indicators: MacroIndicatorDetails[];
  warnings?: string[];
  lateCycleRisk: boolean;
}

export interface MacroRankingResponse {
  timestamp: string;
  table: MacroCurrencyData[];
}

// --- Community / Ecosystem Types ---
export interface Reaction {
  emoji: string;
  count: number;
  userReacted: boolean;
}

export interface CommunityMessage {
  id: string;
  channelId: string;
  userId: string;
  username: string;
  avatar?: string;
  content: string;
  image?: string;
  timestamp: string;
  reactions: Reaction[];
}

export interface Channel {
  id: string;
  name: string;
  type: 'public' | 'private' | 'dm';
  unreadCount?: number;
}
