"use client";

import {
  BarChart,
  Bar,
  CartesianGrid,
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { Badge, Panel, ProgressBar } from "./ui";
import type { MetricsResponse } from "../lib/types";

function scoreToAverage(distribution: Record<string, number>) {
  const entries = Object.entries(distribution);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  if (!total) {
    return 0;
  }
  const weighted = entries.reduce((sum, [score, count]) => sum + Number(score) * count, 0);
  return weighted / total;
}

export function Charts({ metrics }: { metrics?: MetricsResponse | null }) {
  const scoreData =
    metrics?.dimensions.map((dimension) => ({
      name: dimension.name,
      score: Number(scoreToAverage(dimension.distribution).toFixed(2)),
    })) ?? [];
  const trendData =
    metrics?.risk_trends.map((point) => ({
      date: point.timestamp,
      low: point.low,
      medium: point.medium,
      high: point.high,
    })) ?? [];
  const failureModes = metrics?.failure_modes ?? [];
  const latestTrend = metrics?.risk_trends.at(-1);
  const latestTotal =
    (latestTrend?.low ?? 0) + (latestTrend?.medium ?? 0) + (latestTrend?.high ?? 0);

  return (
    <div className="grid gap-5 xl:grid-cols-[1.3fr_0.9fr]">
      <Panel className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-950">Score distribution</p>
            <p className="text-sm text-slate-500">Average evaluator scores across recent runs</p>
          </div>
          <Badge tone="brand">Live</Badge>
        </div>
        <div className="h-[320px]">
          {scoreData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#475569", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 5]}
                  tick={{ fill: "#475569", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Bar dataKey="score" fill="#2955f0" radius={[10, 10, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border bg-slate-50 text-sm text-slate-500">
              No metric data yet.
            </div>
          )}
        </div>
      </Panel>

      <Panel className="p-5">
        <div className="mb-4">
          <p className="text-sm font-medium text-slate-950">Risk trend</p>
          <p className="text-sm text-slate-500">Weekly low / medium / high risk distribution</p>
        </div>
        <div className="h-[320px]">
          {trendData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#475569", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fill: "#475569", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="low" stroke="#16a34a" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="medium" stroke="#d97706" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="high" stroke="#dc2626" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border bg-slate-50 text-sm text-slate-500">
              No risk trend data yet.
            </div>
          )}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-emerald-50 p-3">
            <p className="text-xs font-medium text-emerald-700">Low risk</p>
            <p className="mt-1 text-lg font-semibold text-emerald-950">{latestTrend?.low ?? 0}</p>
            <ProgressBar
              value={latestTotal ? Math.round(((latestTrend?.low ?? 0) / latestTotal) * 100) : 0}
              tone="success"
            />
          </div>
          <div className="rounded-2xl bg-amber-50 p-3">
            <p className="text-xs font-medium text-amber-700">Review</p>
            <p className="mt-1 text-lg font-semibold text-amber-950">{latestTrend?.medium ?? 0}</p>
            <ProgressBar value={latestTotal ? Math.round(((latestTrend?.medium ?? 0) / latestTotal) * 100) : 0} tone="warning" />
          </div>
          <div className="rounded-2xl bg-rose-50 p-3">
            <p className="text-xs font-medium text-rose-700">Blocked</p>
            <p className="mt-1 text-lg font-semibold text-rose-950">{latestTrend?.high ?? 0}</p>
            <ProgressBar value={latestTotal ? Math.round(((latestTrend?.high ?? 0) / latestTotal) * 100) : 0} tone="danger" />
          </div>
        </div>
      </Panel>
    </div>
  );
}

