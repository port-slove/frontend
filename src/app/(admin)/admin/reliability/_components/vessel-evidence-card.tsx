"use client";

import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { Card, DeductionRow, PropertyRow } from "@/shared/ui";
import { ApiError } from "@/shared/api/client";
import { cn } from "@/shared/lib/cn";
import { useNow } from "@/shared/lib/use-now";

import {
  AI_LEVEL_LABELS,
  type AiAnalysis,
  aiAnalysisQueries,
  aiReasonLabel,
  toAiAnalysisMap,
} from "@/app/(admin)/admin/_api/ai-analysis";
import { mvpQueries, type MvpVessel } from "@/app/(admin)/admin/_api/mvp";
import { EMPTY_VALUE, formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { MAP_STATE_LABELS, REASON_LABELS, trustTone } from "@/app/(admin)/admin/_lib/reliability";
import type { ReviewItem } from "@/app/(admin)/admin/_lib/review";
import { PositionCompare } from "./position-compare";

const HISTORY_LIMIT = 10;

const toneText = {
  error: "text-error",
  warning: "text-warning",
  success: "text-success",
} as const;

function SectionHeader({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 pb-2">
      <h3 className="flex-1 text-h4 whitespace-nowrap text-primary">{title}</h3>
      {aside}
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
  valueClassName,
}: {
  label: string;
  value: string;
  unit?: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1 border-r border-default px-4 py-3.5 last:border-r-0">
      <p className="text-caption-md whitespace-nowrap text-secondary">{label}</p>
      <div className="flex items-end gap-1 whitespace-nowrap">
        <p className={cn("text-h1 text-primary", valueClassName)}>{value}</p>
        {unit && <p className="pb-1 text-body-sm text-tertiary">{unit}</p>}
      </div>
    </div>
  );
}

function RuleSection({ vessel }: { vessel: MvpVessel | undefined }) {
  if (!vessel) {
    return (
      <p className="text-body-sm text-tertiary">
        최근 AIS 관측이 없어 규칙 기반 신뢰도를 계산하지 못했어요.
      </p>
    );
  }
  const { reliability } = vessel;
  return (
    <div className="flex flex-col">
      <SectionHeader
        title="감점 내역"
        aside={
          <p
            className={cn(
              "text-label-md whitespace-nowrap",
              toneText[trustTone(reliability.score)],
            )}
          >
            100 → {reliability.score}점
          </p>
        }
      />
      {reliability.reasons.length === 0 ? (
        <p className="border-t border-default py-3 text-body-sm text-tertiary">
          감점 근거가 없어요.
        </p>
      ) : (
        reliability.reasons.map((reason) => (
          <DeductionRow
            key={reason.code}
            reason={REASON_LABELS[reason.code] ?? reason.code}
            detail={[`최근 관측 ${reliability.observation_count}건`, reliability.rule_version]}
            points={`-${reason.points}`}
          />
        ))
      )}
    </div>
  );
}

function AiSection({
  analysis,
  vessel,
}: {
  analysis: AiAnalysis | undefined;
  vessel: MvpVessel | undefined;
}) {
  if (!analysis) {
    return <p className="text-body-sm text-tertiary">이 선박에 대한 AI 판정 결과가 아직 없어요.</p>;
  }

  return (
    <div className="flex flex-col border-t border-default pt-2">
      <p className="py-1.5 text-label-md text-primary">
        {analysis.reason_ko ?? aiReasonLabel(analysis.status, analysis.reason)}
      </p>
      <PropertyRow label="판정 시각" value={formatKstTime(analysis.computed_at)} />
      <PropertyRow
        label="관측 시각"
        value={analysis.observed_at ? formatKstTime(analysis.observed_at) : EMPTY_VALUE}
      />
      {analysis.pred_next_lat !== null && analysis.pred_next_lon !== null && (
        <PropertyRow
          label="AI 예측 다음 위치"
          value={formatPosition({ lat: analysis.pred_next_lat, lon: analysis.pred_next_lon })}
        />
      )}
      {vessel && (
        <PropertyRow
          label="AIS 보고 위치"
          value={formatPosition({
            lat: vessel.position.latitude,
            lon: vessel.position.longitude,
          })}
        />
      )}
      <PropertyRow
        label="모델 · 응답"
        value={`${analysis.model} · ${analysis.latency_ms === null ? EMPTY_VALUE : `${Math.round(analysis.latency_ms)} ms`}`}
      />
      <p className="pt-1.5 text-caption-md text-tertiary">
        AI 판정은 참고 신호이며, 위치 검증 전까지 권고·배정은 보류됩니다.
      </p>
    </div>
  );
}

function AiHistorySection({ mmsi }: { mmsi: number }) {
  const { data, isPending, error } = useQuery(aiAnalysisQueries.history(mmsi, HISTORY_LIMIT));

  if (isPending) return <p className="text-body-sm text-secondary">판정 이력을 불러오는 중...</p>;
  if (error)
    return (
      <p className="text-body-sm text-error">
        {error instanceof ApiError ? error.message : "판정 이력을 불러오지 못했어요"}
      </p>
    );
  if (data.rows.length === 0)
    return <p className="text-body-sm text-tertiary">최근 7일 판정 이력이 없어요.</p>;

  return (
    <div className="flex flex-col">
      {data.rows.map((row) => {
        const alert = row.alert_level === "WARNING" || row.alert_level === "CRITICAL";
        return (
          <DeductionRow
            key={row.computed_at_utc}
            reason={`${row.alert_level ? AI_LEVEL_LABELS[row.alert_level] : "판정 없음"} · ${aiReasonLabel(row.status, row.reason)}`}
            detail={[
              formatKstTime(row.computed_at_utc),
              row.latency_ms === null ? null : `${Math.round(row.latency_ms)} ms`,
            ].filter((text): text is string => text !== null)}
            points={row.nll_score === null ? EMPTY_VALUE : `NLL ${row.nll_score.toFixed(2)}`}
            className={cn(!alert && "[&>p:last-child]:text-tertiary")}
          />
        );
      })}
    </div>
  );
}

function elapsedSince(iso: string, now: number | null) {
  if (now === null) return null;
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (minutes < 60) return { value: String(minutes), unit: "분 전" };
  if (minutes < 60 * 24) return { value: String(Math.floor(minutes / 60)), unit: "시간 전" };
  return { value: String(Math.floor(minutes / (60 * 24))), unit: "일 전" };
}

function formatPosition({ lat, lon }: { lat: number; lon: number }) {
  return `${lat.toFixed(4)}°N · ${lon.toFixed(4)}°E`;
}

export interface VesselEvidenceCardProps {
  mmsi: number;
  name: string;
  item?: ReviewItem;
}

export function VesselEvidenceCard({ mmsi, name, item }: VesselEvidenceCardProps) {
  const now = useNow();
  const vesselsQuery = useQuery(mvpQueries.vessels());
  const aiQuery = useQuery(aiAnalysisQueries.latest());

  const vessel = vesselsQuery.data?.vessels.find((v) => v.mmsi === mmsi);
  const analysis = item?.ai ?? toAiAnalysisMap(aiQuery.data).get(mmsi);
  const score = vessel?.reliability.score ?? item?.rule?.score;
  const elapsed = vessel ? elapsedSince(vessel.received_at_utc, now) : null;

  const meta = [
    `MMSI ${mmsi}`,
    vessel ? MAP_STATE_LABELS[vessel.map_state] : null,
    vessel ? `항만까지 ${vessel.distance_to_port_nm.toFixed(1)} NM` : null,
  ].filter((text): text is string => text !== null);

  const prediction =
    analysis && analysis.pred_next_lat !== null && analysis.pred_next_lon !== null
      ? { lat: analysis.pred_next_lat, lon: analysis.pred_next_lon }
      : null;

  return (
    <Card variant="flat" className="min-w-0 flex-1 gap-5">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="truncate text-h3 text-primary">{name}</h2>
          <p className="flex flex-wrap gap-x-2.5 text-caption-md text-tertiary">
            {meta.map((text) => (
              <span key={text}>{text}</span>
            ))}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5 text-caption-md whitespace-nowrap">
          {analysis?.alert_level && (
            <span className={analysis.alert_level === "NORMAL" ? "text-secondary" : "text-warning"}>
              AI {AI_LEVEL_LABELS[analysis.alert_level]}
            </span>
          )}
          {score !== undefined && (
            <span className={toneText[trustTone(score)]}>신뢰도 {score}점</span>
          )}
        </div>
      </div>

      <PositionCompare
        position={vessel ? { lat: vessel.position.latitude, lon: vessel.position.longitude } : null}
        prediction={prediction}
        isPending={vesselsQuery.isPending}
      />

      <div className="flex border-y border-default">
        <Stat
          label="신뢰도"
          value={score === undefined ? EMPTY_VALUE : String(score)}
          unit="/ 100"
          valueClassName={score === undefined ? undefined : toneText[trustTone(score)]}
        />
        <Stat label="마지막 AIS 수신" value={elapsed?.value ?? EMPTY_VALUE} unit={elapsed?.unit} />
        <Stat
          label="AI 이상 점수"
          value={analysis?.nll_score == null ? EMPTY_VALUE : analysis.nll_score.toFixed(2)}
          unit={analysis?.nll_score == null ? undefined : "NLL"}
        />
      </div>

      {vesselsQuery.isPending ? (
        <p className="text-body-sm text-secondary">신뢰도 계산 중...</p>
      ) : vesselsQuery.isError ? (
        <p className="text-body-sm text-error">신뢰도 정보를 불러오지 못했어요</p>
      ) : (
        <RuleSection vessel={vessel} />
      )}

      <div className="flex flex-col">
        <SectionHeader title="AI 항적 판정" />
        {aiQuery.isPending && !item?.ai ? (
          <p className="text-body-sm text-secondary">AI 판정을 불러오는 중...</p>
        ) : aiQuery.isError && !item?.ai ? (
          <p className="text-body-sm text-error">AI 판정을 불러오지 못했어요</p>
        ) : (
          <AiSection analysis={analysis} vessel={vessel} />
        )}
      </div>

      <div className="flex flex-col">
        <SectionHeader
          title="AI 판정 이력"
          aside={<span className="text-body-sm text-tertiary">최근 {HISTORY_LIMIT}건</span>}
        />
        <AiHistorySection mmsi={mmsi} />
      </div>
    </Card>
  );
}
