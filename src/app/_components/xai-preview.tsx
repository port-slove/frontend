import { Sparkles } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { Chip } from "@/shared/ui";

/*
 * 신뢰도 검사 화면의 XAI 패널을 줄여 보여 주는 예시입니다.
 * 공개 페이지라 API 대신 발표 자료의 시연 값을 고정으로 넣습니다.
 */

const CONTRIBUTIONS = [
  { label: "방향(COG) 급변", pct: 68 },
  { label: "그 밖의 원인 3종", pct: 32 },
] as const;

const ACTIONS = ["VTS 무선 확인", "레이더 대체", "오탐 처리", "해경 통보"] as const;

export function XaiPreview() {
  return (
    <figure
      aria-label="신뢰도 검사 화면의 AI 판단 근거 예시"
      className="flex flex-col gap-5 rounded-3xl border border-default bg-surface p-6 shadow-lg"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-h3 text-primary">SEOHAE STAR</p>
          <p className="text-caption-md text-tertiary">MMSI 440123456 · 28분 시점 판정</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Chip tone="error">CRITICAL</Chip>
          <span className="text-caption-md text-error">이상 점수 +24.8 급등</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-2xl bg-brand-subtle p-4">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-brand" aria-hidden />
          <span className="text-label-md text-primary">AI 관제 브리핑</span>
        </div>
        <p className="text-body-sm text-secondary">
          방향(COG) 급변 기여도 68%로 이상 점수가 급등했고, AI 예측 신뢰 범위(반경 60m) 밖 875m
          지점에 있어 급격한 변침 또는 AIS 위치 오류가 의심됩니다.
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="text-label-sm text-secondary">원인별 기여도</span>
        {CONTRIBUTIONS.map((item, index) => (
          <div key={item.label} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-caption-md text-secondary">{item.label}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
              <div
                className={cn(
                  "h-full rounded-full",
                  index === 0 ? "bg-linear-to-r from-brand to-brand-light" : "bg-blue-200",
                )}
                style={{ width: `${item.pct}%` }}
              />
            </div>
            <span className="w-10 text-right text-label-sm text-primary tabular-nums">
              {item.pct}%
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1 rounded-xl bg-page p-3">
          <span className="text-caption-md text-tertiary">AI 예측 신뢰 범위</span>
          <span className="text-h4 text-primary tabular-nums">반경 60 m</span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl bg-error-subtle p-3">
          <span className="text-caption-md text-error">실제 위치</span>
          <span className="text-h4 text-error tabular-nums">범위 밖 875 m</span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="text-label-sm text-secondary">추천 조치</span>
        <div className="flex flex-wrap gap-2">
          {ACTIONS.map((action, index) => (
            <span
              key={action}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-label-sm",
                index === 0
                  ? "border-brand bg-brand-subtle text-brand"
                  : "border-default text-secondary",
              )}
            >
              {index === 0 && (
                <span className="rounded-xs bg-brand px-1.5 py-0.5 text-caption-sm text-on-brand">
                  1순위
                </span>
              )}
              {action}
            </span>
          ))}
        </div>
        <p className="text-caption-md text-tertiary">
          방향 급변 비중이 가장 크고 위치 이탈이 커서, 선박에 직접 확인하는 것이 우선입니다.
        </p>
      </div>
    </figure>
  );
}
