import axios from "axios";

import type {
  MetricsResponse,
  ReportDetail,
  RunRequest,
  RunResponse,
  ReportSummary,
} from "./types";

const client = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api",
});

export async function runPipeline(body: RunRequest): Promise<RunResponse> {
  const res = await client.post<RunResponse>("/run", body);
  return res.data;
}

export async function listReports(): Promise<ReportSummary[]> {
  const res = await client.get<ReportSummary[]>("/reports");
  return res.data;
}

export async function getReport(reportId: string): Promise<ReportDetail> {
  const res = await client.get<ReportDetail>(`/reports/${reportId}`);
  return res.data;
}

export async function getMetrics(): Promise<MetricsResponse> {
  const res = await client.get<MetricsResponse>("/metrics");
  return res.data;
}

