"use client";

import { useQuery } from "@tanstack/react-query";
import { Activity, AlertTriangle, CheckCircle2, Crosshair, Eye, Sparkles } from "lucide-react";

import {
  llmQueries,
  type ReliabilityBriefingResponse,
  type VesselXaiResponse,
} from "@/shared/api/llm";
import { cn } from "@/shared/lib/cn";
import { Card, Chip } from "@/shared/ui";

interface VesselXaiPanelProps {
  mmsi: number;
}

export function VesselXaiPanel({ mmsi }: VesselXaiPanelProps) {
  const { data: xai, isPending: xaiPending } = useQuery(llmQueries.xai(mmsi));
  const { data: briefing, isPending: briefingPending } = useQuery(llmQueries.briefing(mmsi));

  return (
    <VesselXaiView
      xai={xai}
      xaiPending={xaiPending}
      briefing={briefing}
      briefingPending={briefingPending}
    />
  );
}

export interface VesselXaiViewProps {
  xai?: VesselXaiResponse;
  xaiPending?: boolean;
  briefing?: ReliabilityBriefingResponse;
  briefingPending?: boolean;
}

/** 데이터를 받아 그리기만 하는 XAI 패널 (랜딩 화면 예시에서도 씁니다) */
export function VesselXaiView({
  xai,
  xaiPending = false,
  briefing,
  briefingPending = false,
}: VesselXaiViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <Card variant="flat" className="gap-3 border border-brand/20 bg-brand-subtle/40">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 shrink-0 text-brand" />
            <h3 className="text-label-lg text-primary">AI 관제 브리핑</h3>
          </div>
          {briefing && (
            <Chip tone={briefing.source_mode === "llm" ? "brand" : "neutral"}>
              {briefing.recommended_action_label}
            </Chip>
          )}
        </div>
        {briefingPending ? (
          <p className="text-body-sm text-tertiary">AI가 XAI 지표를 요약하고 있습니다...</p>
        ) : briefing ? (
          <p className="text-body-sm text-secondary">{briefing.briefing}</p>
        ) : (
          <p className="text-body-sm text-tertiary">AI 브리핑을 불러올 수 없습니다.</p>
        )}
      </Card>

      <Card variant="flat" className="gap-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-h4 text-primary">Transformer XAI 원인 분해</h3>
          {xai && (
            <span className="text-caption-md text-tertiary">
              급변 시점 -{xai.step_timeline.length - 1 - xai.spike_step}분 (+{xai.spike_delta})
            </span>
          )}
        </div>

        {xaiPending ? (
          <p className="text-body-sm text-tertiary">XAI 추론 데이터를 계산 중입니다...</p>
        ) : !xai ? (
          <p className="text-body-sm text-tertiary">XAI 데이터를 불러올 수 없습니다.</p>
        ) : (
          <div className="flex flex-col gap-5">
            <section className="flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-label-md text-secondary">
                <Activity className="size-3.5 text-brand" />
                <span>원인별 기여도 분해 (NLL)</span>
              </div>
              <div className="flex flex-col gap-2">
                {xai.contributions.map((item) => (
                  <div key={item.key} className="flex items-center gap-3">
                    <span className="w-28 shrink-0 text-caption-md text-secondary">
                      {item.label}
                    </span>
                    <div className="bg-subtle h-2 flex-1 overflow-hidden rounded-full">
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{ width: `${Math.min(100, Math.max(2, item.pct))}%` }}
                      />
                    </div>
                    <span className="w-12 text-right text-label-sm text-primary tabular-nums">
                      {item.pct.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-label-md text-secondary">
                <span>시점별 이상 타임라인 (최근 {xai.step_timeline.length}분)</span>
                <span className="text-caption-sm text-tertiary">과거 → 현재</span>
              </div>
              <div className="bg-subtle flex h-12 items-end gap-0.5 rounded-lg p-2">
                {xai.step_timeline.map((point) => {
                  const heightPct = Math.min(100, Math.max(12, Math.round((point.nll / 25) * 100)));
                  return (
                    <div
                      key={point.step}
                      title={`${point.minutes_ago}분 전 · NLL ${point.nll} · 오차 ${point.error_m}m`}
                      className={cn(
                        "flex-1 rounded-xs transition-all",
                        point.is_spike ? "bg-danger" : point.nll > 8 ? "bg-warning" : "bg-brand/60",
                      )}
                      style={{ height: `${heightPct}%` }}
                    />
                  );
                })}
              </div>
            </section>

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="bg-subtle flex flex-col gap-1.5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-label-sm text-secondary">
                  <Crosshair className="size-3.5 text-brand" />
                  <span>95% 정상 예측 범위 대조</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-caption-md text-tertiary">정상 반경</span>
                  <span className="text-label-md text-primary tabular-nums">
                    {xai.prediction_ellipse.radius_m.toFixed(0)} m
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-caption-md text-tertiary">실제 이탈</span>
                  <span
                    className={cn(
                      "text-label-md tabular-nums",
                      xai.prediction_ellipse.outside_95_ci ? "text-danger" : "text-success",
                    )}
                  >
                    {xai.prediction_ellipse.deviation_m.toFixed(0)} m
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-caption-sm">
                  {xai.prediction_ellipse.outside_95_ci ? (
                    <>
                      <AlertTriangle className="text-danger size-3.5" />
                      <span className="text-danger">95% 신뢰 구간 이탈</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-3.5 text-success" />
                      <span className="text-success">정상 신뢰 구간 이내</span>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-subtle flex flex-col gap-1.5 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-label-sm text-secondary">
                  <Eye className="size-3.5 text-brand" />
                  <span>Transformer Attention 집중 구간</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {xai.attention_weights.slice(0, 4).map((attn) => (
                    <div
                      key={attn.step}
                      className="flex items-center justify-between text-caption-md"
                    >
                      <span className="text-secondary">{attn.label}</span>
                      <span className="text-primary tabular-nums">
                        {attn.weight_pct.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </Card>
    </div>
  );
}
