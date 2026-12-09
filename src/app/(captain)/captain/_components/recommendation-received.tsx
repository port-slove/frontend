"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Send, Sparkles } from "lucide-react";
import { type ReactNode, useState } from "react";

import { llmApi } from "@/shared/api/llm";
import { cn } from "@/shared/lib/cn";
import {
  AlertIcon,
  ArrowRightIcon,
  Button,
  CheckIcon,
  ClockIcon,
  type IconProps,
  PageTitle,
  TextField,
} from "@/shared/ui";

import { MetaList, Panel, PanelHeader, toneTextClass } from "./panel";
import type {
  CaptainResponse,
  ReceiveHistoryItem,
  Recommendation,
  ResponseOptionId,
} from "./types";

export interface RecommendationReceivedProps {
  recommendation: Recommendation;
  history: readonly ReceiveHistoryItem[];
  initialResponse?: CaptainResponse;
  onRespond: (response: CaptainResponse) => void;
}

export function RecommendationReceived({
  recommendation,
  history,
  initialResponse,
  onRespond,
}: RecommendationReceivedProps) {
  return (
    <>
      <div className="flex items-end gap-4">
        <PageTitle
          className="flex-1"
          title="도착 권고"
          subtitle={[
            `${recommendation.sender.org}에서 보낸 속도 조정 권고입니다`,
            `수신 ${recommendation.receivedAt}`,
            `현재 ${recommendation.now}`,
          ]}
        />
        <p className="flex items-center gap-2 py-2 text-label-md whitespace-nowrap">
          <ClockIcon className="size-4 text-warning" />
          <span className="text-primary">{recommendation.deadline.at}까지 응답</span>
          <span className="text-warning">{recommendation.deadline.remaining}</span>
        </p>
      </div>

      <div className="flex items-stretch gap-5">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <RecommendationPanel recommendation={recommendation} />
          <CaptainCopilotPanel recommendation={recommendation} />
          <ReceiveHistoryPanel items={history} />
        </div>
        <ResponsePanel
          recommendation={recommendation}
          initialResponse={initialResponse}
          onRespond={onRespond}
        />
      </div>
    </>
  );
}

function RecommendationPanel({ recommendation }: { recommendation: Recommendation }) {
  return (
    <Panel className="gap-5">
      <PanelHeader
        title="권고 내용"
        aside={
          <p className="flex items-center gap-1.5 text-caption-md whitespace-nowrap">
            <span className="text-tertiary">보낸 곳</span>
            <MetaList
              className="text-primary"
              items={[recommendation.sender.org, recommendation.sender.operator]}
            />
          </p>
        }
      />

      <div className="flex items-end gap-4 rounded-md bg-brand-subtle px-5 py-4 whitespace-nowrap">
        <p className="flex items-end gap-1 pb-1.5 text-tertiary">
          <span className="text-h1">{recommendation.currentSpeedKn}</span>
          <span className="text-body-sm">kn</span>
        </p>
        <ArrowRightIcon className="mb-3 size-5 text-tertiary" />
        <p className="flex items-end gap-1.5 text-primary">
          <span className="text-display-lg text-brand">{recommendation.recommendedSpeedKn}</span>
          <span className="pb-2 text-h3">kn로 감속</span>
        </p>
      </div>

      <p className="text-body-sm text-secondary">{recommendation.summary}</p>

      <table className="w-full table-fixed border-b border-default">
        <thead>
          <tr className="h-10 text-label-sm text-secondary [&>th]:bg-page">
            <th className="rounded-l-md px-4 text-left">항목</th>
            <th className="px-4 text-right">현재 속도 유지</th>
            <th className="px-4 text-right">권고 수용 시</th>
            <th className="rounded-r-md px-4 text-right">차이</th>
          </tr>
        </thead>
        <tbody>
          {recommendation.compare.map((row) => (
            <tr key={row.label} className="h-11 border-t border-default first:border-t-0">
              <td className="px-4 text-body-sm text-secondary">{row.label}</td>
              <td className="px-4 text-right text-label-md text-primary">{row.current}</td>
              <td className="px-4 text-right text-label-md text-primary">{row.recommended}</td>
              <td className={cn("px-4 text-right text-label-md", toneTextClass[row.diffTone])}>
                {row.diff}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="flex items-center gap-2 text-caption-md whitespace-nowrap">
        <span className="text-tertiary">반영된 기상</span>
        {recommendation.weather.map((item) => (
          <span key={item} className="text-secondary">
            {item}
          </span>
        ))}
      </p>
    </Panel>
  );
}

function CaptainCopilotPanel({ recommendation }: { recommendation: Recommendation }) {
  const [question, setQuestion] = useState("");
  const [proposedSpeed, setProposedSpeed] = useState("");
  const [customAnswer, setCustomAnswer] = useState<string | null>(null);

  const { data: initialBriefing, isPending: initialPending } = useQuery({
    queryKey: [
      "llm",
      "captain-copilot",
      "init",
      recommendation.currentSpeedKn,
      recommendation.recommendedSpeedKn,
    ],
    queryFn: () =>
      llmApi.captainCopilot({
        dispatch_id: null,
        question: `${recommendation.currentSpeedKn}kn에서 ${recommendation.recommendedSpeedKn}kn로 감속해야 하는 이유를 선장 관점에서 요약해 주세요.`,
        proposed_speed_kn: Number(recommendation.recommendedSpeedKn) || null,
      }),
  });

  const askMutation = useMutation({
    mutationFn: (vars: { q: string; speed: number | null }) =>
      llmApi.captainCopilot({
        dispatch_id: null,
        question: vars.q,
        proposed_speed_kn: vars.speed,
      }),
    onSuccess: (res) => {
      setCustomAnswer(res.answer);
    },
  });

  const handleAsk = (qText?: string, speedOverride?: number | null) => {
    const q = (qText ?? question).trim();
    if (!q) return;
    const parsedSpeed =
      speedOverride !== undefined
        ? speedOverride
        : proposedSpeed.trim()
          ? Number(proposedSpeed)
          : null;
    askMutation.mutate({
      q,
      speed: parsedSpeed !== null && Number.isFinite(parsedSpeed) ? parsedSpeed : null,
    });
  };

  return (
    <Panel className="gap-4 border border-brand/20 bg-brand-subtle/30">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-brand" />
          <h2 className="text-h4 text-primary">AI 운항 코파일럿</h2>
        </div>
        <span className="text-caption-md text-tertiary">JIT 속도·연료 Q&amp;A</span>
      </div>

      <div className="rounded-lg bg-surface p-3.5 text-body-sm text-secondary">
        {askMutation.isPending ? (
          <p className="text-tertiary">AI 코파일럿이 시뮬레이션 답변을 생성 중입니다...</p>
        ) : customAnswer ? (
          <p className="whitespace-pre-line">{customAnswer}</p>
        ) : initialPending ? (
          <p className="text-tertiary">권고 배경을 분석하고 있습니다...</p>
        ) : initialBriefing ? (
          <p className="whitespace-pre-line">{initialBriefing.answer}</p>
        ) : (
          <p className="text-tertiary">AI 응답을 불러오지 못했습니다.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={askMutation.isPending}
          onClick={() => handleAsk("연료 절감과 묘박 대기 시간 감소 근거가 무엇인가요?", null)}
        >
          연료 절감 근거
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={askMutation.isPending}
          onClick={() => {
            setProposedSpeed("12.5");
            handleAsk("12.5노트로 항해할 경우 예상 도착 시각과 연료 변화는 어떻게 되나요?", 12.5);
          }}
        >
          12.5kn 시뮬레이션
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={askMutation.isPending}
          onClick={() =>
            handleAsk("현재 항로 기상 조건이 감속 권고에 미친 영향은 무엇인가요?", null)
          }
        >
          기상 영향
        </Button>
      </div>

      <form
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
      >
        <TextField
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="선박 운항·속도 조정에 대해 질문하세요"
          aria-label="코파일럿 질문"
          className="flex-1"
        />
        <TextField
          type="number"
          step="0.1"
          min="1"
          max="30"
          value={proposedSpeed}
          onChange={(e) => setProposedSpeed(e.target.value)}
          placeholder="가정 속도 (kn)"
          aria-label="가정 속도"
          className="w-full sm:w-32"
        />
        <Button type="submit" variant="primary" size="sm" disabled={askMutation.isPending}>
          <Send className="size-3.5" />
          질문하기
        </Button>
      </form>
    </Panel>
  );
}

function ReceiveHistoryPanel({ items }: { items: readonly ReceiveHistoryItem[] }) {
  return (
    <Panel className="gap-0">
      <PanelHeader title="수신 이력" className="pb-3" />
      <ol className="flex flex-col">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.time}-${item.title}`} className="flex items-stretch gap-3">
              <p
                className={cn(
                  "w-11 shrink-0 text-label-md whitespace-nowrap",
                  item.pending ? "text-tertiary" : "text-primary",
                )}
              >
                {item.time}
              </p>
              <span className="flex w-2.5 shrink-0 flex-col items-center">
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    item.pending ? "border border-gray-300 bg-surface" : "bg-inverse",
                  )}
                />
                {!isLast && <span className="w-px flex-1 bg-gray-200" />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 pb-3.5">
                <p
                  className={cn("text-label-md", item.pending ? "text-secondary" : "text-primary")}
                >
                  {item.title}
                </p>
                <MetaList className="text-caption-md text-tertiary" items={item.meta} />
              </div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

const RESPONSE_OPTIONS: readonly {
  id: ResponseOptionId;
  title: string;
  Icon: (props: IconProps) => ReactNode;
}[] = [
  { id: "accept", title: "권고 수용", Icon: CheckIcon },
  { id: "adjust", title: "조정 요청", Icon: ClockIcon },
  { id: "reject", title: "수용 불가", Icon: AlertIcon },
];

function optionDescription(id: ResponseOptionId, recommendation: Recommendation) {
  const eta = recommendation.facts.find((fact) => fact.label === "Target ETA")?.value;
  switch (id) {
    case "accept":
      return `${recommendation.recommendedSpeedKn} kn로 감속해${eta ? ` ${eta}에` : ""} 도착합니다`;
    case "adjust":
      return "다른 속도나 도착 시각을 제안합니다";
    case "reject":
      return "기관·안전상 이유로 따를 수 없습니다";
  }
}

function ResponsePanel({
  recommendation,
  initialResponse,
  onRespond,
}: {
  recommendation: Recommendation;
  initialResponse?: CaptainResponse;
  onRespond: (response: CaptainResponse) => void;
}) {
  const [selected, setSelected] = useState<ResponseOptionId>(initialResponse?.option ?? "accept");
  const [memo, setMemo] = useState(initialResponse?.memo ?? "");

  return (
    <Panel className="w-100 shrink-0 gap-4">
      <h2 className="text-h4 text-primary">응답하기</h2>

      <dl className="flex flex-col py-1">
        {recommendation.facts.map((fact, index) => (
          <div
            key={fact.label}
            className={cn(
              "flex items-center justify-between gap-3 py-2.5",
              index < recommendation.facts.length - 1 && "border-b border-default",
            )}
          >
            <dt className="text-body-sm whitespace-nowrap text-secondary">{fact.label}</dt>
            <dd className="text-label-md whitespace-nowrap text-primary">
              {fact.status ? (
                <span
                  className={cn(
                    "flex items-center gap-1.5 text-caption-md",
                    toneTextClass[fact.status.tone],
                  )}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {fact.status.label}
                </span>
              ) : (
                fact.value
              )}
            </dd>
          </div>
        ))}
      </dl>

      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">응답 선택</legend>
        {RESPONSE_OPTIONS.map(({ id, title, Icon }) => {
          const checked = selected === id;
          return (
            <label
              key={id}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand",
                checked ? "border-brand" : "border-default hover:bg-page",
              )}
            >
              <input
                type="radio"
                name="captain-response"
                value={id}
                checked={checked}
                onChange={() => setSelected(id)}
                className="sr-only"
              />
              <Icon
                className={cn("size-4.5 shrink-0", checked ? "text-primary" : "text-secondary")}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-label-md text-primary">{title}</span>
                <span className="text-caption-md text-secondary">
                  {optionDescription(id, recommendation)}
                </span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "size-4.5 shrink-0 rounded-full bg-surface",
                  checked ? "border-5 border-brand" : "border border-gray-300",
                )}
              />
            </label>
          );
        })}
      </fieldset>

      <label className="flex flex-col gap-1.5">
        <span className="text-caption-md text-secondary">관제에 남길 메모 (선택)</span>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="예: 기관 점검으로 12 kn 이하 유지가 어렵습니다."
          className="h-22 resize-none rounded-md border border-default p-3 text-body-sm text-primary placeholder:text-tertiary focus:border-brand focus:outline-none"
        />
      </label>

      <div className="flex-1" />

      <div className="flex gap-2">
        {/* TODO: VHF 호출 연동 방식 확정 후 연결 */}
        <Button variant="outline" size="sm">
          VHF 호출
        </Button>
        <Button
          size="sm"
          className="flex-1"
          onClick={() => onRespond({ option: selected, memo: memo.trim() })}
        >
          응답 보내기
        </Button>
      </div>
    </Panel>
  );
}
