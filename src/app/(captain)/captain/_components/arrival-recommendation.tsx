"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { type CaptainRecommendationDto, opsApi, opsQueries } from "@/shared/api/ops";
import { Card } from "@/shared/ui";

import { RecommendationReceived } from "./recommendation-received";
import { ResponseComplete } from "./response-complete";
import type { CaptainResponse, ReceiveHistoryItem, Recommendation, ResponseResult } from "./types";

function toRecommendationView(dto: CaptainRecommendationDto): Recommendation {
  return {
    sender: { org: dto.sender.org, operator: dto.sender.person },
    receivedAt: dto.received_at,
    now: dto.received_at,
    deadline: { at: dto.target_eta, remaining: "응답 대기 중" },
    currentSpeedKn: dto.current_speed,
    recommendedSpeedKn: dto.recommended_speed,
    summary: `${dto.berth} 선석 가용 시각(${dto.target_eta})에 맞춰 ${dto.recommended_speed}로 감속 권고가 도착했습니다.`,
    compare: [
      {
        label: "권고 속도",
        current: dto.current_speed,
        recommended: dto.recommended_speed,
        diff: dto.speed_delta,
        diffTone: "success",
      },
      {
        label: "예상 도착(ETA)",
        current: dto.current_eta,
        recommended: dto.target_eta,
        diff: "선석 동기화",
        diffTone: "default",
      },
      {
        label: "연료 절감",
        current: "기준 소모",
        recommended: dto.fuel_saved,
        diff: `CO₂ ${dto.co2_saved} 감축`,
        diffTone: "success",
      },
    ],
    weather: [`인천항 접근 ${dto.distance_nm}`, `배정 선석 ${dto.berth}`],
    facts: [
      { label: "대상 선박", value: `${dto.vessel_name} (${dto.imo})` },
      { label: "MMSI", value: String(dto.mmsi) },
      { label: "배정 선석", value: dto.berth },
      {
        label: "현재 상태",
        value: dto.status === "accepted" ? "수용 완료" : "수신 완료",
        status: {
          label: dto.status === "accepted" ? "수용" : "응답 대기",
          tone: dto.status === "accepted" ? "success" : "warning",
        },
      },
    ],
  };
}

function toResponseResult(
  dto: CaptainRecommendationDto,
  response: CaptainResponse,
): ResponseResult {
  const statusTitle =
    response.option === "accept"
      ? "권고 수용 응답을 전송했습니다"
      : response.option === "adjust"
        ? "속도 조정 요청을 전송했습니다"
        : "권고 수용 불가 응답을 전송했습니다";
  return {
    sentAt: dto.received_at,
    now: dto.received_at,
    title: statusTitle,
    description: `${dto.sender.org}에 운항 응답이 실시간 반영되었습니다.`,
    steps: [
      { label: ["권고 수신"], meta: [dto.received_at], state: "done" },
      { label: ["선장 응답 전송"], meta: ["방금"], state: "done" },
      { label: ["관제실 확인"], meta: [dto.berth], state: "current" },
    ],
    confirmedInfo: [
      { label: "대상 선박", values: [dto.vessel_name, `MMSI ${dto.mmsi}`] },
      { label: "적용 속도", values: [dto.recommended_speed], tone: "success" },
      { label: "목표 도착시각", values: [dto.target_eta] },
      { label: "메모", values: [response.memo || "—"] },
    ],
    messages: [
      {
        from: "control",
        sender: [dto.sender.org, dto.sender.person],
        time: dto.received_at,
        text: `${dto.berth} 입항 스케줄 기준 ${dto.recommended_speed} 권고를 전송했습니다.`,
      },
      {
        from: "vessel",
        sender: [dto.vessel_name],
        time: "방금",
        text: response.memo || "확인 후 응답을 전송했습니다.",
      },
    ],
  };
}

export function ArrivalRecommendation() {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery(opsQueries.captainRecommendation());
  const [response, setResponse] = useState<CaptainResponse>();
  const [sent, setSent] = useState(false);

  const respondMutation = useMutation({
    mutationFn: ({ dispatchId, next }: { dispatchId: number; next: CaptainResponse }) =>
      opsApi.respondCaptainRecommendation(dispatchId, {
        option: next.option,
        note: next.memo,
      }),
    onSuccess: (_res, variables) => {
      setResponse(variables.next);
      setSent(true);
      queryClient.invalidateQueries({ queryKey: opsQueries.all() });
    },
  });

  if (isPending) {
    return (
      <Card variant="flat" className="p-8 text-center text-body-sm text-secondary">
        도착 권고 정보를 불러오는 중입니다...
      </Card>
    );
  }

  const dto = data?.recommendation;
  if (!dto) {
    return (
      <Card variant="flat" className="p-8 text-center text-body-sm text-secondary">
        현재 수신된 도착 권고가 없습니다.
      </Card>
    );
  }

  const recommendation = toRecommendationView(dto);
  const history: ReceiveHistoryItem[] = (data?.history ?? []).map((item) => ({
    time: item.time,
    title: item.label,
    meta: [dto.sender.org],
  }));

  if (sent && response) {
    return (
      <ResponseComplete
        senderOrg={recommendation.sender.org}
        response={response}
        result={toResponseResult(dto, response)}
        onChangeResponse={() => setSent(false)}
      />
    );
  }

  return (
    <RecommendationReceived
      recommendation={recommendation}
      history={history}
      initialResponse={response}
      onRespond={(next) => {
        respondMutation.mutate({ dispatchId: dto.id, next });
      }}
    />
  );
}
