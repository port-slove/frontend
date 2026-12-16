import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { buttonClassName } from "@/shared/ui";

import { VoyageArt } from "./voyage-art";
import { XaiPreview } from "./xai-preview";

/*
 * 발표 자료(문제 정의 · 해결 방향 · 설명 가능한 AI · 기대 효과)에서 가져온 랜딩 섹션입니다.
 * 수치는 모두 자료에 적힌 출처의 값이며, 출처를 화면에 함께 표기합니다.
 */

const ADBI_SOURCE = "Hadland & Elhan-Kayalar, ADBI Working Paper 1479 (2024)";

export function SectionIntro({
  label,
  title,
  children,
}: {
  label: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <p className="text-h3 text-brand">{label}</p>
        <h2 className="text-display-md text-primary">{title}</h2>
      </div>
      {children && <p className="text-body-lg text-secondary">{children}</p>}
    </div>
  );
}

function Source({ children }: { children: ReactNode }) {
  return <p className="text-caption-md text-tertiary">{children}</p>;
}

const sectionClass =
  "mx-auto grid w-full max-w-300 items-center gap-12 px-6 py-20 md:py-28 lg:grid-cols-12 lg:gap-8";

const WAIT_SHARE = [
  { label: "대기 없음", pct: 81, className: "bg-gray-200 text-secondary" },
  { label: "기타 대기", pct: 6, className: "bg-blue-200 text-brand" },
  { label: "8시간 초과", pct: 13, className: "bg-brand text-on-brand" },
] as const;

export function ProblemSection() {
  return (
    <section className={sectionClass}>
      <div className="lg:col-span-5">
        <SectionIntro
          label="문제"
          title={
            <>
              평균으로는 보이지 않는
              <br />
              부산항의 대기
            </>
          }
        >
          절반 이상의 선박은 기다리지 않습니다. 대신 일부 선박의 긴 대기가 평균을 끌어올립니다.
        </SectionIntro>
      </div>

      <div className="flex flex-col gap-10 lg:col-span-6 lg:col-start-7">
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-body-sm text-secondary">평균 대기시간</span>
            <span className="text-display-lg text-primary tabular-nums">5.25시간</span>
          </div>
          <span className="pb-2 text-h1 text-tertiary" aria-label="같지 않음">
            ≠
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-body-sm text-secondary">중앙값</span>
            <span className="text-display-lg text-brand tabular-nums">0시간</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <p className="text-h3 text-primary">
            8시간 넘게 기다린 <span className="text-brand">13%</span>가 전체 대기시간의{" "}
            <span className="text-brand">80%</span>
          </p>
          <div className="flex h-12 gap-0.5 overflow-hidden rounded-xl">
            {WAIT_SHARE.map((item) => (
              <div
                key={item.label}
                className={cn(
                  "flex items-center justify-center text-label-md tabular-nums",
                  item.className,
                )}
                style={{ width: `${item.pct}%` }}
              >
                {item.pct >= 10 && `${item.pct}%`}
              </div>
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {WAIT_SHARE.map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-2 text-caption-md text-secondary"
              >
                <span className={cn("size-2.5 rounded-xs", item.className)} />
                {item.label} {item.pct}%
              </li>
            ))}
          </ul>
          <Source>{ADBI_SOURCE} · 2022년 부산항 컨테이너선 입항 5,258건</Source>
        </div>
      </div>
    </section>
  );
}

const HOURS = [0, 2, 4, 6, 8, 10, 12] as const;

export function JitSection() {
  return (
    <section className={cn(sectionClass, "border-t border-default")}>
      <div className="lg:col-span-5">
        <SectionIntro
          label="해결 방향"
          title={
            <>
              기다릴 시간을
              <br />
              운항에 쓴다면
            </>
          }
        >
          같은 시각에 접안하면서 항만 앞에서 기다리던 2시간을 감속 운항에 쓰면, 연료 소비와 탄소
          배출이 함께 줄어듭니다.
        </SectionIntro>
      </div>

      <figure
        aria-label="기존 운항과 JIT 운항 비교 가상 예시"
        className="flex flex-col gap-5 lg:col-span-6 lg:col-start-7"
      >
        <div className="relative flex flex-col gap-4 pr-2">
          <div className="flex flex-col gap-2">
            <span className="text-label-md text-secondary">기존 운항</span>
            <div className="flex h-12 gap-1">
              <div className="flex flex-[10] items-center rounded-l-xl bg-surface-muted px-4 text-label-md text-primary">
                운항 10시간
              </div>
              <div className="flex flex-[2] items-center justify-center rounded-r-xl bg-warning-subtle text-label-md text-warning">
                대기 2h
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-label-md text-brand">JIT 운항</span>
            <div className="flex h-12 items-center rounded-xl bg-linear-to-r from-brand to-brand-light px-4 text-label-md text-on-brand">
              감속 운항 12시간
            </div>
          </div>
          <div className="border-primary/40 absolute top-0 right-2 bottom-0 border-r-2 border-dashed" />
        </div>

        <div className="flex justify-between pr-2 text-caption-md text-tertiary tabular-nums">
          {HOURS.map((hour) => (
            <span key={hour}>{hour}h</span>
          ))}
        </div>
        <div className="flex items-center justify-between gap-4">
          <Source>가상 예시</Source>
          <span className="text-label-md text-primary">점선: 동일한 접안 시각</span>
        </div>
      </figure>
    </section>
  );
}

export function XaiSection() {
  return (
    <section className={cn(sectionClass, "border-t border-default")}>
      <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1">
        <SectionIntro
          label="설명 가능한 AI"
          title={
            <>
              점수 대신
              <br />
              이유와 다음 조치를
            </>
          }
        >
          근거 없는 점수로는 조치를 정할 수 없습니다. POPO는 어떤 항적 특성이 판정을 끌어올렸는지
          보여 주고, 우선할 조치와 VHF 교신·해경 통보 초안까지 함께 제시합니다.
        </SectionIntro>
      </div>
      <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
        <XaiPreview />
      </div>
    </section>
  );
}

const PRINCIPLES = [
  {
    title: "확정된 순서는 그대로",
    description: "입항 순서 변경안은 운영자가 승인한 뒤에만 적용합니다.",
  },
  {
    title: "감속이 허용된 선박에만",
    description: "감속 허용 여부를 확인할 수 없으면 속도 권고를 보류합니다.",
  },
  {
    title: "최종 판단은 사람이",
    description: "AI는 근거와 초안을 제시하고, 조치와 전송은 관제사와 선장이 확정합니다.",
  },
] as const;

const EFFECTS = [
  { value: "4~11%", label: "누적 대기시간 감소" },
  { value: "1,599~4,397톤", label: "연간 정박 중 온실가스 감축" },
] as const;

export function PrinciplesSection() {
  return (
    <section className="mx-auto flex w-full max-w-300 flex-col gap-12 border-t border-default px-6 py-20 md:py-28">
      <div className="max-w-160">
        <SectionIntro label="운영 원칙" title="기존 계약과 접안 우선권을 지키는 최적화" />
      </div>
      <ol className="grid gap-8 md:grid-cols-3">
        {PRINCIPLES.map((item, index) => (
          <li key={item.title} className="flex flex-col gap-3 border-t-2 border-brand pt-5">
            <span className="text-label-md text-brand tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-h3 text-primary">{item.title}</span>
            <span className="text-body-sm text-secondary">{item.description}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function EffectsSection() {
  return (
    <section className={cn(sectionClass, "border-t border-default")}>
      <div className="lg:col-span-5">
        <SectionIntro label="기대 효과" title="덜 기다리고, 덜 태우는 항만">
          부산항 데이터로 JIT 입항을 시뮬레이션한 선행 연구가 개선 가능성을 확인했습니다.
        </SectionIntro>
      </div>
      <div className="flex flex-col gap-8 lg:col-span-6 lg:col-start-7">
        <div className="grid gap-8 sm:grid-cols-2">
          {EFFECTS.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <span className="text-display-md text-brand tabular-nums">{item.value}</span>
              <span className="text-body-md text-secondary">{item.label}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1 rounded-2xl bg-page p-4">
          <p className="text-label-md text-primary">
            선행 연구의 추정치이며, POPO 자체 성과가 아닙니다.
          </p>
          <Source>
            {ADBI_SOURCE} · 2022년 부산항 데이터 기반 JIT 시뮬레이션. POPO의 효과는 동일 조건 비교
            실험으로 검증할 예정입니다.
          </Source>
        </div>
      </div>
    </section>
  );
}

export function ClosingSection() {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-brand to-brand-light">
      <div className="relative mx-auto flex w-full max-w-300 flex-col items-start gap-8 px-6 py-20 md:flex-row md:items-end md:justify-between md:py-24">
        {/* 문구와 버튼 사이 빈 공간에만 그려 버튼과 겹치지 않게 합니다. */}
        <VoyageArt className="pointer-events-none absolute inset-y-0 right-1/4 left-2/5 hidden h-full md:block" />
        <div className="relative z-10">
          {/* 높이를 늘리지 않도록 위쪽 여백 안에 띄워 둡니다. */}
          <span className="absolute -top-8 left-0 h-1 w-16 rounded-full bg-white" />
          <p className="text-display-md text-on-brand">
            신뢰할 수 있는 데이터에서
            <br />더 효율적인 항만 운영으로.
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-2">
          <Link
            href="/admin"
            className={buttonClassName({
              variant: "outline",
              size: "md",
              className: "border-transparent text-brand",
            })}
          >
            항만관리자로 시작
          </Link>
          <Link
            href="/captain"
            className={buttonClassName({
              variant: "primary",
              size: "md",
              className: "bg-brand-pressed hover:bg-blue-800",
            })}
          >
            선장으로 시작
          </Link>
        </div>
      </div>
    </section>
  );
}
