import { FundamentalPoint, PricePoint, StockDataset, StockMeta } from "./types";

// Deterministic PRNG (mulberry32) so every request produces the same
// "historical" dataset without needing a database or external API.
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}

// Sample universe — all names/codes are fictional demo data, not real listings.
export const STOCK_UNIVERSE: (StockMeta & { basePrice: number; baseEps: number; baseBps: number; volatility: number; drift: number })[] = [
  { symbol: "S1001", name: "サクラ電機", sector: "電気機器", basePrice: 3200, baseEps: 180, baseBps: 2100, volatility: 0.018, drift: 0.0002 },
  { symbol: "S1002", name: "みらい銀行", sector: "銀行", basePrice: 850, baseEps: 95, baseBps: 1400, volatility: 0.014, drift: -0.0001 },
  { symbol: "S1003", name: "はるか自動車", sector: "自動車", basePrice: 2100, baseEps: 210, baseBps: 1900, volatility: 0.02, drift: 0.0001 },
  { symbol: "S1004", name: "そよ風フーズ", sector: "食品", basePrice: 1450, baseEps: 70, baseBps: 900, volatility: 0.011, drift: 0.0001 },
  { symbol: "S1005", name: "リバー製薬", sector: "医薬品", basePrice: 4300, baseEps: 250, baseBps: 3000, volatility: 0.017, drift: 0.0003 },
  { symbol: "S1006", name: "つばさ通信", sector: "情報・通信", basePrice: 5200, baseEps: 300, baseBps: 2600, volatility: 0.022, drift: 0.0004 },
  { symbol: "S1007", name: "コスモ小売", sector: "小売", basePrice: 980, baseEps: 55, baseBps: 700, volatility: 0.016, drift: -0.0002 },
  { symbol: "S1008", name: "オーロラ不動産", sector: "不動産", basePrice: 1620, baseEps: 130, baseBps: 1800, volatility: 0.015, drift: 0.0001 },
  { symbol: "S1009", name: "ノーザン機械", sector: "機械", basePrice: 2750, baseEps: 200, baseBps: 2400, volatility: 0.019, drift: 0.0002 },
  { symbol: "S1010", name: "フロンティア電力", sector: "エネルギー", basePrice: 1180, baseEps: 90, baseBps: 1300, volatility: 0.013, drift: -0.0001 },
  { symbol: "S1011", name: "スターライト工業", sector: "機械", basePrice: 3400, baseEps: 220, baseBps: 2500, volatility: 0.02, drift: 0.0001 },
  { symbol: "S1012", name: "グリーンヴィレッジ", sector: "食品", basePrice: 760, baseEps: 40, baseBps: 500, volatility: 0.012, drift: 0.0 },
  { symbol: "S1013", name: "セントラル物流", sector: "情報・通信", basePrice: 2050, baseEps: 140, baseBps: 1600, volatility: 0.017, drift: 0.0002 },
  { symbol: "S1014", name: "ブルーオーシャン海運", sector: "エネルギー", basePrice: 1890, baseEps: 260, baseBps: 2200, volatility: 0.024, drift: -0.0002 },
  { symbol: "S1015", name: "パイオニア半導体", sector: "電気機器", basePrice: 6100, baseEps: 320, baseBps: 2900, volatility: 0.026, drift: 0.0005 },
  { symbol: "S1016", name: "サンライズ商事", sector: "小売", basePrice: 1340, baseEps: 85, baseBps: 1100, volatility: 0.014, drift: 0.0 },
  { symbol: "S1017", name: "エバーグリーン住建", sector: "不動産", basePrice: 990, baseEps: 60, baseBps: 950, volatility: 0.015, drift: -0.0001 },
  { symbol: "S1018", name: "ネクサス化学", sector: "医薬品", basePrice: 2870, baseEps: 190, baseBps: 2300, volatility: 0.018, drift: 0.0001 },
  { symbol: "S1019", name: "トゥモロー銀行", sector: "銀行", basePrice: 640, baseEps: 65, baseBps: 1100, volatility: 0.013, drift: -0.0001 },
  { symbol: "S1020", name: "ハーモニー自動車部品", sector: "自動車", basePrice: 1720, baseEps: 150, baseBps: 1500, volatility: 0.017, drift: 0.0001 },
  { symbol: "S1021", name: "クリスタル情報システム", sector: "情報・通信", basePrice: 3950, baseEps: 230, baseBps: 1800, volatility: 0.021, drift: 0.0003 },
  { symbol: "S1022", name: "レインボー食品工業", sector: "食品", basePrice: 1100, baseEps: 58, baseBps: 800, volatility: 0.011, drift: 0.0 },
  { symbol: "S1023", name: "アトラス機械工業", sector: "機械", basePrice: 2430, baseEps: 175, baseBps: 2000, volatility: 0.019, drift: 0.0001 },
  { symbol: "S1024", name: "ホライズン電子部品", sector: "電気機器", basePrice: 3680, baseEps: 240, baseBps: 2100, volatility: 0.02, drift: 0.0002 },
];

const TRADING_DAYS = 420; // roughly ~20 months of trading days
const FUNDAMENTAL_QUARTERS = 20; // 5 years of quarterly fundamentals

function nextTradingDate(from: Date): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  return d;
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function generatePrices(seed: number, basePrice: number, volatility: number, drift: number): PricePoint[] {
  const rand = mulberry32(seed);
  const prices: PricePoint[] = [];

  // Anchor the series so the last point lands on "today" (2026-08-28).
  const end = new Date("2026-08-28T00:00:00Z");
  let cursor = new Date(end);
  const dates: Date[] = [];
  while (dates.length < TRADING_DAYS) {
    dates.unshift(new Date(cursor));
    do {
      cursor.setDate(cursor.getDate() - 1);
    } while (cursor.getDay() === 0 || cursor.getDay() === 6);
  }

  let price = basePrice * (0.75 + rand() * 0.3);
  // Inject a handful of oversold dips so signal detection has something to find.
  const dipStarts = new Set<number>();
  const dipCount = 3 + Math.floor(rand() * 3);
  for (let i = 0; i < dipCount; i++) {
    dipStarts.add(40 + Math.floor(rand() * (TRADING_DAYS - 80)));
  }
  // For roughly 60% of symbols, land a dip near "today" so the dashboard has
  // a realistic mix of live buy signals to demo, not just historical ones.
  if (rand() > 0.4) {
    dipStarts.add(TRADING_DAYS - 6 - Math.floor(rand() * 6));
  }

  for (let i = 0; i < dates.length; i++) {
    const gaussLike = (rand() + rand() + rand() - 1.5) / 1.5; // approx normal-ish, [-1,1]
    let dailyReturn = drift + gaussLike * volatility;

    for (const dipStart of dipStarts) {
      const offset = i - dipStart;
      if (offset >= 0 && offset < 10) {
        dailyReturn -= 0.009; // sustained decline feeding RSI oversold + BB lower touch
      }
      if (offset >= 10 && offset < 18) {
        dailyReturn += 0.006; // rebound after the dip (feeds golden cross)
      }
    }

    price = Math.max(price * (1 + dailyReturn), 10);
    const open = price * (1 + (rand() - 0.5) * 0.006);
    const close = price;
    const high = Math.max(open, close) * (1 + rand() * 0.008);
    const low = Math.min(open, close) * (1 - rand() * 0.008);
    const volume = Math.round(200000 + rand() * 800000);

    prices.push({
      date: formatDate(dates[i]),
      open: Number(open.toFixed(1)),
      high: Number(high.toFixed(1)),
      low: Number(low.toFixed(1)),
      close: Number(close.toFixed(1)),
      volume,
    });
  }

  return prices;
}

function generateFundamentals(seed: number, baseEps: number, baseBps: number): FundamentalPoint[] {
  const rand = mulberry32(seed + 1);
  const points: FundamentalPoint[] = [];
  const end = new Date("2026-08-28T00:00:00Z");

  let eps = baseEps * (0.7 + rand() * 0.2);
  let bps = baseBps * (0.7 + rand() * 0.2);

  for (let q = FUNDAMENTAL_QUARTERS - 1; q >= 0; q--) {
    const d = new Date(end);
    d.setMonth(d.getMonth() - q * 3);
    eps = Math.max(eps * (1 + (rand() - 0.45) * 0.08), 1);
    bps = Math.max(bps * (1 + (rand() - 0.4) * 0.03), 1);
    points.push({
      date: formatDate(d),
      eps: Number(eps.toFixed(1)),
      bps: Number(bps.toFixed(1)),
    });
  }

  return points;
}

const cache = new Map<string, StockDataset>();

export function getStockDataset(symbol: string): StockDataset | null {
  if (cache.has(symbol)) return cache.get(symbol)!;

  const meta = STOCK_UNIVERSE.find((s) => s.symbol === symbol);
  if (!meta) return null;

  const seed = hashSeed(symbol);
  const prices = generatePrices(seed, meta.basePrice, meta.volatility, meta.drift);
  const fundamentals = generateFundamentals(seed, meta.baseEps, meta.baseBps);

  const dataset: StockDataset = {
    meta: { symbol: meta.symbol, name: meta.name, sector: meta.sector },
    prices,
    fundamentals,
  };
  cache.set(symbol, dataset);
  return dataset;
}

export function getAllStockDatasets(): StockDataset[] {
  return STOCK_UNIVERSE.map((s) => getStockDataset(s.symbol)!);
}
