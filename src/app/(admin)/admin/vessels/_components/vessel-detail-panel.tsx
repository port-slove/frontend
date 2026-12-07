import Link from "next/link";

import { cn } from "@/shared/lib/cn";
import { AlertIcon, Button, buttonClassName, Card, CollapseIcon, PropertyRow } from "@/shared/ui";

import { StatusLabel } from "./status-label";
import { scoreTextClass, toneTextClass } from "./tone";
import type { VesselDetail } from "./types";

export interface VesselDetailPanelProps {
  detail: VesselDetail;
  onClose: () => void;
  onShowOnMap: () => void;
}

function Stat({
  label,
  value,
  unit,
  valueClassName,
}: {
  label: string;
  value: string;
  unit: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex flex-1 flex-col gap-0.5">
      <p className="text-caption-md text-secondary">{label}</p>
      <p className="flex items-end gap-1">
        <span className={cn("text-h1 text-primary", valueClassName)}>{value}</span>
        <span className="pb-1 text-body-sm text-secondary">{unit}</span>
      </p>
    </div>
  );
}

export function VesselDetailPanel({ detail, onClose, onShowOnMap }: VesselDetailPanelProps) {
  return (
    <Card variant="flat" className="w-95 shrink-0 gap-0 shadow-xs">
      <div className="flex items-start justify-between gap-2 px-5 pt-5 pb-4">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="truncate text-h3 text-primary">{detail.name}</p>
          <p className="text-caption-md text-tertiary">{detail.identifiers}</p>
        </div>
        <button
          type="button"
          aria-label="상세 닫기"
          onClick={onClose}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-tertiary hover:bg-page hover:text-primary [&_svg]:size-4"
        >
          <CollapseIcon />
        </button>
      </div>

      {detail.warning && (
        <div className="px-5 pb-4">
          <div className="flex gap-2.5 rounded-md bg-error-subtle p-3">
            <AlertIcon className="mt-0.5 size-4 shrink-0 text-error" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="flex flex-wrap gap-x-3 text-label-md text-error">
                {detail.warning.titles.map((title) => (
                  <span key={title}>{title}</span>
                ))}
              </p>
              <p className="text-caption-md text-secondary">{detail.warning.description}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-6 px-5 pb-5">
        <Stat
          label="신뢰도"
          value={detail.trust.value}
          unit="점"
          valueClassName={scoreTextClass(detail.trust.tone)}
        />
        <Stat label="속도 (SOG)" value={detail.sog.value} unit="kn" />
      </div>

      <section className="flex flex-col gap-1 border-t border-default px-5 pt-4 pb-2">
        <h3 className="text-caption-md text-tertiary">제원</h3>
        {detail.specs.map((spec) => (
          <PropertyRow key={spec.label} label={spec.label} value={spec.value} />
        ))}
        <div className="flex gap-1.5 pt-2">
          {detail.tags.map((tag) => (
            <span key={tag.label} className={cn("text-caption-md", toneTextClass[tag.tone])}>
              {tag.label}
            </span>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2 border-t border-default px-5 py-4">
        <div className="flex items-center justify-between">
          <h3 className="text-caption-md text-tertiary">AI 항적 판정</h3>
          {detail.ai && <StatusLabel label={detail.ai.label} tone={detail.ai.tone} />}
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

      <div className="mt-auto flex gap-2 px-5 pb-5">
        <Button variant="outline" size="sm" className="flex-1" onClick={onShowOnMap}>
          지도에서 보기
        </Button>
        <Link
          href={`/admin/reliability?mmsi=${detail.id}`}
          className={buttonClassName({ size: "sm", className: "flex-1 shadow-none" })}
        >
          신뢰도 검사
        </Link>
      </div>
    </Card>
  );
}
