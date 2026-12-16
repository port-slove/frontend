import { Anchor, Radio, Ship } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { buttonClassName, PopoMark } from "@/shared/ui";

import { AdminPreview } from "./admin-preview";
import { CaptainPreview } from "./captain-preview";
import { ADMIN_PREVIEW_SIZE, CAPTAIN_PREVIEW_SIZE } from "./landing-preview-fixtures";
import { LandingAuthNav } from "./landing-auth-nav";
import {
  ClosingSection,
  EffectsSection,
  JitSection,
  PrinciplesSection,
  ProblemSection,
  SectionIntro,
  XaiSection,
} from "./landing-sections";
import { BrowserFrame, type Callout, Callouts } from "./preview-frame";
import { ScaledPreview } from "./scaled-preview";

type KeywordItem =
  | { kind: "pill"; label: string; filled?: boolean }
  | { kind: "icon"; icon: ReactNode; label: string };

/** 줄마다 방향을 엇갈려 가로로 흐르는 키워드 띠입니다. */
const KEYWORD_ROWS: { reverse?: boolean; items: KeywordItem[] }[] = [
  {
    items: [
      { kind: "pill", label: "실시간 AIS" },
      { kind: "pill", label: "신뢰도 검증", filled: true },
      { kind: "icon", icon: <Radio />, label: "AIS 수신" },
      { kind: "pill", label: "이상 항적" },
      { kind: "pill", label: "위치 점프" },
      { kind: "pill", label: "자동 보류", filled: true },
    ],
  },
  {
    reverse: true,
    items: [
      { kind: "pill", label: "선석 동기화" },
      { kind: "pill", label: "감속 권고" },
      { kind: "pill", label: "JIT 입항", filled: true },
      { kind: "icon", icon: <Anchor />, label: "선석" },
      { kind: "pill", label: "목표 도착시각" },
      { kind: "pill", label: "묘박 대기" },
    ],
  },
  {
    items: [
      { kind: "pill", label: "연료 절감", filled: true },
      { kind: "icon", icon: <Ship />, label: "선박" },
      { kind: "pill", label: "탄소 감축" },
      { kind: "pill", label: "수용 응답" },
      { kind: "pill", label: "조정 사유" },
      { kind: "pill", label: "브리지 포털", filled: true },
    ],
  },
];

/** 서비스 화면 링크는 랜딩에서 이동하지 않도록 막아 둡니다 (disabled). */
const FOOTER_LINKS: readonly {
  title: string;
  links: readonly { label: string; href: string; disabled?: boolean }[];
}[] = [
  {
    title: "서비스",
    links: [
      { label: "항만관리자 포털", href: "/admin", disabled: true },
      { label: "선장 포털", href: "/captain", disabled: true },
    ],
  },
  {
    title: "계정",
    links: [
      { label: "로그인", href: "/login" },
      { label: "회원가입", href: "/signup" },
    ],
  },
];

const ADMIN_CALLOUTS: Callout[] = [
  {
    title: "신뢰도 검증",
    description: "AIS 위치 오류·이상 항적을 자동으로 탐지",
    position: "lg:top-[26%] lg:-left-10",
  },
  {
    title: "도착시간 예측",
    description: "기상·조류를 반영해 선박별 도착시간 예측",
    position: "lg:top-[62%] lg:-right-6",
  },
  {
    title: "입항 순서 최적화",
    description: "대기를 줄이는 입항 순서와 권고 속도 추천",
    position: "lg:-bottom-8 lg:left-[22%]",
  },
];

const CAPTAIN_CALLOUTS: Callout[] = [
  {
    title: "권고 속도 수신",
    description: "감속 이유와 연료·CO₂ 절감량을 함께 확인",
    position: "lg:-top-7 lg:-right-6",
  },
  {
    title: "한 번에 응답",
    description: "수용 · 조정 · 불가를 관제실로 바로 전송",
    position: "lg:-right-6 lg:-bottom-8",
  },
];

function Keyword({ item }: { item: KeywordItem }) {
  if (item.kind === "icon") {
    return (
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-brand md:size-20 [&_svg]:size-6 [&_svg]:stroke-[1.75] md:[&_svg]:size-9">
        {item.icon}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex h-12 shrink-0 items-center rounded-full px-6 text-h4 whitespace-nowrap md:h-20 md:px-10 md:text-h1",
        item.filled
          ? "bg-linear-to-b from-brand to-brand-pill text-on-brand"
          : "border border-blue-400 bg-surface text-brand",
      )}
    >
      {item.label}
    </span>
  );
}

function KeywordMarquee() {
  return (
    <div
      aria-hidden
      className="flex flex-col gap-3 overflow-hidden mask-x-from-85% mask-x-to-100% md:gap-5"
    >
      {KEYWORD_ROWS.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className={cn(
            "flex w-max animate-marquee motion-reduce:animate-none",
            row.reverse && "[animation-direction:reverse]",
          )}
        >
          {/* 트랙을 두 벌 이어 붙여야 -50% 지점에서 처음과 같은 모습이 됩니다. 넓은 화면을 채우려고 한 벌에 두 번 넣습니다. */}
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-3 pr-3 md:gap-5 md:pr-5">
              {[...row.items, ...row.items].map((item, index) => (
                <Keyword key={`${item.label}-${index}`} item={item} />
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function LandingShowcase() {
  return (
    <div className="flex flex-1 flex-col overflow-x-clip bg-surface break-keep">
      <header className="border-b border-default">
        <div className="mx-auto flex max-w-300 items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-primary">
            <PopoMark className="size-6" />
            <span className="text-h4">POPO</span>
          </Link>
          <LandingAuthNav />
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="mx-auto grid w-full max-w-300 items-center gap-12 px-6 pt-16 pb-20 md:pt-24 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="flex flex-col gap-4">
              <p className="text-h3 text-brand">서비스 소개</p>
              <h1 className="text-display-lg text-primary">
                기다리는 시간을
                <br />
                운항하는 시간으로
              </h1>
            </div>
            <p className="text-body-lg text-secondary">
              POPO는 선박 데이터를 검증하고 도착시간을 예측해, 운영자가 입항 순서와 운항 속도를 한
              화면에서 결정하도록 돕습니다.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin"
                className={buttonClassName({
                  variant: "primary",
                  size: "md",
                })}
              >
                항만관리자로 시작
              </Link>
              <Link
                href="/captain"
                className={buttonClassName({
                  variant: "outline",
                  size: "md",
                })}
              >
                선장으로 시작
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-7">
            <BrowserFrame label="항만관리자 운영 현황 화면 예시">
              <ScaledPreview {...ADMIN_PREVIEW_SIZE}>
                <AdminPreview />
              </ScaledPreview>
            </BrowserFrame>
            <Callouts items={ADMIN_CALLOUTS} />
          </div>
        </section>

        <section className="py-12 md:py-20">
          <KeywordMarquee />
        </section>

        <ProblemSection />
        <JitSection />
        <XaiSection />

        <section className="mx-auto grid w-full max-w-300 items-center gap-12 border-t border-default px-6 py-20 md:py-28 lg:grid-cols-12 lg:gap-8">
          <div className="relative lg:order-2 lg:col-span-7">
            <BrowserFrame label="선장 포털 도착 권고 화면 예시">
              <ScaledPreview {...CAPTAIN_PREVIEW_SIZE}>
                <CaptainPreview />
              </ScaledPreview>
            </BrowserFrame>
            <Callouts items={CAPTAIN_CALLOUTS} start={4} />
          </div>
          <div className="lg:order-1 lg:col-span-5">
            <SectionIntro
              label="선장 포털"
              title={
                <>
                  지시가 아닌
                  <br />
                  근거 있는 제안으로
                </>
              }
            >
              선장은 권고 속도와 함께 왜 이 속도인지 설명을 받습니다. 기관 사정으로 감속이 어렵다면
              조건을 말하고, 다시 계산된 결과를 보고 응답합니다.
            </SectionIntro>
          </div>
        </section>
        <PrinciplesSection />
        <EffectsSection />
        <ClosingSection />
      </main>

      <footer className="bg-page">
        <div className="mx-auto flex max-w-300 flex-col gap-10 px-6 pt-12 pb-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-col gap-3">
              <Link href="/" className="flex items-center gap-2 text-primary">
                <PopoMark className="size-6" />
                <span className="text-h4">POPO</span>
              </Link>
              <p className="text-body-sm text-secondary">
                선박 데이터 검증부터 도착 권고까지,
                <br />
                항만 입항을 한 화면에서 관리합니다.
              </p>
            </div>
            <nav aria-label="바로가기" className="flex gap-12">
              {FOOTER_LINKS.map((group) => (
                <div key={group.title} className="flex flex-col gap-3">
                  <p className="text-label-sm text-tertiary">{group.title}</p>
                  <ul className="flex flex-col gap-2">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        {link.disabled ? (
                          <span
                            aria-disabled="true"
                            className="cursor-not-allowed text-body-sm text-secondary"
                          >
                            {link.label}
                          </span>
                        ) : (
                          <Link
                            href={link.href}
                            className="text-body-sm text-secondary hover:text-primary"
                          >
                            {link.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
          <div className="flex flex-col gap-1 border-t border-default pt-6 text-caption-md text-tertiary md:flex-row md:justify-between">
            <span>© POPO · 항만 입항 관리 플랫폼</span>
            <span>지도 © OpenStreetMap · OpenSeaMap · 기상 정보 기상청</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
