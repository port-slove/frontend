"use client";

import { useMutation } from "@tanstack/react-query";
import { type ReactNode, useRef, useState } from "react";

import {
  ActionOption,
  Banner,
  Button,
  CardHeader,
  HistoryStep,
  TextField,
  Toast,
} from "@/shared/ui";
import { ApiError } from "@/shared/api/client";

import { AI_LEVEL_LABELS } from "@/app/(admin)/admin/_api/ai-analysis";
import { adminUserFixture } from "@/app/(admin)/admin/_fixtures";
import { formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { aiSummary, ruleSummary, type ReviewItem } from "@/app/(admin)/admin/_lib/review";
import {
  REVIEW_ACTIONS,
  type ReviewActionId,
  type ReviewActionRecord,
} from "@/app/(admin)/admin/_lib/review-actions";
import { type IncidentTarget, recordIncident } from "../_api/incident-record";

function RadioIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5">
      <path
        d="M6 10h8M10 3v2M10 15v2M3 10h2M15 10h2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RadarIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5">
      <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 10 14 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CloseCircleIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5">
      <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="m7.5 7.5 5 5m0-5-5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CoastGuardIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5">
      <path
        d="M10 3 4 5.5v4c0 4 2.5 6.5 6 7.5 3.5-1 6-3.5 6-7.5v-4L10 3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-4">
      <path
        d="m3 8.5 3 3 7-7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5">
      <path
        d="M10 3a4 4 0 0 0-4 4v2.5L4.5 12h11L14 9.5V7a4 4 0 0 0-4-4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M8.5 15a1.5 1.5 0 0 0 3 0" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-4">
      <path
        d="M6 3.5 10 8l-4 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none" className="size-3.5">
      <path
        d="M1 1l12 12M13 1 1 13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const ACTIONS: {
  id: ReviewActionId;
  icon: ReactNode;
  description: string;
  incidentTarget?: IncidentTarget;
}[] = [
  {
    id: "vts",
    icon: <RadioIcon />,
    description: "선박에 위치 재확인을 요청합니다",
    incidentTarget: "vts",
  },
  {
    id: "radar",
    icon: <RadarIcon />,
    description: "레이더 추적 위치로 권고를 계산합니다",
  },
  {
    id: "false-alarm",
    icon: <CloseCircleIcon />,
    description: "정상 선박으로 판정하고 경고를 닫습니다",
  },
  {
    id: "coast-guard",
    icon: <CoastGuardIcon />,
    description: "이상 항적을 해양경찰에 통보합니다",
    incidentTarget: "coast_guard",
  },
];

interface TimelineEntry {
  key: string;
  at: string;
  actor: string;
  title: string;
  description: string;
  done: boolean;
}

function buildTimeline(item: ReviewItem | undefined, records: ReviewActionRecord[]) {
  const entries: TimelineEntry[] = records.map((record) => ({
    key: record.id,
    at: record.recordedAt,
    actor: record.actor,
    title: REVIEW_ACTIONS[record.action],
    description: record.memo || "메모 없음",
    done: true,
  }));
  if (item?.ai) {
    entries.push({
      key: `ai-${item.ai.computed_at}`,
      at: item.ai.computed_at,
      actor: "AI",
      title: item.ai.alert_level ? `AI ${AI_LEVEL_LABELS[item.ai.alert_level]} 판정` : "AI 판정",
      description: aiSummary(item.ai),
      done: false,
    });
  }
  if (item?.rule) {
    entries.push({
      key: `rule-${item.rule.received_at_utc}`,
      at: item.rule.received_at_utc,
      actor: "시스템",
      title: `신뢰도 ${item.rule.score}점 경고`,
      description: ruleSummary(item.rule),
      done: false,
    });
  }
  return entries.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export interface VesselActionPanelProps {
  mmsi: number;
  name: string;
  item?: ReviewItem;
  resolved: boolean;
  records: ReviewActionRecord[];
  onRecorded: (record: Omit<ReviewActionRecord, "id">) => void;
}

export function VesselActionPanel({
  mmsi,
  name,
  item,
  resolved,
  records,
  onRecorded,
}: VesselActionPanelProps) {
  const [selected, setSelected] = useState<ReviewActionId>("vts");
  const [memo, setMemo] = useState("");
  const [showToast, setShowToast] = useState(true);
  const [justRecorded, setJustRecorded] = useState<ReviewActionId | null>(null);
  const memoRef = useRef<HTMLTextAreaElement>(null);

  const actor = adminUserFixture.name;
  const option = ACTIONS.find((action) => action.id === selected) ?? ACTIONS[0];

  const mutation = useMutation({
    mutationFn: async () => {
      const trimmed = memo.trim();
      if (option.incidentTarget) {
        await recordIncident({
          mmsi,
          target: option.incidentTarget,
          reason: trimmed || REVIEW_ACTIONS[option.id],
          actor,
          note: trimmed,
        });
      }
      return { action: option.id, memo: trimmed };
    },
    onSuccess: ({ action, memo: savedMemo }) => {
      onRecorded({
        mmsi,
        vesselName: name,
        action,
        memo: savedMemo,
        actor,
        recordedAt: new Date().toISOString(),
        signature: item?.signature,
      });
      setMemo("");
      setJustRecorded(action);
    },
  });

  const timeline = buildTimeline(item, records);
  const pendingReview = item !== undefined && !resolved;

  return (
    <div className="relative flex w-100 shrink-0 flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-default bg-surface p-4">
        <CardHeader title="이상 선박 조치" />
        {ACTIONS.map((action) => (
          <ActionOption
            key={action.id}
            icon={action.icon}
            title={REVIEW_ACTIONS[action.id]}
            description={action.description}
            selected={selected === action.id}
            onClick={() => setSelected(action.id)}
          />
        ))}
        <TextField
          multiline
          ref={memoRef}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="판단 메모를 입력하세요"
          maxLength={2000}
          aria-label="판단 메모"
          className="h-22"
        />
        <Button
          variant="primary"
          fullWidth
          className="h-10 text-label-md"
          disabled={mutation.isPending}
          onClick={() => {
            setJustRecorded(null);
            mutation.mutate();
          }}
        >
          {mutation.isPending ? "기록 중..." : "조치 기록"}
          <CheckIcon />
        </Button>
        {mutation.isError && (
          <p className="text-body-sm text-error">
            {mutation.error instanceof ApiError
              ? `조치를 기록하지 못했어요: ${mutation.error.message}`
              : "조치를 기록하지 못했어요"}
          </p>
        )}
        {justRecorded && (
          <Banner
            tone="info"
            icon={<CheckIcon />}
            title={`${REVIEW_ACTIONS[justRecorded]} 기록 완료`}
            description="조치 기록은 이 브라우저에만 저장되며 외부로 전송되지 않습니다."
          />
        )}
      </div>

      <div className="flex flex-col gap-2.5 rounded-2xl border border-default bg-surface p-4">
        <CardHeader title="처리 이력" />
        {timeline.length === 0 ? (
          <p className="text-body-sm text-tertiary">기록된 이력이 없어요.</p>
        ) : (
          <div className="flex flex-col">
            {timeline.map((entry) => (
              <HistoryStep
                key={entry.key}
                done={entry.done}
                time={formatKstTime(entry.at)}
                title={`${entry.title} · ${entry.actor}`}
                description={entry.description}
              />
            ))}
          </div>
        )}
      </div>

      {pendingReview && showToast && (
        <div className="absolute -top-20 right-0 left-0 z-20">
          <Toast
            tone="error"
            icon={<BellIcon />}
            closeIcon={<CloseIcon />}
            actionIcon={<ChevronRightIcon />}
            title={`${name} 권고·선석 배정 보류 중`}
            description="조치를 기록하기 전까지 이 선박의 JIT 권고와 선석 배정이 보류됩니다."
            actionLabel="조치하기"
            time={formatKstTime(item.latestAt)}
            onAction={() => {
              setShowToast(false);
              memoRef.current?.focus();
            }}
            onClose={() => setShowToast(false)}
            className="w-full"
          />
        </div>
      )}
    </div>
  );
}
