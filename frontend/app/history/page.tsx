"use client";

import Link from "next/link";

import { Badge, Panel, SectionHeading } from "../../components/ui";
import { useReports } from "../../hooks/useReports";

export default function HistoryPage() {
  const { data: reports, isLoading } = useReports();

  return (
    <main className="min-h-screen bg-grid-fade px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Badge tone="brand">Audit history</Badge>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">History</h1>
            <p className="mt-2 text-sm text-slate-500">Recent evaluated reports</p>
          </div>
          <Link
            href="/"
            className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-soft transition hover:-translate-y-0.5 hover:bg-slate-50"
          >
            Back to dashboard
          </Link>
        </div>

        <Panel className="overflow-hidden">
          <div className="border-b border-border px-6 py-5">
            <SectionHeading
              eyebrow="Records"
              title="Stored report runs"
              description="Each row is an auditable run saved in the backend."
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-6 py-4 font-medium">Report ID</th>
                  <th className="px-6 py-4 font-medium">Overall score</th>
                  <th className="px-6 py-4 font-medium">Risk</th>
                  <th className="px-6 py-4 font-medium">Action</th>
                  <th className="px-6 py-4 font-medium">Created</th>
                  <th className="px-6 py-4 font-medium">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td className="px-6 py-8 text-slate-500" colSpan={6}>
                      Loading reports...
                    </td>
                  </tr>
                ) : reports?.length ? (
                  reports.map((report) => (
                    <tr key={report.id} className="bg-white">
                      <td className="px-6 py-4 font-mono text-xs text-slate-900">{report.id}</td>
                      <td className="px-6 py-4 text-slate-700">
                        {report.overall_score?.toFixed(2) ?? "N/A"}
                      </td>
                      <td className="px-6 py-4 capitalize text-slate-700">
                        <Badge
                          tone={
                            report.risk_level === "high"
                              ? "danger"
                              : report.risk_level === "medium"
                                ? "warning"
                                : "success"
                          }
                        >
                          {report.risk_level ?? "unknown"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 capitalize text-slate-700">{report.action}</td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(report.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          href={`/report/${report.id}`}
                          className="font-medium text-brand-700 hover:text-brand-900 hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-8 text-slate-500" colSpan={6}>
                      No reports yet. Run your first evaluation to populate history.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </main>
  );
}

