import { NextResponse } from "next/server";
import { getStockDataset } from "@/lib/mockData";
import { analyzeStock, generateAiComment } from "@/lib/signals";
import { backtestSignals } from "@/lib/backtest";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { symbol: string } }) {
  const dataset = getStockDataset(params.symbol);
  if (!dataset) {
    return NextResponse.json({ error: "銘柄が見つかりません" }, { status: 404 });
  }

  const analysis = analyzeStock(dataset);
  const aiComment = generateAiComment(analysis);
  const backtest = backtestSignals(dataset.prices);

  return NextResponse.json({
    meta: dataset.meta,
    prices: dataset.prices,
    indicators: analysis.indicators,
    signal: analysis.signal,
    fundamentals: analysis.fundamentals,
    aiComment,
    backtest,
  });
}
