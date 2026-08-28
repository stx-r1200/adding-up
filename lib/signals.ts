import { analyzeFundamentals } from "./fundamentals";
import { computeIndicators } from "./indicators";
import { StockDataset, SignalReason, StockSignal } from "./types";

export const BUY_SIGNAL_THRESHOLD = 50;
const GOLDEN_CROSS_LOOKBACK_DAYS = 5;

export interface StockAnalysis {
  signal: StockSignal;
  indicators: ReturnType<typeof computeIndicators>;
  fundamentals: ReturnType<typeof analyzeFundamentals>;
}

/**
 * Combines the latest technical + fundamental readings for one stock into a
 * weighted buy-score with human-readable reasons, mirroring the design's
 * "テクニカル分析 + ファンダメンタルズ分析" composite judgement.
 */
export function analyzeStock(dataset: StockDataset): StockAnalysis {
  const indicators = computeIndicators(dataset.prices);
  const latestIndicator = indicators[indicators.length - 1];
  const prevClose = dataset.prices[dataset.prices.length - 2]?.close ?? latestIndicator.close;
  const currentPrice = latestIndicator.close;

  const fundamentals = analyzeFundamentals(dataset.fundamentals, dataset.prices, currentPrice);

  const reasons: SignalReason[] = [];

  if (latestIndicator.rsi14 !== null && latestIndicator.rsi14 <= 30) {
    reasons.push({
      kind: "RSI_OVERSOLD",
      label: "RSI売られすぎ",
      detail: `RSI(14)が${latestIndicator.rsi14.toFixed(1)}で売られすぎ水準（30以下）です。`,
      points: 25,
    });
  }

  const recentGoldenCrossIndex = findRecentCross(indicators, "goldenCross", GOLDEN_CROSS_LOOKBACK_DAYS);
  if (recentGoldenCrossIndex !== -1) {
    const daysAgo = indicators.length - 1 - recentGoldenCrossIndex;
    reasons.push({
      kind: "GOLDEN_CROSS",
      label: "ゴールデンクロス",
      detail:
        daysAgo === 0
          ? "本日、25日移動平均線が75日移動平均線を上抜けるゴールデンクロスが発生しました。"
          : `${daysAgo}日前に25日移動平均線が75日移動平均線を上抜けるゴールデンクロスが発生しました。`,
      points: 25,
    });
  }

  if (latestIndicator.bbLower !== null && currentPrice <= latestIndicator.bbLower * 1.01) {
    reasons.push({
      kind: "BB_LOWER_TOUCH",
      label: "ボリンジャーバンド-2σ接触",
      detail: `株価がボリンジャーバンド-2σ（${latestIndicator.bbLower.toFixed(0)}円）に接触・割り込んでいます。`,
      points: 20,
    });
  }

  if (fundamentals.perUndervalued) {
    reasons.push({
      kind: "PER_UNDERVALUED",
      label: "PER割安",
      detail: `PER${fundamentals.latest.per.toFixed(1)}倍は過去5年平均（${fundamentals.avgPer5y.toFixed(1)}倍）を下回っています。`,
      points: 15,
    });
  }

  if (fundamentals.pbrUndervalued) {
    reasons.push({
      kind: "PBR_UNDERVALUED",
      label: "PBR割安",
      detail: `PBR${fundamentals.latest.pbr.toFixed(2)}倍は過去5年平均（${fundamentals.avgPbr5y.toFixed(2)}倍）を下回っています。`,
      points: 10,
    });
  }

  if (fundamentals.deviationPct <= -15) {
    reasons.push({
      kind: "THEORETICAL_DISCOUNT",
      label: "理論株価乖離",
      detail: `理論株価（約${fundamentals.theoreticalPrice.toFixed(0)}円）に対し${Math.abs(fundamentals.deviationPct).toFixed(1)}%割安な水準です。`,
      points: 20,
    });
  }

  const score = Math.min(
    100,
    reasons.reduce((sum, r) => sum + r.points, 0)
  );

  const changePct = ((currentPrice - prevClose) / prevClose) * 100;

  const signal: StockSignal = {
    symbol: dataset.meta.symbol,
    name: dataset.meta.name,
    sector: dataset.meta.sector,
    date: latestIndicator.date,
    price: currentPrice,
    changePct,
    score,
    reasons,
    isBuySignal: score >= BUY_SIGNAL_THRESHOLD,
  };

  return { signal, indicators, fundamentals };
}

function findRecentCross(
  indicators: ReturnType<typeof computeIndicators>,
  field: "goldenCross" | "deadCross",
  lookbackDays: number
): number {
  const start = Math.max(0, indicators.length - 1 - lookbackDays);
  for (let i = indicators.length - 1; i >= start; i--) {
    if (indicators[i][field]) return i;
  }
  return -1;
}

/** Rule-based Japanese summary standing in for the design's "AI判定コメント". */
export function generateAiComment(analysis: StockAnalysis): string {
  const { signal, fundamentals } = analysis;

  if (signal.reasons.length === 0) {
    return `${signal.name}は現時点で明確な買いシグナルは検知されていません。RSIや移動平均線、割安指標を継続的に監視します。`;
  }

  const reasonText = signal.reasons.map((r) => r.label).join("・");
  const verdict = signal.isBuySignal ? "買い時シグナルとして検知" : "一部条件が該当（監視継続）";

  const valuation =
    fundamentals.deviationPct <= 0
      ? `理論株価に対し${Math.abs(fundamentals.deviationPct).toFixed(1)}%割安`
      : `理論株価に対し${fundamentals.deviationPct.toFixed(1)}%割高`;

  return `${signal.name}（スコア${signal.score}点）は${reasonText}が該当し、${verdict}しています。バリュエーションは${valuation}の水準です。`;
}
