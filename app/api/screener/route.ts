import { NextResponse } from "next/server";
import { getAllStockDatasets } from "@/lib/mockData";
import { analyzeStock } from "@/lib/signals";
import { ScreenerCondition } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let condition: ScreenerCondition = {};
  try {
    condition = await req.json();
  } catch {
    // no body -> no filters, return everything
  }

  const results = getAllStockDatasets()
    .map((dataset) => analyzeStock(dataset))
    .filter(({ signal, indicators, fundamentals }) => {
      const latestIndicator = indicators[indicators.length - 1];

      if (condition.rsiBelow !== undefined) {
        if (latestIndicator.rsi14 === null || latestIndicator.rsi14 > condition.rsiBelow) return false;
      }
      if (condition.perBelow !== undefined && fundamentals.latest.per > condition.perBelow) {
        return false;
      }
      if (condition.pbrBelow !== undefined && fundamentals.latest.pbr > condition.pbrBelow) {
        return false;
      }
      if (condition.requireGoldenCross) {
        const hasRecentCross = signal.reasons.some((r) => r.kind === "GOLDEN_CROSS");
        if (!hasRecentCross) return false;
      }
      if (condition.requireBollingerTouch) {
        const hasTouch = signal.reasons.some((r) => r.kind === "BB_LOWER_TOUCH");
        if (!hasTouch) return false;
      }
      if (condition.theoreticalDiscountBelow !== undefined) {
        if (fundamentals.deviationPct > condition.theoreticalDiscountBelow) return false;
      }
      return true;
    })
    .map(({ signal, fundamentals, indicators }) => ({
      ...signal,
      rsi14: indicators[indicators.length - 1].rsi14,
      per: Number(fundamentals.latest.per.toFixed(1)),
      pbr: Number(fundamentals.latest.pbr.toFixed(2)),
      deviationPct: Number(fundamentals.deviationPct.toFixed(1)),
    }))
    .sort((a, b) => b.score - a.score);

  return NextResponse.json({ results, count: results.length });
}
