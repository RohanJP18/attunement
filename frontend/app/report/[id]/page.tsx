"use client";

import Link from "next/link";

import { Badge, Panel, ProgressBar, SectionHeading, TimelineItem } from "../../../components/ui";
import { useReport } from "../../../hooks/useReports";

type ReportPageProps = {
  params: { id: string };
};

export default function ReportDetailPage({ params }: ReportPageProps) {
  const reportId = params.id;
  const { data: report, isLoading } = useReport(reportId);

  const overall = report?.evaluation.overall_quality_score ?? 0;
  const riskTone =
    report?.decision.risk_level === "high"
      ? "danger"
      : report?.decision.risk_level === "medium"
        ? "warning"
        : "success";

  return (
    <main className="min-h-screen bg-grid-fade px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge tone="brand">Audit view</Badge>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              Report audit
            </h1>
            <p className="mt-2 text-sm text-slate-500">Full traceability for a single run</p>
          </div>
          <Link
            href="/history"
            className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-soft transition hover:-translate-y-0.5 hover:bg-slate-50"
          >
            Back to history
          </Link>
        </div>

        {isLoading ? (
          <Panel className="p-6 text-slate-500">Loading report...</Panel>
        ) : report ? (
          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <Panel className="p-6">
                <SectionHeading
                  eyebrow="Decision summary"
                  title="What happened to this run"
                  description="The top-line answer the reviewer needs before diving deeper."
                />
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-slate-950 p-5 text-white shadow-glow md:col-span-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-300">
                          Report ID
                        </p>
                        <p className="mt-2 font-mono text-sm text-white/90">{report.id}</p>
                      </div>
                      <Badge tone={riskTone}>{report.decision.risk_level}</Badge>
                    </div>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-sm text-slate-300">Overall quality</p>
                        <p className="mt-1 text-3xl font-semibold tracking-tight">
                          {overall.toFixed(2)}/5
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-300">Action</p>
                        <p className="mt-1 text-3xl font-semibold capitalize">
                          {report.decision.action}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                        <span>Quality score</span>
                        <span>{Math.round(overall * 20)}%</span>
                      </div>
                      <ProgressBar
                        value={overall * 20}
                        tone={
                          report.decision.action === "block"
                            ? "danger"
                            : report.decision.action === "review"
                              ? "warning"
                              : "success"
                        }
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-white p-5">
                    <p className="text-sm font-medium text-slate-900">Audit metadata</p>
                    <dl className="mt-4 space-y-4 text-sm">
                      <div>
                        <dt className="text-slate-500">Created</dt>
                        <dd className="mt-1 font-medium text-slate-950">
                          {new Date(report.created_at).toLocaleString()}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Policy</dt>
                        <dd className="mt-1 font-medium text-slate-950">
                          {report.decision.policy_version}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Recommendations</dt>
                        <dd className="mt-1 font-medium text-slate-950">
                          {report.recommendations.length}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </Panel>

              <Panel className="p-6">
                <SectionHeading
                  eyebrow="Source"
                  title="Generated report"
                  description="This is the model output that was evaluated."
                />
                <div className="mt-5 rounded-2xl border border-border bg-slate-50 p-5">
                  <pre className="whitespace-pre-wrap text-sm leading-6 text-slate-800">
                    {report.report_text}
                  </pre>
                </div>
              </Panel>

              <Panel className="p-6">
                <SectionHeading
                  eyebrow="Feedback"
                  title="Recommendations"
                  description="What the system suggests changing next."
                />
                <div className="mt-5 space-y-3">
                  {report.recommendations.length ? (
                    report.recommendations.map((item) => (
                      <div
                        key={`${item.title}-${item.category}`}
                        className="rounded-2xl border border-border bg-white p-4"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <p className="font-medium text-slate-950">{item.title}</p>
                          <Badge tone="neutral">{item.category}</Badge>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border bg-slate-50 p-4 text-sm text-slate-500">
                      No recommendations for this report.
                    </div>
                  )}
                </div>
              </Panel>
            </div>

            <div className="space-y-6">
              <Panel className="p-6">
                <SectionHeading
                  eyebrow="Evaluator stack"
                  title="Per-dimension scores"
                  description="Each score should be explainable on its own."
                />
                <div className="mt-5 space-y-3">
                  {report.evaluation.dimensions.map((dimension) => (
                    <div key={dimension.name} className="rounded-2xl border border-border p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-medium text-slate-950 capitalize">{dimension.name}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {dimension.flags.length
                              ? dimension.flags.join(" · ")
                              : "No failure flags"}
                          </p>
                        </div>
                        <Badge
                          tone={
                            dimension.score >= 4
                              ? "success"
                              : dimension.score >= 3
                                ? "warning"
                                : "danger"
                          }
                        >
                          {dimension.score}/5
                        </Badge>
                      </div>
                      <div className="mt-3">
                        <ProgressBar
                          value={(dimension.score / 5) * 100}
                          tone={
                            dimension.score >= 4
                              ? "success"
                              : dimension.score >= 3
                                ? "warning"
                                : "danger"
                          }
                        />
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        {dimension.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel className="p-6">
                <SectionHeading
                  eyebrow="Audit trail"
                  title="Sequence of operations"
                  description="Generate → Evaluate → Decide → Recommend"
                />
                <div className="mt-5 space-y-3">
                  <TimelineItem
                    title="Generation"
                    description="Clinical report was generated from the source notes."
                    tone="brand"
                  />
                  <TimelineItem
                    title="Evaluation"
                    description="All evaluator modules scored the report and produced explanations."
                    tone="warning"
                  />
                  <TimelineItem
                    title="Policy decision"
                    description={`The system chose to ${report.decision.action} this output.`}
                    tone="success"
                  />
                </div>
              </Panel>
            </div>
          </div>
        ) : (
          <Panel className="p-6 text-slate-500">Report not found.</Panel>
        )}
      </div>
    </main>
  );
}

