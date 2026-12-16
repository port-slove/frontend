"use client";

import { toRecommendationView } from "@/app/(captain)/captain/_components/arrival-recommendation";
import { CAPTAIN_NAV_ITEMS } from "@/app/(captain)/captain/_components/captain-sidebar";
import {
  CopilotPanelView,
  RecommendationReceived,
} from "@/app/(captain)/captain/_components/recommendation-received";
import { BellIcon, Sidebar, SidebarLabel, sidebarNavItemClassName } from "@/shared/ui";

import {
  previewCaptainHistory,
  previewCaptainRecommendation,
  previewCopilotAnswer,
} from "./landing-preview-fixtures";

/*
 * 선장 도착 권고(/captain) 화면 예시.
 * 실제 화면 컴포넌트를 그대로 쓰고, AI 코파일럿 답변과 권고 데이터만 고정 예시 값을 넘깁니다.
 */

const noop = () => {};

export function CaptainPreview() {
  return (
    <div className="flex h-full bg-page">
      <Sidebar
        items={CAPTAIN_NAV_ITEMS}
        activeHref="/captain"
        showSearch={false}
        onCollapsedChange={noop}
        userName="선장"
        userSubtitle={`MMSI ${previewCaptainRecommendation.mmsi}`}
        className="h-full"
        footer={
          <button type="button" className={sidebarNavItemClassName(false)}>
            <BellIcon />
            <SidebarLabel>알림</SidebarLabel>
          </button>
        }
      />

      {/* src/app/(captain)/captain/layout.tsx 의 main 과 같은 여백 */}
      <main className="flex min-w-0 flex-1 flex-col gap-5 px-10 pt-8 pb-12">
        <RecommendationReceived
          recommendation={toRecommendationView(previewCaptainRecommendation)}
          history={previewCaptainHistory}
          onRespond={noop}
          copilot={
            <CopilotPanelView
              answer={<p className="whitespace-pre-line">{previewCopilotAnswer}</p>}
              question=""
              onQuestionChange={noop}
              proposedSpeed=""
              onProposedSpeedChange={noop}
              onAsk={noop}
            />
          }
        />
      </main>
    </div>
  );
}
