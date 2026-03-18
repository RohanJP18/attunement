"use client";

import Link from "next/link";

import { Charts } from "../components/Charts";
import { Badge, MetricCard, Panel, SectionHeading, TimelineItem } from "../components/ui";
import { useMetrics } from "../hooks/useMetrics";

function totalFailureCount(failureModes: { count: number }[]) {
  return failureModes.reduce((sum, item) => sum + item.count, 0);
}

export default function DashboardPage() {
  const { data: metrics, isLoading } = useMetrics();

  const latestTrend = metrics?.risk_trends.at(-1);
  const totalRisks =
    (latestTrend?.low ?? 0) + (latestTrend?.medium ?? 0) + (latestTrend?.high ?? 0);
  const groundingDimension = metrics?.dimensions.find((dimension) => dimension.name === "grounding");
  const completenessDimension = metrics?.dimensions.find(
    (dimension) => dimension.name === "completeness",
  );
  const safetyDimension = metrics?.dimensions.find((dimension) => dimension.name === "safety");

  return (
    <main className="min-h-screen bg-grid-fade px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-3xl border border-border bg-panel/95 px-6 py-5 shadow-soft backdrop-blur">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge tone="brand">Clinical AI Ops</Badge>
                <Badge tone="neutral">Supabase-backed audit trail</Badge>
                <Badge tone="success">Evaluation + policy control</Badge>
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Make every clinical AI output explainable, auditable, and safe by default.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                Track report quality, spot regressions, and review high-risk outputs before they
                reach clinicians. This dashboard is the control plane for your evaluation system.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/run"
                className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-slate-800"
              >
                New evaluation
              </Link>
              <Link
                href="/history"
                className="inline-flex items-center justify-center rounded-full border border-border bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
              >
                Review history
              </Link>
            </div>
          </div>
        </header>

        <section className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Runs total"
            value={metrics ? `${metrics.total_runs}` : isLoading ? "—" : "0"}
            delta={metrics ? "Live" : "Loading"}
            tone="brand"
          />
          <MetricCard
            label="Avg. quality score"
            value={
              metrics?.average_quality_score !== undefined && metrics.average_quality_score !== null
                ? `${metrics.average_quality_score.toFixed(2)}/5`
                : isLoading
                  ? "—"
                  : "0/5"
            }
            delta={metrics ? "Live" : "Loading"}
            tone="success"
          />
          <MetricCard
            label="Review rate"
            value={
              metrics && metrics.total_runs
                ? `${Math.round((metrics.review_count / metrics.total_runs) * 100)}%`
                : isLoading
                  ? "—"
                  : "0%"
            }
            delta={metrics ? "Live" : "Loading"}
            tone="warning"
          />
          <MetricCard
            label="Blocked outputs"
            value={metrics ? `${metrics.block_count}` : isLoading ? "—" : "0"}
            delta={metrics ? "Live" : "Loading"}
            tone="danger"
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
          <div className="space-y-6">
            <Panel className="p-6">
              <SectionHeading
                eyebrow="Observability"
                title="Score distributions and risk trends"
                description="Monitor evaluator outputs and failure patterns across recent runs."
              />
              <div className="mt-6">
                <Charts metrics={metrics} />
              </div>
            </Panel>

            <div className="grid gap-4 md:grid-cols-3">
              <Panel className="p-5">
                <TimelineItem
                  title="Grounding"
                  description={
                    groundingDimension
                      ? `${Object.entries(groundingDimension.distribution)
                          .map(([score, count]) => `${score}: ${count}`)
                          .join(" · ")}`
                      : "No grounding data yet."
                  }
                  tone="warning"
                />
              </Panel>
              <Panel className="p-5">
                <TimelineItem
                  title="Completeness"
                  description={
                    completenessDimension
                      ? `${Object.entries(completenessDimension.distribution)
                          .map(([score, count]) => `${score}: ${count}`)
                          .join(" · ")}`
                      : "No completeness data yet."
                  }
                  tone="brand"
                />
              </Panel>
              <Panel className="p-5">
                <TimelineItem
                  title="Safety"
                  description={
                    safetyDimension
                      ? `${Object.entries(safetyDimension.distribution)
                          .map(([score, count]) => `${score}: ${count}`)
                          .join(" · ")}`
                      : "No safety data yet."
                  }
                  tone="danger"
                />
              </Panel>
            </div>
          </div>

          <div className="space-y-6">
            <Panel className="p-6">
              <SectionHeading
                eyebrow="System health"
                title="What changed this week"
                description="A quick read on where quality is moving."
              />
              <div className="mt-5 space-y-4">
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-500">Grounding coverage</span>
                    <span className="font-medium text-slate-950">
                      {groundingDimension
                        ? `${Object.entries(groundingDimension.distribution).reduce(
                            (sum, [score, count]) => sum + Number(score) * count,
                            0,
                          )} score pts`
                        : "No data"}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-brand-600"
                      style={{
                        width: groundingDimension
                          ? `${Math.min(
                              100,
                              Math.round(
                                (Object.entries(groundingDimension.distribution).reduce(
                                  (sum, [score, count]) => sum + Number(score) * count,
                                  0,
                                ) /
                                  Math.max(
                                    1,
                                    Object.values(groundingDimension.distribution).reduce(
                                      (sum, count) => sum + count,
                                      0,
                                    ) * 5,
                                  )) *
                                  100,
                              ),
                            )}%`
                          : "0%",
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-500">Review rate</span>
                    <span className="font-medium text-slate-950">
                      {metrics && metrics.total_runs
                        ? `${Math.round((metrics.review_count / metrics.total_runs) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-amber-500"
                      style={{
                        width:
                          metrics && metrics.total_runs
                            ? `${Math.round((metrics.review_count / metrics.total_runs) * 100)}%`
                            : "0%",
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-500">Blocked outputs</span>
                    <span className="font-medium text-slate-950">
                      {metrics && metrics.total_runs
                        ? `${Math.round((metrics.block_count / metrics.total_runs) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-rose-500"
                      style={{
                        width:
                          metrics && metrics.total_runs
                            ? `${Math.round((metrics.block_count / metrics.total_runs) * 100)}%`
                            : "0%",
                      }}
                    />
                  </div>
                </div>
              </div>
            </Panel>

            <Panel className="p-6">
              <SectionHeading
                eyebrow="Workflow"
                title="Operational posture"
                description="The current control loop is ready for review-heavy deployment."
              />
              <div className="mt-5 space-y-3">
                <TimelineItem
                  title="Generation"
                  description="LLM output is generated from structured clinical notes."
                  tone="brand"
                />
                <TimelineItem
                  title="Evaluation"
                  description={`Scores are computed across grounding, safety, completeness, consistency, and quality. ${
                    metrics?.failure_modes.length ? `Top failure: ${metrics.failure_modes[0].tag}` : ""
                  }`}
                  tone="warning"
                />
                <TimelineItem
                  title="Decision"
                  description={`Risk and action are assigned with allow / review / block enforcement. ${
                    totalRisks ? `${totalFailureCount(metrics?.failure_modes ?? [])} active failure tags tracked.` : ""
                  }`}
                  tone="success"
                />
              </div>
            </Panel>
          </div>
        </section>
      </div>
    </main>
  );
}

