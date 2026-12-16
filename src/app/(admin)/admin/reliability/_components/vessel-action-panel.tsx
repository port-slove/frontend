"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";

import {
  AlertIcon,
  Banner,
  BroadcastIcon,
  Button,
  Card,
  CheckIcon,
  CloseIcon,
  ShieldCheckIcon,
  TargetIcon,
  TextField,
  Toast,
  ToastStack,
} from "@/shared/ui";
import { authQueries } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";
import { type ActionDraftType, llmApi } from "@/shared/api/llm";
import { cn } from "@/shared/lib/cn";

import { AI_LEVEL_LABELS } from "@/app/(admin)/admin/_api/ai-analysis";
import { formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { aiSummary, ruleSummary, type ReviewItem } from "@/app/(admin)/admin/_lib/review";
import {
  REVIEW_ACTIONS,
  type ReviewActionId,
  type ReviewActionRecord,
} from "@/app/(admin)/admin/_lib/review-actions";
import {
  type IncidentTarget,
  recordIncident,
} from "@/app/(admin)/admin/reliability/_api/incident-record";

const ACTION_DRAFT_MAP: Record<ReviewActionId, ActionDraftType> = {
  vts: "vts_radio",
  radar: "radar_override",
  "false-alarm": "false_positive",
  "coast-guard": "coast_guard",
};

const ACTIONS: {
  id: ReviewActionId;
  icon: ReactNode;
  description: string;
  incidentTarget?: IncidentTarget;
}[] = [
  {
    id: "vts",
    icon: <BroadcastIcon />,
    description: "선박에 위치 재확인을 요청합니다",
    incidentTarget: "vts",
  },
  {
    id: "radar",
    icon: <TargetIcon />,
    description: "레이더 추적 위치로 권고를 계산합니다",
  },
  {
    id: "false-alarm",
    icon: <CheckIcon />,
    description: "정상 선박으로 판정하고 경고를 닫습니다",
  },
  {
    id: "coast-guard",
    icon: <ShieldCheckIcon />,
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

function ActionChoice({
  selected,
  icon,
  title,
  description,
  onClick,
}: {
  selected: boolean;
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
        selected ? "border-brand" : "border-default hover:bg-page",
      )}
    >
      <span
        className={cn(
          "flex shrink-0 [&_svg]:size-4.5",
          selected ? "text-primary" : "text-secondary",
        )}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-label-md text-primary">{title}</span>
        <span className="text-caption-md text-secondary">{description}</span>
      </span>
      <span
        className={cn(
          "size-4 shrink-0 rounded-full bg-surface",
          selected ? "border-5 border-brand" : "border-2 border-gray-300",
        )}
      />
    </button>
  );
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

  const { data: me } = useQuery(authQueries.me());
  const actor = me?.name ?? "항만관리자";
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

  const draftMutation = useMutation({
    mutationFn: () => llmApi.actionDraft(mmsi, ACTION_DRAFT_MAP[selected]),
    onSuccess: (data) => {
      setMemo(data.draft);
    },
  });

  const timeline = buildTimeline(item, records);
  const pendingReview = item !== undefined && !resolved;

  return (
    <div className="flex w-80 shrink-0 flex-col gap-5">
      <Card variant="flat" className="gap-2">
        <h2 className="text-h4 whitespace-nowrap text-primary">이상 선박 조치</h2>
        <div role="radiogroup" aria-label="조치 선택" className="flex flex-col gap-2">
          {ACTIONS.map((action) => (
            <ActionChoice
              key={action.id}
              icon={action.icon}
              title={REVIEW_ACTIONS[action.id]}
              description={action.description}
              selected={selected === action.id}
              onClick={() => setSelected(action.id)}
            />
          ))}
        </div>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-label-sm text-secondary">판단 메모</span>
          <Button
            variant="outline"
            size="sm"
            disabled={draftMutation.isPending}
            onClick={() => draftMutation.mutate()}
          >
            <Sparkles className="size-3.5" />
            {draftMutation.isPending ? "생성 중..." : "AI 초안 채우기"}
          </Button>
        </div>
        <TextField
          multiline
          ref={memoRef}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="판단 메모를 입력하세요"
          maxLength={2000}
          aria-label="판단 메모"
          className="h-18 rounded-md p-3"
        />
        <Button
          variant="primary"
          size="sm"
          fullWidth
          disabled={mutation.isPending}
          onClick={() => {
            setJustRecorded(null);
            mutation.mutate();
          }}
        >
          {mutation.isPending ? "기록 중..." : "조치 기록"}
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
            className="h-auto [&_p]:whitespace-normal"
          />
        )}
      </Card>

      <Card variant="flat" className="gap-1">
        <h2 className="text-h4 whitespace-nowrap text-primary">처리 이력</h2>
        {timeline.length === 0 ? (
          <p className="py-1.5 text-body-sm text-tertiary">기록된 이력이 없어요.</p>
        ) : (
          <ol className="flex flex-col">
            {timeline.map((entry, index) => (
              <li key={entry.key} className="flex items-start gap-2.5 py-1.5">
                <span className="flex h-3.5 w-2 shrink-0 items-end">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      index === 0 ? (entry.done ? "bg-brand" : "bg-error") : "bg-gray-300",
                    )}
                  />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-label-md text-primary">{entry.title}</p>
                  <p className="flex min-w-0 gap-2.5 text-caption-md text-tertiary">
                    <span className="shrink-0">{formatKstTime(entry.at)}</span>
                    <span className="shrink-0">{entry.actor}</span>
                    <span className="min-w-0 truncate">{entry.description}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>

      {pendingReview && showToast && (
        <ToastStack>
          <Toast
            variant="plain"
            tone="error"
            icon={<AlertIcon />}
            closeIcon={<CloseIcon />}
            title={`${name} 권고·선석 배정 보류 중`}
            description="조치를 기록하기 전까지 이 선박의 JIT 권고와 선석 배정이 보류됩니다"
            actionLabel="조치하기"
            time={formatKstTime(item.latestAt)}
            onAction={() => {
              setShowToast(false);
              memoRef.current?.focus();
            }}
            onClose={() => setShowToast(false)}
          />
        </ToastStack>
      )}
    </div>
  );
}
