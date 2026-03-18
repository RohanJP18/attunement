"use client";

import { useQuery } from "@tanstack/react-query";

import { getReport, listReports } from "../lib/api";

export function useReports() {
  return useQuery({
    queryKey: ["reports"],
    queryFn: listReports,
  });
}

export function useReport(reportId: string) {
  return useQuery({
    queryKey: ["report", reportId],
    queryFn: () => getReport(reportId),
    enabled: Boolean(reportId),
  });
}

