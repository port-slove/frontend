"use client";

import { useCallback } from "react";

import { useLocalStorage } from "@/shared/lib/use-local-storage";

import type { ReviewItem } from "./review";

export const REVIEW_ACTIONS = {
  vts: "VTS 무선 확인 요청",
  radar: "레이더 위치로 대체",
  "false-alarm": "오탐 처리",
  "coast-guard": "해경 통보",
} as const;

export type ReviewActionId = keyof typeof REVIEW_ACTIONS;

export interface ReviewActionRecord {
  id: string;
  mmsi: number;
  vesselName: string;
  action: ReviewActionId;
  memo: string;
  actor: string;
  recordedAt: string;
}

const STORAGE_KEY = "popo.admin.review-actions";
const MAX_RECORDS = 200;
const EMPTY: ReviewActionRecord[] = [];

export function useReviewActions() {
  const [records, setRecords] = useLocalStorage(STORAGE_KEY, EMPTY);

  const addRecord = useCallback(
    (record: Omit<ReviewActionRecord, "id">) => {
      setRecords((prev) =>
        [{ ...record, id: `${record.mmsi}-${record.recordedAt}` }, ...prev].slice(0, MAX_RECORDS),
      );
    },
    [setRecords],
  );

  return { records, addRecord };
}

export function resolvingRecord(item: ReviewItem, records: ReviewActionRecord[]) {
  const since = Date.parse(item.latestAt);
  return records.find((r) => r.mmsi === item.mmsi && Date.parse(r.recordedAt) >= since);
}
