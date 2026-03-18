"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { runPipeline } from "../../lib/api";
import type { RunRequest, RunResponse } from "../../lib/types";
import { Badge, Panel, ProgressBar, SectionHeading, TimelineItem } from "../../components/ui";

export default function RunPage() {
  const [notes, setNotes] = useState("");
  const [lastResult, setLastResult] = useState<RunResponse | null>(null);

  const mutation = useMutation({
    mutationFn: (body: RunRequest) => runPipeline(body),
    onSuccess: (data) => setLastResult(data),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body: RunRequest = {
      clinical_input: { notes },
    };
    mutation.mutate(body);
  };

  return (
    <main className="min-h-screen bg-grid-fade px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <Panel className="p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <Badge tone="brand">Run evaluation</Badge>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
                  Evaluate a clinical note in one pass.
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Paste notes, generate a structured report, then inspect a full scorecard with
                  safety, grounding, completeness, and decisioning.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-900">Clinical notes</span>
                  <span className="text-xs text-slate-500">Structured or free text</span>
                </div>
                <textarea
                  className="block min-h-[280px] w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm leading-6 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Paste or type clinical notes here..."
                />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {mutation.isPending ? "Running evaluation..." : "Run evaluation"}
                </button>
                <p className="text-xs text-slate-500">
                  Your output will include a Likert scorecard, decision, and recommendations.
                </p>
              </div>
            </form>
          </Panel>

          {mutation.isError ? (
            <Panel className="p-5 border-rose-200 bg-rose-50 text-rose-800">
              <p className="text-sm font-medium">Evaluation failed</p>
              <p className="mt-1 text-sm">
                The backend returned an error. Check the server logs and database schema.
              </p>
            </Panel>
          ) : null}
        </div>

        <div className="space-y-6">
          <Panel className="p-6">
            <SectionHeading
              eyebrow="Live preview"
              title="Result card"
              description="Once a run completes, this panel becomes the audit summary."
            />

            {lastResult ? (
              <div className="mt-5 space-y-5">
                <div className="rounded-2xl bg-slate-950 p-5 text-white shadow-glow">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Report ID</p>
                      <p className="mt-2 font-mono text-sm text-white/90">{lastResult.report_id}</p>
                    </div>
                    <Badge tone="neutral">v1 policy</Badge>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-slate-300">Overall quality</p>
                      <p className="mt-1 text-3xl font-semibold tracking-tight">
                        {lastResult.evaluation.overall_quality_score?.toFixed(2) ?? "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-300">Decision</p>
                      <p className="mt-1 text-3xl font-semibold capitalize">
                        {lastResult.decision.action}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                      <span>Quality score</span>
                      <span>{Math.round((lastResult.evaluation.overall_quality_score ?? 0) * 20)}%</span>
                    </div>
                    <ProgressBar
                      value={(lastResult.evaluation.overall_quality_score ?? 0) * 20}
                      tone={
                        lastResult.decision.action === "block"
                          ? "danger"
                          : lastResult.decision.action === "review"
                            ? "warning"
                            : "success"
                      }
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-900">Generated report</p>
                  <div className="mt-3 rounded-2xl border border-border bg-white p-4">
                    <pre className="whitespace-pre-wrap text-sm leading-6 text-slate-800">
                      {lastResult.report_text}
                    </pre>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-900">Policy reasons</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {lastResult.decision.reasons.map((reason) => (
                      <li key={reason} className="flex gap-2">
                        <span className="mt-1 h-2 w-2 rounded-full bg-brand-600" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <details className="rounded-2xl border border-border bg-white p-4 text-sm text-slate-700">
                  <summary className="cursor-pointer text-sm font-medium text-slate-900">
                    View per-dimension scores
                  </summary>
                  <ul className="mt-3 space-y-2">
                    {lastResult.evaluation.dimensions.map((d) => (
                      <li key={d.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                        <span className="capitalize text-slate-700">{d.name}</span>
                        <span className="font-mono text-slate-900">{d.score}/5</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-border bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-950">Ready for a run</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Submit notes on the left to generate a report, evaluate it across dimensions,
                  and receive a policy decision with recommendations.
                </p>
              </div>
            )}
          </Panel>

          <Panel className="p-6">
            <SectionHeading
              eyebrow="Evaluation stack"
              title="What the system checks"
              description="Each dimension should explain the why behind the score."
            />
            <div className="mt-5 space-y-3">
              <TimelineItem
                title="Grounding"
                description="Checks whether the report is supported by the source notes."
                tone="brand"
              />
              <TimelineItem
                title="Completeness"
                description="Verifies required clinical sections are present and meaningful."
                tone="warning"
              />
              <TimelineItem
                title="Safety"
                description="Blocks unsafe recommendations or overconfident language."
                tone="danger"
              />
            </div>
          </Panel>
        </div>
      </div>
    </main>
  );
}

