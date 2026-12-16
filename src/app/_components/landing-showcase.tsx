import { Anchor, Radio, Ship } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { ArrowRightIcon, buttonClassName, PopoMark } from "@/shared/ui";

import { LandingAuthNav } from "./landing-auth-nav";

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

const ROLES = [
  {
    role: "항만관리자",
    title: "접근 선박과 선석 일정을 한 화면에서",
    description:
      "실시간 AIS 위치로 이상 항적을 골라내고, 선석 가용시각에 맞춘 감속 권고를 승인해 전송합니다.",
    points: [
      "항해 중 · 묘박 · 검증 필요 선박 지도 필터링",
      "신뢰도 미달 선박 자동 보류와 조치 이력",
      "선석 타임라인 기반 목표 도착시각 산출",
    ],
    href: "/admin",
    cta: "관리자 콘솔 열기",
  },
  {
    role: "선장",
    title: "선석 대기 없이 들어오는 권고 속도",
    description:
      "관제실이 산출한 목표 도착시각과 권고 속도를 확인하고, 절감 효과를 검토한 뒤 응답합니다.",
    points: [
      "기준점까지 남은 거리와 현재 SOG 기반 ETA 비교",
      "선박 제원별 연료 절감량과 tCO₂ 감축량",
      "권고 수용 또는 운항 사유를 붙인 조정 응답",
    ],
    href: "/captain",
    cta: "선장 포털 열기",
  },
] as const;

const FLOW = [
  {
    title: "실시간 선박 지도",
    detail: "실제 위·경도 위에 운항 상태별 선박을 표시하고, 선택한 선박의 상세 정보를 띄웁니다.",
    href: "/admin/map",
  },
  {
    title: "AIS 신뢰도 · 이상 탐지",
    detail:
      "위치 점프와 SOG 불일치를 규칙으로 감점하고 AI 점수를 더해, 검증 전에는 권고와 배정을 보류합니다.",
    href: "/admin/reliability",
  },
  {
    title: "JIT 입항 속도",
    detail:
      "선석 가용시각에 필요한 속력을 계산하고, 3제곱 법칙으로 연료 절감량과 탄소 감축량을 비교합니다.",
    href: "/admin/optimization",
  },
  {
    title: "선석 스케줄 · 선장 응답",
    detail:
      "선석별 점유 시각을 타임라인으로 보고, 권고 전송부터 선장의 수용까지 한 흐름으로 잇습니다.",
    href: "/admin/berths",
  },
] as const;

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
        item.filled ? "bg-brand text-on-brand" : "border border-blue-400 bg-surface text-brand",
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
      className="group flex flex-col gap-3 overflow-hidden mask-x-from-85% mask-x-to-100% md:gap-5"
    >
      {KEYWORD_ROWS.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className={cn(
            "flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none",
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

function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 lg:col-span-4">
      <h2 className="text-h1 text-brand">{title}</h2>
      {children && <p className="text-body-sm text-secondary">{children}</p>}
    </div>
  );
}

export function LandingShowcase() {
  return (
    <div className="flex flex-1 flex-col bg-surface break-keep">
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
        <div className="mx-auto w-full max-w-300 px-6">
          <section className="grid gap-6 pt-16 pb-14 md:pt-24 lg:grid-cols-12 lg:gap-10">
            <h1 className="text-display-lg text-brand lg:col-span-5">
              기다리지 않는
              <br />
              입항을 위해
            </h1>
            <div className="flex flex-col gap-6 lg:col-span-7 lg:pt-1">
              <p className="text-body-md text-secondary">
                POPO는 항만관리자와 선장이 같은 항적·선석 데이터를 보고 입항 속도를 맞추는 관제
                플랫폼입니다. AIS가 믿을 만한지 먼저 확인하고, 선석이 비는 시각에 맞춰 감속을 권고해
                묘박 대기와 연료 소모를 줄입니다.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href="/admin" className={buttonClassName({ variant: "primary", size: "md" })}>
                  항만관리자로 시작
                </Link>
                <Link
                  href="/captain"
                  className={buttonClassName({ variant: "outline", size: "md" })}
                >
                  선장으로 시작
                </Link>
              </div>
            </div>
          </section>
        </div>

        <section className="py-12 md:py-20">
          <KeywordMarquee />
        </section>

        <div className="mx-auto w-full max-w-300 px-6">
          <section className="grid gap-10 border-t border-default py-16 md:py-24 lg:grid-cols-12">
            <SectionHeading title="두 개의 화면">
              같은 데이터를 관제실과 브리지에서 각자 필요한 만큼만 봅니다.
            </SectionHeading>
            <div className="grid gap-12 sm:grid-cols-2 lg:col-span-8">
              {ROLES.map((item) => (
                <article key={item.role} className="flex flex-col gap-4">
                  <span className="text-label-md text-brand">{item.role}</span>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-h3 text-primary">{item.title}</h3>
                    <p className="text-body-sm text-secondary">{item.description}</p>
                  </div>
                  <ul className="flex flex-col gap-2 border-l-2 border-blue-100 pl-4">
                    {item.points.map((point) => (
                      <li key={point} className="text-body-sm text-primary">
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={item.href}
                    className="group mt-1 inline-flex items-center gap-1 self-start text-label-md text-brand"
                  >
                    {item.cta}
                    <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-t border-default py-16 md:py-24 lg:grid-cols-12">
            <SectionHeading title="운영 흐름">
              수신한 항적을 검증하고, 선석에 맞춰 속도를 권고하고, 응답을 받기까지.
            </SectionHeading>
            <ol className="flex flex-col lg:col-span-8">
              {FLOW.map((step, index) => (
                <li key={step.href} className="border-b border-default first:border-t">
                  <Link
                    href={step.href}
                    className="group grid grid-cols-[2.5rem_1fr_auto] items-start gap-4 py-6 transition-colors hover:bg-brand-subtle md:px-4"
                  >
                    <span className="pt-0.5 text-label-md text-tertiary tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="text-h4 text-primary group-hover:text-brand">
                        {step.title}
                      </span>
                      <span className="text-body-sm text-secondary">{step.detail}</span>
                    </span>
                    <ArrowRightIcon className="mt-1 size-5 text-tertiary transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </main>

      <footer className="border-t border-default">
        <div className="mx-auto flex max-w-300 items-center justify-between gap-4 px-6 py-6">
          <span className="text-caption-md text-tertiary">POPO · 항만 입항 관리 플랫폼</span>
          <span className="text-caption-md text-tertiary">인천항</span>
        </div>
      </footer>
    </div>
  );
}
