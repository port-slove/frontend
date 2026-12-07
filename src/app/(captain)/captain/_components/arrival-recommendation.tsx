"use client";

import { useState } from "react";

import { RecommendationReceived } from "./recommendation-received";
import { ResponseComplete } from "./response-complete";
import type { CaptainResponse, ReceiveHistoryItem, Recommendation, ResponseResult } from "./types";

export interface ArrivalRecommendationProps {
  recommendation: Recommendation;
  history: readonly ReceiveHistoryItem[];
  result: ResponseResult;
}

/**
 * 도착 권고 수신 → 응답 완료 화면 전환.
 * 응답 전송 API 가 없어 화면 상태만 바꿉니다(네트워크 요청 없음).
 */
export function ArrivalRecommendation({
  recommendation,
  history,
  result,
}: ArrivalRecommendationProps) {
  const [response, setResponse] = useState<CaptainResponse>();
  const [sent, setSent] = useState(false);

  if (sent && response) {
    return (
      <ResponseComplete
        senderOrg={recommendation.sender.org}
        response={response}
        result={result}
        onChangeResponse={() => setSent(false)}
      />
    );
  }

  return (
    <RecommendationReceived
      recommendation={recommendation}
      history={history}
      initialResponse={response}
      // TODO: 백엔드 API 연동 — 선택한 응답(option)과 메모를 전송하는 mutation 으로 교체
      onRespond={(next) => {
        setResponse(next);
        setSent(true);
      }}
    />
  );
}
