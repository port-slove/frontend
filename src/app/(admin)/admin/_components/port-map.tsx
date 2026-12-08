"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

import type { VesselMapPoint } from "./dashboard/types";

export const PORT_MAP = {
  name: "인천항",
  /** 내항·신항과 남서쪽 입항 항로가 함께 보이는 위치 */
  center: { longitude: 126.55, latitude: 37.4 },
} as const;

export interface PortMapProps {
  points: VesselMapPoint[];
  /** md: 지도 관제(12px) · sm: 대시보드 카드(10px) */
  markerSize?: "sm" | "md";
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** false 면 이동·확대를 막습니다 (대시보드 카드) */
  interactive?: boolean;
  zoom?: number;
  /** 지도 안에 그릴 요소. `react-map-gl/maplibre`의 `Marker`를 씁니다. */
  children?: ReactNode;
  className?: string;
}

// maplibre-gl 은 브라우저(WebGL) 전용이라 서버 렌더링에서 뺍니다.
const PortMapGl = dynamic(() => import("./port-map-gl").then((mod) => mod.PortMapGl), {
  ssr: false,
  loading: () => <div className="size-full bg-page" />,
});

export function PortMap({ className, ...props }: PortMapProps) {
  return (
    <div className={cn("relative overflow-hidden bg-page", className)}>
      <PortMapGl {...props} />
    </div>
  );
}
