import { IndicatorSeriesPoint, PricePoint } from "./types";

function sma(values: number[], index: number, period: number): number | null {
  if (index < period - 1) return null;
  let sum = 0;
  for (let i = index - period + 1; i <= index; i++) sum += values[i];
  return sum / period;
}

function rsi(values: number[], index: number, period = 14): number | null {
  if (index < period) return null;
  let gainSum = 0;
  let lossSum = 0;
  for (let i = index - period + 1; i <= index; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gainSum += diff;
    else lossSum -= diff;
  }
  const avgGain = gainSum / period;
  const avgLoss = lossSum / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

function stddev(values: number[], index: number, period: number, mean: number): number {
  let sumSq = 0;
  for (let i = index - period + 1; i <= index; i++) {
    sumSq += (values[i] - mean) ** 2;
  }
  return Math.sqrt(sumSq / period);
}

/**
 * Computes SMA(25/75), RSI(14), Bollinger Bands(20, 2σ) and golden/dead cross
 * flags for a price series, in a single pass.
 */
export function computeIndicators(prices: PricePoint[]): IndicatorSeriesPoint[] {
  const closes = prices.map((p) => p.close);
  const result: IndicatorSeriesPoint[] = [];

  let prevSma25: number | null = null;
  let prevSma75: number | null = null;

  for (let i = 0; i < prices.length; i++) {
    const sma25 = sma(closes, i, 25);
    const sma75 = sma(closes, i, 75);
    const rsi14 = rsi(closes, i, 14);

    const bbPeriod = 20;
    let bbMiddle: number | null = null;
    let bbUpper: number | null = null;
    let bbLower: number | null = null;
    if (i >= bbPeriod - 1) {
      bbMiddle = sma(closes, i, bbPeriod);
      const sd = stddev(closes, i, bbPeriod, bbMiddle!);
      bbUpper = bbMiddle! + 2 * sd;
      bbLower = bbMiddle! - 2 * sd;
    }

    let goldenCross = false;
    let deadCross = false;
    if (prevSma25 !== null && prevSma75 !== null && sma25 !== null && sma75 !== null) {
      if (prevSma25 <= prevSma75 && sma25 > sma75) goldenCross = true;
      if (prevSma25 >= prevSma75 && sma25 < sma75) deadCross = true;
    }

    result.push({
      date: prices[i].date,
      close: prices[i].close,
      sma25: sma25 !== null ? Number(sma25.toFixed(2)) : null,
      sma75: sma75 !== null ? Number(sma75.toFixed(2)) : null,
      rsi14: rsi14 !== null ? Number(rsi14.toFixed(2)) : null,
      bbMiddle: bbMiddle !== null ? Number(bbMiddle.toFixed(2)) : null,
      bbUpper: bbUpper !== null ? Number(bbUpper.toFixed(2)) : null,
      bbLower: bbLower !== null ? Number(bbLower.toFixed(2)) : null,
      goldenCross,
      deadCross,
    });

    prevSma25 = sma25;
    prevSma75 = sma75;
  }

  return result;
}
