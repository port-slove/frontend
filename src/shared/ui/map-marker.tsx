import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

export const MAP_MARKER_STATUSES = ["항해 중", "대기 예상", "묘박", "검증 필요"] as const;

export type MapMarkerStatus = (typeof MAP_MARKER_STATUSES)[number];

// lg: 16px(기존) · md: 12px(지도 관제) · sm: 10px(대시보드 지도) · xs: 8px(범례, 테두리 없음)
const sizeClass = {
  lg: {
    box: "size-6",
    dot: "size-4 border-2",
    square: "size-3 border-2",
  },
  md: {
    box: "size-4",
    dot: "size-3 border-2",
    square: "size-2.5 border-2",
  },
  sm: {
    box: "size-3.5",
    dot: "size-2.5 border-2",
    square: "size-2.5 border-2",
  },
  xs: { box: "size-2", dot: "size-2", square: "size-2" },
} as const;

export type MapMarkerSize = keyof typeof sizeClass;

const colorClass = {
  "항해 중": "bg-gray-900",
  "대기 예상": "bg-warning",
  묘박: "bg-gray-700",
  "검증 필요": "bg-error",
} as const satisfies Record<MapMarkerStatus, string>;

export interface MapMarkerProps extends ComponentProps<"div"> {
  status?: MapMarkerStatus;
  size?: MapMarkerSize;
}

export function MapMarker({
  status = "항해 중",
  size = "lg",
  className,
  ...props
}: MapMarkerProps) {
  const s = sizeClass[size];
  return (
    <div className={cn("flex shrink-0 items-center justify-center", s.box, className)} {...props}>
      {status !== "묘박" && (
        <span className={cn("rounded-full border-white", s.dot, colorClass[status])} />
      )}
      {status === "묘박" && (
        <span className={cn("rounded-xs border-white", s.square, colorClass[status])} />
      )}
    </div>
  );
}
