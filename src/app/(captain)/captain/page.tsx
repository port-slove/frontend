import { ArrivalRecommendation } from "./_components/arrival-recommendation";
import { receiveHistoryFixture, recommendationFixture, responseResultFixture } from "./_fixtures";

export default function Page() {
  // TODO: 백엔드 API 연동 — 선박용 권고 수신·응답 API 가 생기면 fixture 대신 TanStack Query 로 조회
  return (
    <ArrivalRecommendation
      recommendation={recommendationFixture}
      history={receiveHistoryFixture}
      result={responseResultFixture}
    />
  );
}
