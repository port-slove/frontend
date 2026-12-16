import { VesselXaiView } from "@/app/(admin)/admin/reliability/_components/vessel-xai-panel";

import { previewBriefing, previewXai } from "./landing-preview-fixtures";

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
