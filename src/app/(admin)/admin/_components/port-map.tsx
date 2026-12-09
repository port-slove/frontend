"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import type { MapMarkerProps } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

import type { MapBounds } from "./dashboard/mappers";
import type { VesselMapPoint } from "./dashboard/types";
import type { ConfidenceCircle } from "./port-map-leaflet";

const PortMapLeaflet = dynamic(
  () => import("./port-map-leaflet").then((mod) => mod.PortMapLeaflet),
  {
    ssr: false,
    loading: () => (
      <div className="flex size-full items-center justify-center bg-page text-caption-md text-tertiary">
        지도를 불러오는 중...
      </div>
    ),
  },
);

export const PORT_MAP = {
  center: [37.45, 126.58] as [number, number],
  bounds: { north: 37.55, south: 37.3, west: 126.21, east: 126.89 } satisfies MapBounds,
};

export interface PortMapCanvasProps {
  points: VesselMapPoint[];
  markerSize?: MapMarkerProps["size"];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  confidenceCircle?: ConfidenceCircle;
  zoomControl?: boolean;
  defaultZoom?: number;
  /** 지도 위에 겹쳐 그릴 추가 요소 */
  children?: ReactNode;
  className?: string;
}

export function PortMapCanvas({
  points,
  markerSize = "sm",
  selectedId,
  onSelect,
  confidenceCircle,
  zoomControl = true,
  defaultZoom = 11,
  children,
  className,
}: PortMapCanvasProps) {
  return (
    <div className={cn("relative isolate overflow-hidden bg-page", className)}>
      <PortMapLeaflet
        points={points}
        markerSize={markerSize}
        selectedId={selectedId}
        onSelect={onSelect}
        confidenceCircle={confidenceCircle}
        zoomControl={zoomControl}
        defaultZoom={defaultZoom}
        className="size-full"
      />
      {children}
    </div>
  );
}
