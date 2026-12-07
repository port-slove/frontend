"use client";

import { useState } from "react";

import { RecommendationReceived } from "./recommendation-received";
import { ResponseComplete } from "./response-complete";
import type { ReceiveHistoryItem, Recommendation, ResponseResult } from "./types";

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
  const [responded, setResponded] = useState(false);

  if (responded) {
    return (
      <ResponseComplete
        senderOrg={recommendation.sender.org}
        result={result}
        onChangeResponse={() => setResponded(false)}
      />
    );
  }

  return (
    <RecommendationReceived
      recommendation={recommendation}
      history={history}
      // TODO: 백엔드 API 연동 — 선택한 응답(option)과 메모를 전송하는 mutation 으로 교체
      onRespond={() => setResponded(true)}
    />
  );
}
