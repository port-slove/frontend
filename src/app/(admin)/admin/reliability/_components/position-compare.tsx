import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

interface LatLon {
  lat: number;
  lon: number;
}

const EARTH_RADIUS_M = 6_371_000;
const METERS_PER_NM = 1852;
// 두 점 사이 거리를 상자 폭·높이의 이 비율 안에 그립니다.
const SPREAD = 0.5;
// 상자 비율 (Figma Map/위치 비교 500×220)
const ASPECT = 500 / 220;

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

function distanceMeters(a: LatLon, b: LatLon) {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

function formatDistance(meters: number) {
  const nm = meters / METERS_PER_NM;
  if (nm >= 0.1) return `${nm.toFixed(1)} NM`;
  return `${Math.round(meters)} m`;
}

/** 두 좌표의 상대 위치를 상자 안 백분율 좌표로 바꿉니다 (중점 기준 등거리 투영). */
function layout(from: LatLon, to: LatLon) {
  const midLat = toRad((from.lat + to.lat) / 2);
  const dx = toRad(to.lon - from.lon) * Math.cos(midLat); // 동쪽 +
  const dy = toRad(to.lat - from.lat); // 북쪽 +
  // 가로·세로 축척을 같게 맞추기 위해 세로 성분에 상자 비율을 곱합니다.
  const span = Math.max(Math.abs(dx), Math.abs(dy) * ASPECT);
  if (span === 0) return { from: { x: 50, y: 50 }, to: { x: 50, y: 50 } };
  const sx = (dx / span) * SPREAD * 50;
  const sy = ((dy * ASPECT) / span) * SPREAD * 50;
  return {
    from: { x: 50 - sx, y: 50 + sy },
    to: { x: 50 + sx, y: 50 - sy },
  };
}

function at(point: { x: number; y: number }): CSSProperties {
  return { left: `${point.x}%`, top: `${point.y}%` };
}

function Marker({
  point,
  label,
  dotClassName,
  labelClassName,
}: {
  point: { x: number; y: number };
  label: string;
  dotClassName: string;
  labelClassName: string;
}) {
  return (
    <div
      className="absolute flex -translate-x-1/2 -translate-y-1.75 flex-col items-center gap-1"
      style={at(point)}
    >
      <span className={cn("size-3.5 rounded-full border-2 border-white", dotClassName)} />
      <span
        className={cn(
          "rounded-sm border border-default bg-surface px-2 py-0.5 text-caption-md whitespace-nowrap",
          labelClassName,
        )}
      >
        {label}
      </span>
    </div>
  );
}

function Frame({ children, note }: { children?: ReactNode; note?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative h-55 overflow-hidden rounded-md bg-surface-muted">
        {/* 격자 배경: 실제 지도가 아니라 두 위치의 상대 거리를 나타냅니다 */}
        <svg aria-hidden className="absolute inset-0 size-full text-gray-200">
          <defs>
            <pattern id="position-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#position-grid)" />
        </svg>
        {children}
      </div>
      {note && <p className="text-caption-md text-tertiary">{note}</p>}
    </div>
  );
}

export interface PositionCompareProps {
  position: LatLon | null;
  prediction: LatLon | null;
  isPending?: boolean;
}

/**
 * Figma: Map/위치 비교. 디자인은 AIS·레이더 위치를 비교하지만 레이더 데이터가 없어
 * AIS 보고 위치와 AI 예측 다음 위치를 비교합니다.
 */
export function PositionCompare({ position, prediction, isPending = false }: PositionCompareProps) {
  if (isPending) {
    return (
      <Frame>
        <p className="absolute inset-0 flex items-center justify-center text-body-sm text-tertiary">
          위치를 불러오는 중...
        </p>
      </Frame>
    );
  }

  if (!position) {
    return (
      <Frame>
        <p className="absolute inset-0 flex items-center justify-center text-body-sm text-tertiary">
          최근 AIS 위치가 없어 위치를 비교할 수 없어요.
        </p>
      </Frame>
    );
  }

  if (!prediction) {
    return (
      <Frame note="AI 예측 위치가 없어 AIS 보고 위치만 표시합니다.">
        <Marker
          point={{ x: 50, y: 50 }}
          label="AIS 위치"
          dotClassName="bg-gray-900"
          labelClassName="text-primary"
        />
      </Frame>
    );
  }

  const { from, to } = layout(position, prediction);
  const gap = distanceMeters(position, prediction);

  return (
    <Frame note="축척은 두 위치의 거리에 맞춰 자동 조정됩니다. AI 예측 위치는 모델 추정값입니다.">
      <svg aria-hidden className="absolute inset-0 size-full text-error">
        <line
          x1={`${from.x}%`}
          y1={`${from.y}%`}
          x2={`${to.x}%`}
          y2={`${to.y}%`}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
      </svg>
      <Marker
        point={from}
        label="AIS 위치"
        dotClassName="bg-gray-900"
        labelClassName="text-primary"
      />
      <Marker
        point={to}
        label="AI 예측 위치"
        dotClassName="bg-warning"
        labelClassName="text-warning"
      />
      <span
        className="absolute -translate-x-1/2 -translate-y-full rounded-sm bg-error px-2 py-0.5 text-caption-md whitespace-nowrap text-on-brand"
        style={at({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 3 })}
      >
        {formatDistance(gap)}
      </span>
    </Frame>
  );
}
