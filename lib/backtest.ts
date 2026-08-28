import { computeIndicators } from "./indicators";
import { BacktestPoint, BacktestSummary, PricePoint } from "./types";

const FORWARD_WINDOWS = { d5: 5, d20: 20, d60: 60 } as const;

/**
 * Walks the full price history, flags every day a technical buy condition
 * would have fired (RSI oversold / golden cross / BB -2σ touch), and reports
 * what happened to the price afterwards — the "過去のシグナル発生ポイントと
 * その後の株価推移" backtest view from the design.
 */
export function backtestSignals(prices: PricePoint[]): BacktestSummary {
  const indicators = computeIndicators(prices);
  const points: BacktestPoint[] = [];

  for (let i = 0; i < indicators.length; i++) {
    const ind = indicators[i];
    const isSignal =
      (ind.rsi14 !== null && ind.rsi14 <= 30) ||
      ind.goldenCross ||
      (ind.bbLower !== null && ind.close <= ind.bbLower * 1.01);

    if (!isSignal) continue;

    points.push({
      date: ind.date,
      price: ind.close,
      forwardReturn5d: forwardReturn(prices, i, FORWARD_WINDOWS.d5),
      forwardReturn20d: forwardReturn(prices, i, FORWARD_WINDOWS.d20),
      forwardReturn60d: forwardReturn(prices, i, FORWARD_WINDOWS.d60),
    });
  }

  const dedupedPoints = dedupeConsecutive(points);

  return {
    signalCount: dedupedPoints.length,
    avgReturn5d: average(dedupedPoints.map((p) => p.forwardReturn5d)),
    avgReturn20d: average(dedupedPoints.map((p) => p.forwardReturn20d)),
    avgReturn60d: average(dedupedPoints.map((p) => p.forwardReturn60d)),
    winRate20d: winRate(dedupedPoints.map((p) => p.forwardReturn20d)),
    points: dedupedPoints,
  };
}

function forwardReturn(prices: PricePoint[], index: number, days: number): number | null {
  const targetIndex = index + days;
  if (targetIndex >= prices.length) return null;
  const base = prices[index].close;
  const future = prices[targetIndex].close;
  return Number((((future - base) / base) * 100).toFixed(2));
}

// Collapse runs of consecutive signal days (e.g. RSI stays <=30 for a week)
// into a single entry so the backtest isn't dominated by one dip.
function dedupeConsecutive(points: BacktestPoint[]): BacktestPoint[] {
  const result: BacktestPoint[] = [];
  let lastDate: string | null = null;
  for (const p of points) {
    if (lastDate) {
      const gapDays = (new Date(p.date).getTime() - new Date(lastDate).getTime()) / (1000 * 60 * 60 * 24);
      if (gapDays <= 7) {
        lastDate = p.date;
        continue;
      }
    }
    result.push(p);
    lastDate = p.date;
  }
  return result;
}

function average(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return Number((valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(2));
}

function winRate(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  const wins = valid.filter((v) => v > 0).length;
  return Number(((wins / valid.length) * 100).toFixed(1));
}
