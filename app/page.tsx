import Link from "next/link";
import { getAllStockDatasets } from "@/lib/mockData";
import { analyzeStock } from "@/lib/signals";
import ScoreBadge from "@/components/ScoreBadge";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const signals = getAllStockDatasets()
    .map((dataset) => analyzeStock(dataset).signal)
    .sort((a, b) => b.score - a.score);

  const buySignals = signals.filter((s) => s.isBuySignal);
  const avgChangePct = signals.reduce((sum, s) => sum + s.changePct, 0) / signals.length;
  const advancers = signals.filter((s) => s.changePct > 0).length;
  const decliners = signals.filter((s) => s.changePct < 0).length;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-xl font-bold text-slate-900">ダッシュボード</h1>
        <p className="mt-1 text-sm text-slate-500">
          {signals[0]?.date ?? ""} 時点の判定結果です。
        </p>
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="本日の買い時候補" value={`${buySignals.length}銘柄`} tone="buy" />
        <StatCard
          label="市場平均騰落率"
          value={`${avgChangePct >= 0 ? "+" : ""}${avgChangePct.toFixed(2)}%`}
          tone={avgChangePct >= 0 ? "buy" : "warn"}
        />
        <StatCard label="値上がり銘柄数" value={`${advancers}銘柄`} tone="buy" />
        <StatCard label="値下がり銘柄数" value={`${decliners}銘柄`} tone="warn" />
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          本日の「買い時」銘柄リスト（スコア順）
        </h2>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">スコア</th>
                <th className="px-4 py-3">銘柄</th>
                <th className="px-4 py-3">業種</th>
                <th className="px-4 py-3 text-right">株価</th>
                <th className="px-4 py-3 text-right">前日比</th>
                <th className="px-4 py-3">検知シグナル</th>
              </tr>
            </thead>
            <tbody>
              {signals.map((s) => (
                <tr key={s.symbol} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <ScoreBadge score={s.score} />
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/stocks/${s.symbol}`} className="font-medium text-slate-900 hover:underline">
                      {s.name}
                    </Link>
                    <div className="text-xs text-slate-400">{s.symbol}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{s.sector}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{s.price.toLocaleString()}円</td>
                  <td
                    className={`px-4 py-3 text-right tabular-nums ${
                      s.changePct >= 0 ? "text-buy" : "text-warn"
                    }`}
                  >
                    {s.changePct >= 0 ? "+" : ""}
                    {s.changePct.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {s.reasons.length === 0 ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        s.reasons.map((r) => (
                          <span
                            key={r.kind}
                            className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600"
                          >
                            {r.label}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "buy" | "warn";
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`mt-1 text-xl font-bold ${tone === "buy" ? "text-buy" : "text-warn"}`}>
        {value}
      </div>
    </div>
  );
}
