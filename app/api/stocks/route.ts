import { NextResponse } from "next/server";
import { getAllStockDatasets } from "@/lib/mockData";
import { analyzeStock } from "@/lib/signals";

export const dynamic = "force-dynamic";

export async function GET() {
  const signals = getAllStockDatasets()
    .map((dataset) => analyzeStock(dataset).signal)
    .sort((a, b) => b.score - a.score);

  const marketMomentum = {
    avgChangePct: Number(
      (signals.reduce((sum, s) => sum + s.changePct, 0) / signals.length).toFixed(2)
    ),
    advancers: signals.filter((s) => s.changePct > 0).length,
    decliners: signals.filter((s) => s.changePct < 0).length,
    buySignalCount: signals.filter((s) => s.isBuySignal).length,
  };

  return NextResponse.json({ signals, marketMomentum });
}
