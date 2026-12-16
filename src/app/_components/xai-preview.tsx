import { VesselXaiView } from "@/app/(admin)/admin/reliability/_components/vessel-xai-panel";

import { previewBriefing, previewXai } from "./landing-preview-fixtures";

/*
 * 신뢰도 검사(/admin/reliability) 화면의 XAI 패널 예시.
 * 실제 패널 컴포넌트를 그대로 쓰고, 데이터만 고정 예시 값을 넘깁니다.
 */
export function XaiPreview() {
  return (
    <figure
      role="img"
      aria-label="신뢰도 검사 화면의 AI 판단 근거 예시"
      inert
      className="rounded-3xl border border-default bg-page p-4 shadow-lg select-none"
    >
      <VesselXaiView xai={previewXai} briefing={previewBriefing} />
    </figure>
  );
}
