import Image from "next/image";
import type { ReactNode } from "react";

import { MapMarker, type MapMarkerProps } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

import type { MapBounds } from "./dashboard/mappers";
import type { VesselMapPoint } from "./dashboard/types";

// TODO: 부산항 이미지입니다. bounds 범위(888×412 비율)의 인천항 지도로 교체해야 합니다.
export const PORT_MAP = {
  image: { src: "/images/admin/port-map-muted.png", alt: "인천항 주변 지도" },
  bounds: { north: 37.55, south: 37.3, west: 126.21, east: 126.89 } satisfies MapBounds,
};

export interface PortMapCanvasProps {
  points: VesselMapPoint[];
  markerSize?: MapMarkerProps["size"];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** 지도 좌표계(0~100%) 위에 그릴 추가 요소 */
  children?: ReactNode;
  className?: string;
}

/**
 * bounds 비율(888×412) 프레임을 컨테이너에 cover 로 채워서 그립니다.
 * 컨테이너 비율이 달라도 마커 위치(%)가 지도 이미지와 어긋나지 않습니다.
 */
export function PortMapCanvas({
  points,
  markerSize = "sm",
  selectedId,
  onSelect,
  children,
  className,
}: PortMapCanvasProps) {
  return (
    <div className={cn("relative overflow-hidden bg-page", className)}>
      <div className="absolute top-1/2 left-1/2 aspect-888/412 min-h-full min-w-full -translate-x-1/2 -translate-y-1/2">
        <Image
          src={PORT_MAP.image.src}
          alt={PORT_MAP.image.alt}
          fill
          sizes="100vw"
          loading="eager"
          className="object-cover"
        />
        {points.map((point) => {
          const active = point.highlighted || point.id === selectedId;
          const style = { left: `${point.x}%`, top: `${point.y}%` };
          const markerClass = cn(
            active && "z-10 scale-150 rounded-full ring-2 ring-brand ring-offset-1",
          );
          if (!onSelect) {
            return (
              <MapMarker
                key={point.id}
                status={point.status}
                size={markerSize}
                title={`MMSI ${point.id}`}
                className={cn("absolute -translate-x-1/2 -translate-y-1/2", markerClass)}
                style={style}
              />
            );
          }
          return (
            <button
              key={point.id}
              type="button"
              aria-label={`MMSI ${point.id} 선택`}
              aria-pressed={point.id === selectedId}
              onClick={() => onSelect(point.id)}
              className={cn(
                "absolute flex -translate-x-1/2 -translate-y-1/2 rounded-full p-1",
                "focus-visible:outline-2 focus-visible:outline-brand",
                active && "z-10",
              )}
              style={style}
            >
              <MapMarker status={point.status} size={markerSize} className={markerClass} />
            </button>
          );
        })}
        {children}
      </div>
    </div>
  );
}
