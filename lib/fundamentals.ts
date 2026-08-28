import { FundamentalPoint, PricePoint } from "./types";

export interface FundamentalSnapshot {
  date: string;
  eps: number;
  bps: number;
  per: number;
  pbr: number;
}

export interface FundamentalAnalysis {
  latest: FundamentalSnapshot;
  avgPer5y: number;
  avgPbr5y: number;
  theoreticalPrice: number;
  deviationPct: number; // (currentPrice - theoretical) / theoretical * 100
  perUndervalued: boolean;
  pbrUndervalued: boolean;
}

function findPriceOnOrBefore(prices: PricePoint[], date: string): number | null {
  let match: number | null = null;
  for (const p of prices) {
    if (p.date <= date) match = p.close;
    else break;
  }
  return match;
}

/**
 * Pairs each quarterly fundamental point with the price on/just-before that
 * date to build a PER/PBR history, then compares the latest snapshot against
 * the 5-year average and a simple blended theoretical price.
 */
export function analyzeFundamentals(
  fundamentals: FundamentalPoint[],
  prices: PricePoint[],
  currentPrice: number
): FundamentalAnalysis {
  const snapshots: FundamentalSnapshot[] = fundamentals
    .map((f) => {
      const price = findPriceOnOrBefore(prices, f.date);
      if (price === null || f.eps <= 0 || f.bps <= 0) return null;
      return {
        date: f.date,
        eps: f.eps,
        bps: f.bps,
        per: price / f.eps,
        pbr: price / f.bps,
      };
    })
    .filter((x): x is FundamentalSnapshot => x !== null);

  const latestFundamental = fundamentals[fundamentals.length - 1];
  const latest: FundamentalSnapshot = {
    date: latestFundamental.date,
    eps: latestFundamental.eps,
    bps: latestFundamental.bps,
    per: currentPrice / latestFundamental.eps,
    pbr: currentPrice / latestFundamental.bps,
  };

  const avgPer5y = average(snapshots.map((s) => s.per));
  const avgPbr5y = average(snapshots.map((s) => s.pbr));

  const theoreticalByPer = avgPer5y * latestFundamental.eps;
  const theoreticalByPbr = avgPbr5y * latestFundamental.bps;
  const theoreticalPrice = (theoreticalByPer + theoreticalByPbr) / 2;

  const deviationPct = ((currentPrice - theoreticalPrice) / theoreticalPrice) * 100;

  return {
    latest,
    avgPer5y,
    avgPbr5y,
    theoreticalPrice,
    deviationPct,
    perUndervalued: latest.per < avgPer5y * 0.85,
    pbrUndervalued: latest.pbr < avgPbr5y * 0.85,
  };
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}
