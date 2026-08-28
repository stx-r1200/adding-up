import { notFound } from "next/navigation";
import { getStockDataset } from "@/lib/mockData";
import { analyzeStock, generateAiComment } from "@/lib/signals";
import { backtestSignals } from "@/lib/backtest";
import PriceChart from "@/components/PriceChart";
import ScoreBadge from "@/components/ScoreBadge";

export const dynamic = "force-dynamic";

export default function StockDetailPage({ params }: { params: { symbol: string } }) {
  const dataset = getStockDataset(params.symbol);
  if (!dataset) notFound();

  const analysis = analyzeStock(dataset);
  const { signal, indicators, fundamentals } = analysis;
  const aiComment = generateAiComment(analysis);
  const backtest = backtestSignals(dataset.prices);
  const signalDates = new Set(backtest.points.map((p) => p.date));

  return (
    <div className="space-y-8">
      <section className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {dataset.meta.name}
            <span className="ml-2 text-base font-normal text-slate-400">{dataset.meta.symbol}</span>
          </h1>
          <p className="text-sm text-slate-500">{dataset.meta.sector}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-slate-900">{signal.price.toLocaleString()}円</div>
          <div className={`text-sm font-medium ${signal.changePct >= 0 ? "text-buy" : "text-warn"}`}>
            {signal.changePct >= 0 ? "+" : ""}
            {signal.changePct.toFixed(2)}%（前日比）
          </div>
        </div>
      </section>

      <section className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <ScoreBadge score={signal.score} />
        <div>
          <div className="text-sm font-semibold text-slate-900">
            {signal.isBuySignal ? "買い時シグナル検知中" : "買いシグナル未検知"}
          </div>
          <p className="mt-1 text-sm text-slate-600">{aiComment}</p>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">株価チャート＋シグナル発生位置</h2>
        <PriceChart indicators={indicators} signalDates={signalDates} />
        <p className="mt-2 text-xs text-slate-400">
          赤点は過去の買いシグナル（RSI売られすぎ／ゴールデンクロス／BB-2σ接触）の発生ポイントです。下部のブラシで期間を絞り込めます。
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">テクニカル指標</h3>
          <dl className="space-y-2 text-sm">
            <Row label="RSI(14)" value={indicators[indicators.length - 1].rsi14?.toFixed(1) ?? "—"} />
            <Row label="SMA25" value={indicators[indicators.length - 1].sma25?.toLocaleString() ?? "—"} />
            <Row label="SMA75" value={indicators[indicators.length - 1].sma75?.toLocaleString() ?? "—"} />
            <Row
              label="ボリンジャーバンド -2σ"
              value={indicators[indicators.length - 1].bbLower?.toLocaleString() ?? "—"}
            />
            <Row
              label="ボリンジャーバンド +2σ"
              value={indicators[indicators.length - 1].bbUpper?.toLocaleString() ?? "—"}
            />
          </dl>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">ファンダメンタルズ指標</h3>
          <dl className="space-y-2 text-sm">
            <Row label="PER（現在）" value={`${fundamentals.latest.per.toFixed(1)}倍`} />
            <Row label="PER（過去5年平均）" value={`${fundamentals.avgPer5y.toFixed(1)}倍`} />
            <Row label="PBR（現在）" value={`${fundamentals.latest.pbr.toFixed(2)}倍`} />
            <Row label="PBR（過去5年平均）" value={`${fundamentals.avgPbr5y.toFixed(2)}倍`} />
            <Row label="理論株価" value={`${fundamentals.theoreticalPrice.toFixed(0)}円`} />
            <Row
              label="理論株価との乖離率"
              value={`${fundamentals.deviationPct >= 0 ? "+" : ""}${fundamentals.deviationPct.toFixed(1)}%`}
              tone={fundamentals.deviationPct <= 0 ? "buy" : "warn"}
            />
          </dl>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          バックテスト（過去の買いシグナル発生後の株価推移）
        </h3>
        {backtest.signalCount === 0 ? (
          <p className="text-sm text-slate-500">過去データの範囲内で買いシグナルは検知されませんでした。</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <BacktestStat label="検知回数" value={`${backtest.signalCount}回`} />
            <BacktestStat label="5日後 平均騰落率" value={fmtPct(backtest.avgReturn5d)} />
            <BacktestStat label="20日後 平均騰落率" value={fmtPct(backtest.avgReturn20d)} />
            <BacktestStat label="20日後 勝率" value={backtest.winRate20d !== null ? `${backtest.winRate20d}%` : "—"} />
          </div>
        )}
      </section>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "buy" | "warn" }) {
  return (
    <div className="flex justify-between border-b border-slate-100 pb-2 last:border-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className={`font-medium tabular-nums ${tone === "buy" ? "text-buy" : tone === "warn" ? "text-warn" : "text-slate-900"}`}>
        {value}
      </dd>
    </div>
  );
}

function BacktestStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-bold text-slate-900">{value}</div>
    </div>
  );
}

function fmtPct(value: number | null): string {
  if (value === null) return "—";
  return `${value >= 0 ? "+" : ""}${value}%`;
}
