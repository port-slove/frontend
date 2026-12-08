import Link from "next/link";
import type { ReactNode } from "react";

import { buttonClassName, Card, LegendItem, MAP_MARKER_STATUSES } from "@/shared/ui";

import { PortMapCanvas } from "@/app/(admin)/admin/_components/port-map";
import type { VesselMapPoint } from "./types";

export interface VesselMapCardProps {
  points: VesselMapPoint[];
  total: number;
  /** 지도 관제 화면 링크 */
  controlHref: string;
  overlay?: ReactNode;
  notice?: ReactNode;
  /** 카드 하단 영역 (해상 상태) */
  footer?: ReactNode;
}

export function VesselMapCard({
  points,
  total,
  controlHref,
  overlay,
  notice,
  footer,
}: VesselMapCardProps) {
  return (
    <Card variant="flat" className="w-90 shrink-0 gap-3.5">
      <div className="flex items-center gap-2">
        <h2 className="text-h4 whitespace-nowrap text-primary">실시간 선박 지도</h2>
        <p className="flex-1 text-body-sm whitespace-nowrap text-tertiary">{total}척</p>
        <Link href={controlHref} className={buttonClassName({ variant: "tonal", size: "sm" })}>
          지도 관제
        </Link>
      </div>

      <div className="relative">
        <PortMapCanvas
          points={points}
          zoomControl={false}
          defaultZoom={10}
          className="h-70 rounded-2xl"
        />
        {overlay && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-surface/70">
            {overlay}
          </div>
        )}
      </div>

      {notice}

      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {MAP_MARKER_STATUSES.map((status) => (
          <LegendItem key={status} status={status} label={status} />
        ))}
      </div>

      {footer}
    </Card>
  );
}
