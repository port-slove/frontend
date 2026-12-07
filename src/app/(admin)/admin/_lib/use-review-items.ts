"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { aiAnalysisQueries } from "@/app/(admin)/admin/_api/ai-analysis";
import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { mvpQueries } from "@/app/(admin)/admin/_api/mvp";

import { buildReviewItems } from "./review";

const EMPTY_NAMES = new Map<number, string>();

export function useReviewItems() {
  const alertsQuery = useQuery(mvpQueries.alerts());
  const aiQuery = useQuery(aiAnalysisQueries.latest());
  const { data: ais } = useQuery(aisQueries.positions());

  const names = useMemo(() => (ais ? toShipNameMap(ais) : EMPTY_NAMES), [ais]);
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
