"use client";

import { useState } from "react";
import Link from "next/link";
import ScoreBadge from "@/components/ScoreBadge";
import { ScreenerCondition, StockSignal } from "@/lib/types";

type ScreenerResult = StockSignal & { rsi14: number | null; per: number; pbr: number; deviationPct: number };

const DEFAULT_CONDITION: ScreenerCondition = {
  rsiBelow: 30,
  perBelow: undefined,
  pbrBelow: undefined,
  requireGoldenCross: false,
  requireBollingerTouch: false,
  theoreticalDiscountBelow: undefined,
};

export default function ScreenerPage() {
  const [form, setForm] = useState({
    useRsi: true,
    rsiBelow: 30,
    usePer: true,
    perBelow: 15,
    usePbr: false,
    pbrBelow: 1.0,
    requireGoldenCross: false,
    requireBollingerTouch: false,
    useDiscount: false,
    theoreticalDiscountBelow: -10,
  });
  const [results, setResults] = useState<ScreenerResult[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function runScreener() {
    setLoading(true);
    const condition: ScreenerCondition = { ...DEFAULT_CONDITION };
    if (form.useRsi) condition.rsiBelow = form.rsiBelow;
    if (form.usePer) condition.perBelow = form.perBelow;
    if (form.usePbr) condition.pbrBelow = form.pbrBelow;
    if (form.requireGoldenCross) condition.requireGoldenCross = true;
    if (form.requireBollingerTouch) condition.requireBollingerTouch = true;
    if (form.useDiscount) condition.theoreticalDiscountBelow = form.theoreticalDiscountBelow;

    try {
      const res = await fetch("/api/screener", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(condition),
      });
      const data = await res.json();
      setResults(data.results);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">スクリーナー</h1>
        <p className="mt-1 text-sm text-slate-500">条件を指定してカスタム検索できます（例：RSI30以下 且つ PER15倍以下）。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
        <ConditionRow
          checked={form.useRsi}
          onCheck={(v) => setForm((f) => ({ ...f, useRsi: v }))}
          label="RSI(14) 以下"
        >
          <input
            type="number"
            className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
            value={form.rsiBelow}
            onChange={(e) => setForm((f) => ({ ...f, rsiBelow: Number(e.target.value) }))}
          />
        </ConditionRow>

        <ConditionRow
          checked={form.usePer}
          onCheck={(v) => setForm((f) => ({ ...f, usePer: v }))}
          label="PER 以下（倍）"
        >
          <input
            type="number"
            className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
            value={form.perBelow}
            onChange={(e) => setForm((f) => ({ ...f, perBelow: Number(e.target.value) }))}
          />
        </ConditionRow>

        <ConditionRow
          checked={form.usePbr}
          onCheck={(v) => setForm((f) => ({ ...f, usePbr: v }))}
          label="PBR 以下（倍）"
        >
          <input
            type="number"
            step="0.1"
            className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
            value={form.pbrBelow}
            onChange={(e) => setForm((f) => ({ ...f, pbrBelow: Number(e.target.value) }))}
          />
        </ConditionRow>

        <ConditionRow
          checked={form.useDiscount}
          onCheck={(v) => setForm((f) => ({ ...f, useDiscount: v }))}
          label="理論株価乖離率 以下（%）"
        >
          <input
            type="number"
            className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
            value={form.theoreticalDiscountBelow}
            onChange={(e) => setForm((f) => ({ ...f, theoreticalDiscountBelow: Number(e.target.value) }))}
          />
        </ConditionRow>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.requireGoldenCross}
            onChange={(e) => setForm((f) => ({ ...f, requireGoldenCross: e.target.checked }))}
          />
          直近5日以内にゴールデンクロス発生
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.requireBollingerTouch}
            onChange={(e) => setForm((f) => ({ ...f, requireBollingerTouch: e.target.checked }))}
          />
          ボリンジャーバンド -2σ 接触中
        </label>
      </div>

      <button
        onClick={runScreener}
        disabled={loading}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {loading ? "検索中..." : "検索する"}
      </button>

      {results !== null && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-2 text-sm text-slate-500">
            {results.length}件ヒットしました
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">スコア</th>
                <th className="px-4 py-3">銘柄</th>
                <th className="px-4 py-3 text-right">株価</th>
                <th className="px-4 py-3 text-right">RSI(14)</th>
                <th className="px-4 py-3 text-right">PER</th>
                <th className="px-4 py-3 text-right">PBR</th>
                <th className="px-4 py-3 text-right">理論株価乖離</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.symbol} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <ScoreBadge score={r.score} />
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/stocks/${r.symbol}`} className="font-medium text-slate-900 hover:underline">
                      {r.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.price.toLocaleString()}円</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.rsi14?.toFixed(1) ?? "—"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.per.toFixed(1)}倍</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.pbr.toFixed(2)}倍</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {r.deviationPct >= 0 ? "+" : ""}
                    {r.deviationPct.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ConditionRow({
  checked,
  onCheck,
  label,
  children,
}: {
  checked: boolean;
  onCheck: (v: boolean) => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center justify-between gap-2 text-sm">
      <span className="flex items-center gap-2">
        <input type="checkbox" checked={checked} onChange={(e) => onCheck(e.target.checked)} />
        {label}
      </span>
      {children}
    </label>
  );
}
