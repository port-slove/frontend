import Link from "next/link";

import {
  AlertIcon,
  ArrowRightIcon,
  Banner,
  buttonClassName,
  Card,
  Chip,
  CollapseIcon,
  MapIcon,
  PropertyRow,
  StatTile,
} from "@/shared/ui";

import type { VesselDetail } from "./types";

export interface VesselDetailPanelProps {
  detail: VesselDetail;
  onClose: () => void;
  onShowOnMap: () => void;
}

export function VesselDetailPanel({ detail, onClose, onShowOnMap }: VesselDetailPanelProps) {
  return (
    <Card variant="outlined" className="w-100 shrink-0 gap-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-1 whitespace-nowrap">
          <p className="text-h3 text-primary">{detail.name}</p>
          <p className="text-caption-md text-secondary">{detail.identifiers}</p>
        </div>
        <button
          type="button"
          aria-label="상세 닫기"
          onClick={onClose}
          className="flex size-6 shrink-0 items-center justify-center rounded-lg text-primary"
        >
          <CollapseIcon />
        </button>
      </div>

      {detail.warning && (
        <Banner
          tone="error"
          icon={<AlertIcon />}
          title={detail.warning.title}
          description={detail.warning.description}
        />
      )}

      <div className="flex gap-3">
        <StatTile
          label="신뢰도"
          value={detail.trust.value}
          unit="점"
          tone={detail.trust.tone}
          progress={detail.trust.progress}
          className="flex-1"
        />
        <StatTile
          label="속도 (SOG)"
          value={detail.sog.value}
          unit="kn"
          progress={detail.sog.progress}
          className="flex-1"
        />
      </div>

      <section className="flex flex-col gap-2.5">
        <h4 className="text-h4 text-primary">제원</h4>
        {detail.specs.map((spec) => (
          <PropertyRow key={spec.label} label={spec.label} value={spec.value} />
        ))}
      </section>

      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-h4 text-primary">AI 항적 판정</h4>
          {detail.ai && <Chip tone={detail.ai.tone}>{detail.ai.label}</Chip>}
        </div>
        {detail.ai ? (
          <>
            <p className="text-body-sm text-secondary">{detail.ai.reason}</p>
            <PropertyRow label="판정 시각" value={detail.ai.computedAt} />
          </>
        ) : (
          <p className="text-body-sm text-tertiary">AI 판정 결과가 아직 없어요.</p>
        )}
      </section>

      <div className="flex gap-2">
        {detail.tags.map((tag) => (
          <Chip key={tag.label} tone={tag.tone}>
            {tag.label}
          </Chip>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onShowOnMap}
          className={buttonClassName({ variant: "outline", size: "md", className: "flex-1" })}
        >
          지도에서 보기
          <MapIcon />
        </button>
        <Link
          href={`/admin/reliability?mmsi=${detail.id}`}
          className={buttonClassName({ size: "md", className: "flex-1 shadow-none" })}
        >
          신뢰도 검사
          <ArrowRightIcon />
        </Link>
      </div>
    </Card>
  );
}
