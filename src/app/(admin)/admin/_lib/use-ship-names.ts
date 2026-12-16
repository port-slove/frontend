"use client";

import { useQuery } from "@tanstack/react-query";

import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";

const EMPTY_NAMES = new Map<number, string>();

export function useShipNames() {
  const { data } = useQuery({ ...aisQueries.positions(), select: toShipNameMap });
  return data ?? EMPTY_NAMES;
}
