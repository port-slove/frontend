"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { aiAnalysisQueries } from "@/app/(admin)/admin/_api/ai-analysis";
import { mvpQueries } from "@/app/(admin)/admin/_api/mvp";

import { buildReviewItems } from "./review";
import { useShipNames } from "./use-ship-names";

export function useReviewItems() {
  const alertsQuery = useQuery(mvpQueries.alerts());
  const aiQuery = useQuery(aiAnalysisQueries.latest());

  const names = useShipNames();
  const items = useMemo(
    () => buildReviewItems(alertsQuery.data?.alerts ?? [], aiQuery.data?.analyses ?? [], names),
    [alertsQuery.data, aiQuery.data, names],
  );

  return {
    items,
    names,
    isPending: alertsQuery.isPending || aiQuery.isPending,
    isError: alertsQuery.isError && aiQuery.isError,
    ruleError: alertsQuery.isError,
    aiError: aiQuery.isError,
    refetch: () => Promise.all([alertsQuery.refetch(), aiQuery.refetch()]),
  };
}
