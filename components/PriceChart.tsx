"use client";

import {
  Brush,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { IndicatorSeriesPoint } from "@/lib/types";

interface Props {
  indicators: IndicatorSeriesPoint[];
  signalDates: Set<string>;
}

export default function PriceChart({ indicators, signalDates }: Props) {
  const data = indicators.map((p) => ({
    ...p,
    signalMarker: signalDates.has(p.date) ? p.close : null,
  }));

  return (
    <div className="h-96 w-full rounded-lg border border-slate-200 bg-white p-4">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11 }}
            minTickGap={40}
            tickFormatter={(d: string) => d.slice(0, 7)}
          />
          <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} width={60} />
          <Tooltip
            formatter={(value: number, name: string) => [
              typeof value === "number" ? value.toLocaleString() : value,
              LABELS[name] ?? name,
            ]}
            labelFormatter={(label) => label}
          />
          <Legend formatter={(name: string) => LABELS[name] ?? name} />
          <Line type="monotone" dataKey="close" stroke="#0f172a" dot={false} strokeWidth={1.5} name="close" />
          <Line type="monotone" dataKey="sma25" stroke="#2563eb" dot={false} strokeWidth={1} name="sma25" />
          <Line type="monotone" dataKey="sma75" stroke="#f59e0b" dot={false} strokeWidth={1} name="sma75" />
          <Line
            type="monotone"
            dataKey="bbUpper"
            stroke="#94a3b8"
            strokeDasharray="4 4"
            dot={false}
            strokeWidth={1}
            name="bbUpper"
          />
          <Line
            type="monotone"
            dataKey="bbLower"
            stroke="#94a3b8"
            strokeDasharray="4 4"
            dot={false}
            strokeWidth={1}
            name="bbLower"
          />
          <Line
            dataKey="signalMarker"
            stroke="none"
            dot={{ r: 4, fill: "#dc2626", strokeWidth: 0 }}
            connectNulls={false}
            name="signalMarker"
            isAnimationActive={false}
          />
          <Brush dataKey="date" height={24} stroke="#94a3b8" tickFormatter={(d: string) => d.slice(0, 7)} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

const LABELS: Record<string, string> = {
  close: "終値",
  sma25: "SMA25",
  sma75: "SMA75",
  bbUpper: "BB +2σ",
  bbLower: "BB -2σ",
  signalMarker: "買いシグナル発生",
};
