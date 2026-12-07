"use client";

import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { CardHeader, Chip, DeductionRow, HistoryStep, Progress, PropertyRow } from "@/shared/ui";
import { ApiError } from "@/shared/api/client";

import {
  AI_LEVEL_LABELS,
  type AiAnalysis,
  aiAnalysisQueries,
  aiLevelTone,
  aiReasonLabel,
  toAiAnalysisMap,
} from "@/app/(admin)/admin/_api/ai-analysis";
import { mvpQueries, type MvpVessel } from "@/app/(admin)/admin/_api/mvp";
import { EMPTY_VALUE, formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { MAP_STATE_LABELS, REASON_LABELS, trustTone } from "@/app/(admin)/admin/_lib/reliability";
import type { ReviewItem } from "@/app/(admin)/admin/_lib/review";

const HISTORY_LIMIT = 10;

function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function formatPosition(lat: number, lon: number) {
  return `${lat.toFixed(4)}°N · ${lon.toFixed(4)}°E`;
}

function Metric({
  label,
  value,
  unit,
  children,
}: {
  label: string;
  value: string;
  unit?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col gap-2 rounded-lg bg-page p-4">
      <p className="text-caption-md whitespace-nowrap text-secondary">{label}</p>
      <div className="flex items-baseline gap-1 whitespace-nowrap">
        <p className="text-h1 text-primary">{value}</p>
        {unit && <p className="text-body-sm text-secondary">{unit}</p>}
      </div>
      {children}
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
    <>
      <div className="flex items-center gap-3">
        <CardHeader title="규칙 기반 감점" className="flex-1" />
        <p className="text-label-md whitespace-nowrap text-secondary">
          100 → {reliability.score}점
        </p>
      </div>
      {reliability.reasons.length === 0 ? (
        <p className="text-body-sm text-tertiary">감점 근거가 없어요.</p>
      ) : (
        reliability.reasons.map((reason) => (
          <DeductionRow
            key={reason.code}
            reason={REASON_LABELS[reason.code] ?? reason.code}
            detail={`최근 관측 ${reliability.observation_count}건 · ${reliability.rule_version}`}
            points={`-${reason.points}`}
          />
        ))
      )}
    </>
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

  const { pred_next_lat: predLat, pred_next_lon: predLon } = analysis;
  const prediction = predLat !== null && predLon !== null ? { lat: predLat, lon: predLon } : null;
  const gap =
    prediction && vessel
      ? distanceMeters(
          vessel.position.latitude,
          vessel.position.longitude,
          prediction.lat,
          prediction.lon,
        )
      : null;

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-label-md text-primary">
        {analysis.reason_ko ?? aiReasonLabel(analysis.status, analysis.reason)}
      </p>
      <PropertyRow label="판정 시각" value={formatKstTime(analysis.computed_at)} />
      <PropertyRow
        label="관측 시각"
        value={analysis.observed_at ? formatKstTime(analysis.observed_at) : EMPTY_VALUE}
      />
      {prediction && (
        <PropertyRow
          label="AI 예측 다음 위치"
          value={formatPosition(prediction.lat, prediction.lon)}
        />
      )}
      {gap !== null && (
        <PropertyRow label="현재 위치와 차이" value={`${Math.round(gap).toLocaleString()} m`} />
      )}
      <PropertyRow
        label="모델 · 응답"
        value={`${analysis.model} · ${analysis.latency_ms === null ? EMPTY_VALUE : `${Math.round(analysis.latency_ms)} ms`}`}
      />
      <p className="text-caption-md text-tertiary">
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
      {data.rows.map((row) => (
        <HistoryStep
          key={row.computed_at_utc}
          done={row.alert_level === "WARNING" || row.alert_level === "CRITICAL"}
          time={formatKstTime(row.computed_at_utc)}
          title={`${row.alert_level ? AI_LEVEL_LABELS[row.alert_level] : "판정 없음"} · ${aiReasonLabel(row.status, row.reason)}`}
          description={[
            row.nll_score === null ? null : `NLL ${row.nll_score.toFixed(2)}`,
            row.latency_ms === null ? null : `${Math.round(row.latency_ms)} ms`,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      ))}
    </div>
  );
}

export interface VesselEvidenceCardProps {
  mmsi: number;
  name: string;
  item?: ReviewItem;
}

export function VesselEvidenceCard({ mmsi, name, item }: VesselEvidenceCardProps) {
  const vesselsQuery = useQuery(mvpQueries.vessels());
  const aiQuery = useQuery(aiAnalysisQueries.latest());

  const vessel = vesselsQuery.data?.vessels.find((v) => v.mmsi === mmsi);
  const analysis = item?.ai ?? toAiAnalysisMap(aiQuery.data).get(mmsi);
  const score = vessel?.reliability.score ?? item?.rule?.score;

  const meta = [
    `MMSI ${mmsi}`,
    vessel ? MAP_STATE_LABELS[vessel.map_state] : null,
    vessel ? `항만까지 ${vessel.distance_to_port_nm.toFixed(1)} NM` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex w-full flex-1 flex-col gap-4 rounded-2xl border border-default bg-surface p-4">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <p className="text-h2 text-primary">{name}</p>
          <p className="text-caption-md text-secondary">{meta}</p>
        </div>
        {score !== undefined && <Chip tone={trustTone(score)}>신뢰도 {score}점</Chip>}
        {analysis?.alert_level && (
          <Chip tone={aiLevelTone(analysis.alert_level)}>
            AI {AI_LEVEL_LABELS[analysis.alert_level]}
          </Chip>
        )}
      </div>

      <div className="flex items-start gap-3">
        <Metric
          label="신뢰도"
          value={score === undefined ? EMPTY_VALUE : String(score)}
          unit="/ 100"
        >
          <Progress tone={score === undefined ? "brand" : trustTone(score)} value={score ?? 0} />
        </Metric>
        <Metric
          label="AI 판정"
          value={analysis?.alert_level ? AI_LEVEL_LABELS[analysis.alert_level] : EMPTY_VALUE}
        />
        <Metric
          label="AI 이상 점수 (NLL)"
          value={analysis?.nll_score == null ? EMPTY_VALUE : analysis.nll_score.toFixed(2)}
        />
      </div>

      {vesselsQuery.isPending ? (
        <p className="text-body-sm text-secondary">신뢰도 계산 중...</p>
      ) : vesselsQuery.isError ? (
        <p className="text-body-sm text-error">신뢰도 정보를 불러오지 못했어요</p>
      ) : (
        <RuleSection vessel={vessel} />
      )}

      <div className="h-px w-full border-t border-default" />
      <CardHeader title="AI 항적 판정" />
      {aiQuery.isPending && !item?.ai ? (
        <p className="text-body-sm text-secondary">AI 판정을 불러오는 중...</p>
      ) : aiQuery.isError && !item?.ai ? (
        <p className="text-body-sm text-error">AI 판정을 불러오지 못했어요</p>
      ) : (
        <AiSection analysis={analysis} vessel={vessel} />
      )}

      <div className="h-px w-full border-t border-default" />
      <CardHeader title="AI 판정 이력" badge={<Chip>최근 {HISTORY_LIMIT}건</Chip>} />
      <AiHistorySection mmsi={mmsi} />
    </div>
  );
}
