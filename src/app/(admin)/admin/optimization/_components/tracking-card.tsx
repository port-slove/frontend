"use client";

import { useQuery } from "@tanstack/react-query";

import { Card, Chip } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { ApiError } from "@/shared/api/client";
import {
  recommendationRecordQueries,
  type RecommendationEvent,
} from "@/app/(admin)/admin/optimization/_api/recommendation-record";
import { PanelHeader } from "./panel-header";

function formatTime(iso: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  }).format(new Date(iso));
}

type StepState = "done" | "current" | "upcoming";

interface Step {
  label: string;
  state: StepState;
  /** 시각 등 주요 값 */
  values: { text: string; muted?: boolean }[];
  tone?: "warning" | "success" | "error";
}

const dotClass: Record<StepState, string> = {
  done: "border-gray-900 bg-gray-900",
  current: "border-warning bg-surface",
  upcoming: "border-gray-300 bg-surface",
};

const valueToneClass = {
  warning: "text-warning",
  success: "text-success",
  error: "text-error",
} as const;

function eventStep(
  events: RecommendationEvent[],
  action: RecommendationEvent["action"],
  label: string,
  detail: (event: RecommendationEvent) => { text: string; muted?: boolean } | null,
): Step {
  const event = events.find((e) => e.action === action);
  if (!event) return { label, state: "upcoming", values: [{ text: "—", muted: true }] };
  const extra = detail(event);
  return {
    label,
    state: "done",
    values: [{ text: formatTime(event.occurred_at) }, ...(extra ? [extra] : [])],
  };
}

function TimelineRow({ step, isLast }: { step: Step; isLast: boolean }) {
  return (
    <div className="flex w-full items-start gap-3">
      <div className="flex w-3 shrink-0 flex-col items-center self-stretch">
        <span
          className={cn("mt-1.25 size-2.5 shrink-0 rounded-full border-2", dotClass[step.state])}
        />
        {!isLast && (
          <span
            className={cn("w-0.5 flex-1", step.state === "done" ? "bg-gray-900" : "bg-gray-200")}
          />
        )}
      </div>
      <p
        className={cn(
          "w-24 shrink-0 pb-3 text-label-md whitespace-nowrap",
          step.state === "upcoming" ? "text-tertiary" : "text-primary",
        )}
      >
        {step.label}
      </p>
      <p className="flex min-w-0 flex-1 flex-wrap gap-x-3 pb-3 text-body-sm">
        {step.values.map((value) => (
          <span
            key={value.text}
            className={cn(
              step.tone
                ? valueToneClass[step.tone]
                : value.muted || step.state === "upcoming"
                  ? "text-tertiary"
                  : "text-secondary",
            )}
          >
            {value.text}
          </span>
        ))}
      </p>
    </div>
  );
}

export function TrackingCard() {
  const { data, isPending, error } = useQuery(recommendationRecordQueries.badaLink());

  const sendEvent = data?.input.events.find((e) => e.action === "send");
  const waitMinutes =
    sendEvent && data
      ? Math.round(
          (new Date(data.computed_at).getTime() - new Date(sendEvent.occurred_at).getTime()) /
            60_000,
        )
      : null;

  let responseStep: Step | null = null;
  if (data) {
    if (data.status === "accepted") {
      responseStep = {
        label: "선박 응답",
        state: "done",
        values: [{ text: "수용" }],
        tone: "success",
      };
    } else if (data.status === "rejected") {
      responseStep = {
        label: "선박 응답",
        state: "done",
        values: [{ text: "조정 요청" }],
        tone: "error",
      };
    } else if (data.status === "pending") {
      responseStep = {
        label: "선박 응답",
        state: "current",
        values: [{ text: "대기 중" }],
        tone: "warning",
      };
    } else {
      responseStep = { label: "선박 응답", state: "upcoming", values: [{ text: data.status }] };
    }
  }

  const steps: Step[] = data
    ? [
        eventStep(data.input.events, "create", "권고 생성", (e) =>
          e.note ? { text: e.note } : null,
        ),
        eventStep(data.input.events, "approve", "관제사 승인", (e) => ({ text: e.actor })),
        eventStep(data.input.events, "send", "전송", (e) =>
          e.note ? { text: e.note, muted: true } : null,
        ),
        ...(responseStep ? [responseStep] : []),
        {
          label: "재전송",
          state: "upcoming",
          values: [{ text: "미응답 10분 후 자동" }, { text: "기준 미정" }],
        },
      ]
    : [];

  return (
    <Card variant="flat" className="gap-1">
      <PanelHeader
        title="전송·수용 추적"
        meta={data?.input.vessel_id ?? "BADA LINK"}
        aside={
          <>
            {data?.status === "pending" && waitMinutes !== null && (
              <Chip variant="status" tone="warning">
                응답 대기 {waitMinutes}분
              </Chip>
            )}
            {data?.status === "accepted" && (
              <Chip variant="status" tone="success">
                수용 완료
              </Chip>
            )}
            {data?.status === "rejected" && (
              <Chip variant="status" tone="error">
                조정 요청
              </Chip>
            )}
          </>
        }
      />

      {isPending && <p className="py-2 text-body-sm text-secondary">불러오는 중...</p>}
      {error && (
        <p className="py-2 text-body-sm text-error">
          {error instanceof ApiError ? error.message : "추적 정보를 불러오지 못했습니다"}
        </p>
      )}

      {steps.length > 0 && (
        <div className="flex w-full flex-col gap-1">
          {steps.map((step, index) => (
            <TimelineRow key={step.label} step={step} isLast={index === steps.length - 1} />
          ))}
        </div>
      )}
    </Card>
  );
}
