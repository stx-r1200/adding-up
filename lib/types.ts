export type Sector =
  | "情報・通信"
  | "自動車"
  | "銀行"
  | "小売"
  | "医薬品"
  | "電気機器"
  | "食品"
  | "エネルギー"
  | "不動産"
  | "機械";

export interface StockMeta {
  symbol: string;
  name: string;
  sector: Sector;
}

export interface PricePoint {
  date: string; // YYYY-MM-DD
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface FundamentalPoint {
  date: string; // YYYY-MM-DD (quarter end)
  eps: number;
  bps: number;
}

export interface StockDataset {
  meta: StockMeta;
  prices: PricePoint[];
  fundamentals: FundamentalPoint[];
}

export interface IndicatorSeriesPoint {
  date: string;
  close: number;
  sma25: number | null;
  sma75: number | null;
  rsi14: number | null;
  bbMiddle: number | null;
  bbUpper: number | null;
  bbLower: number | null;
  goldenCross: boolean;
  deadCross: boolean;
}

export type SignalKind =
  | "RSI_OVERSOLD"
  | "GOLDEN_CROSS"
  | "BB_LOWER_TOUCH"
  | "PER_UNDERVALUED"
  | "PBR_UNDERVALUED"
  | "THEORETICAL_DISCOUNT";

export interface SignalReason {
  kind: SignalKind;
  label: string;
  detail: string;
  points: number;
}

export interface StockSignal {
  symbol: string;
  name: string;
  sector: Sector;
  date: string;
  price: number;
  changePct: number;
  score: number;
  reasons: SignalReason[];
  isBuySignal: boolean;
}

export interface ScreenerCondition {
  rsiBelow?: number;
  perBelow?: number;
  pbrBelow?: number;
  requireGoldenCross?: boolean;
  requireBollingerTouch?: boolean;
  theoreticalDiscountBelow?: number; // e.g. -10 means at least 10% below theoretical price
}

export interface BacktestPoint {
  date: string;
  price: number;
  forwardReturn5d: number | null;
  forwardReturn20d: number | null;
  forwardReturn60d: number | null;
}

export interface BacktestSummary {
  signalCount: number;
  avgReturn5d: number | null;
  avgReturn20d: number | null;
  avgReturn60d: number | null;
  winRate20d: number | null;
  points: BacktestPoint[];
}

export interface NotificationSettings {
  email: {
    enabled: boolean;
    address: string;
  };
  line: {
    enabled: boolean;
    token: string;
  };
  webPush: {
    enabled: boolean;
  };
  conditions: {
    minScore: number;
    rsiBelow: number;
    requireGoldenCross: boolean;
  };
}
