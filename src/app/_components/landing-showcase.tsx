"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { authApi, authQueries, type UserRole } from "@/shared/api/auth";
import {
  Button,
  buttonClassName,
  CalendarIcon,
  Card,
  Chip,
  ClockIcon,
  LogoIcon,
  Segmented,
  ShieldCheckIcon,
  TargetIcon,
} from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

const ROLE_TABS = ["항만관리자", "선장"] as const;
type RoleTab = (typeof ROLE_TABS)[number];
const ROLE_LABELS: Record<UserRole, RoleTab> = {
  admin: "항만관리자",
  captain: "선장",
};

const ROLE_PREVIEW: Record<
  UserRole,
  {
    badge: string;
    title: string;
    description: string;
    href: string;
    cta: string;
    metrics: { label: string; value: string; hint: string }[];
    highlights: string[];
  }
> = {
  admin: {
    badge: "VTS · 항만 운영 관제",
    title: "인천항 접근 선박과 선석 일정을 한눈에 관제",
    description:
      "실시간 AIS 위치와 OpenSeaMap 지도를 기반으로 이상 항적을 선별하고, 선석 가용시각에 맞춘 JIT 감속 권고를 승인·전송합니다.",
    href: "/admin",
    cta: "항만관리자 콘솔 열기",
    metrics: [
      { label: "지도 관제", value: "실시간 AIS", hint: "OpenSeaMap 레이어" },
      { label: "신뢰도 검사", value: "규칙 + AI", hint: "40점 기준 자동 보류" },
      { label: "연료·탄소", value: "3제곱 법칙", hint: "절감량 즉시 산출" },
    ],
    highlights: [
      "항해 중 · 묘박 · 검증 필요 선박 실시간 지도 필터링",
      "신뢰도 미달 선박 자동 보류 및 VTS·해경 조치 이력 관리",
      "선석 타임라인 기반 목표 도착시각(Target ETA) 최적화",
    ],
  },
  captain: {
    badge: "선박 운항 · 브리지 포털",
    title: "선석 대기 없는 입항을 위한 권고 속도 수신",
    description:
      "항만 관제실이 산출한 목표 도착시각과 최적 항해 속도를 확인하고, 연료·CO₂ 절감 효과를 검토한 뒤 수용 여부를 응답합니다.",
    href: "/captain",
    cta: "선장 포털 열기",
    metrics: [
      { label: "권고 속도", value: "JIT 감속", hint: "불필요한 묘박 방지" },
      { label: "목표 도착", value: "Target ETA", hint: "선석 가용시각 동기화" },
      { label: "응답 처리", value: "수용 · 조정", hint: "실시간 상태 공유" },
    ],
    highlights: [
      "항만 기준점까지 남은 거리와 현재 SOG 기반 ETA 비교",
      "선박 제원별 연료 절감량 및 탄소 감축량(tCO₂) 확인",
      "원클릭 권고 수용 또는 운항 사유 기반 조정 응답",
    ],
  },
};

const FEATURES = [
  {
    id: "map",
    title: "실시간 선박 지도 관제",
    summary: "OpenStreetMap · OpenSeaMap 기반 항만 레이어와 선박 마커",
    detail:
      "고정 이미지 대신 실제 위·경도 좌표계 위에 선박의 운항 상태(항해 중, 묘박, 검증 필요)를 표시하고 줌·팬 및 선박 선택 상세 패널을 제공합니다.",
    href: "/admin/map",
    linkLabel: "지도 관제 바로가기",
    icon: TargetIcon,
  },
  {
    id: "reliability",
    title: "AIS 신뢰도 & AI 이상 탐지",
    summary: "위치 점프·SOG 불일치 규칙 검증과 Transformer 이상 판정",
    detail:
      "수신된 AIS 원문을 가공 없이 보존하면서 100점 감점식 신뢰도와 AI NLL 점수를 계산해 검증 전 권고·선석 배정을 자동으로 보류합니다.",
    href: "/admin/reliability",
    linkLabel: "신뢰도 검사 보기",
    icon: ShieldCheckIcon,
  },
  {
    id: "jit",
    title: "JIT 입항 속도 최적화",
    summary: "선석 가용시각에 맞춘 권고 속도와 연료·CO₂ 절감량 추정",
    detail:
      "현재 속력 대비 필요 속력을 계산해 선석 대기 시간을 줄이고, 3제곱 법칙 기반 연료 절감량과 탄소 배출 감축량을 비교합니다.",
    href: "/admin/optimization",
    linkLabel: "입항 최적화 보기",
    icon: ClockIcon,
  },
  {
    id: "berth",
    title: "선석 스케줄 & 선장 응답 연동",
    summary: "선석 타임라인부터 선장 포털의 권고 수용까지 단일 흐름",
    detail:
      "선석별 점유·가용 시각을 타임라인으로 확인하고, 항만관리자의 권고 전송과 선장의 수용 응답이 하나의 운영 흐름으로 연결됩니다.",
    href: "/admin/berths",
    linkLabel: "선석 스케줄 보기",
    icon: CalendarIcon,
  },
] as const;

export function LandingShowcase() {
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = useState<UserRole>("admin");
  const [activeFeatureId, setActiveFeatureId] = useState<string>(FEATURES[0].id);

  const { data: currentUser } = useQuery(authQueries.me());
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authQueries.me().queryKey });
    },
  });

  const preview = ROLE_PREVIEW[selectedRole];
  const activeFeature = FEATURES.find((item) => item.id === activeFeatureId) ?? FEATURES[0];

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-page">
      <div className="pointer-events-none absolute -top-48 right-0 size-140 rounded-full bg-brand-subtle opacity-80 blur-3xl" />

      <header className="relative z-10 border-b border-default bg-surface/85 backdrop-blur-glass">
        <div className="mx-auto flex max-w-300 items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-brand text-on-brand shadow-xs">
              <LogoIcon className="size-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-h4 text-primary">POPO</span>
              <span className="hidden text-caption-md text-tertiary sm:inline">
                항만 입항 관리 플랫폼
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            {currentUser ? (
              <>
                <Chip tone="brand">
                  {currentUser.role === "admin" ? "항만관리자" : "선장"} · {currentUser.name}
                </Chip>
                <Link
                  href={currentUser.role === "admin" ? "/admin" : "/captain"}
                  className={buttonClassName({ variant: "primary", size: "sm" })}
                >
                  대시보드
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                >
                  로그아웃
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" className={buttonClassName({ variant: "ghost", size: "sm" })}>
                  로그인
                </Link>
                <Link
                  href="/signup"
                  className={buttonClassName({ variant: "primary", size: "sm" })}
                >
                  회원가입
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-300 flex-1 flex-col gap-12 px-6 py-12">
        <section className="grid items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div className="flex items-center gap-2 self-start rounded-full border border-default bg-surface px-3 py-1.5 shadow-xs">
              <span className="size-2 rounded-full bg-success" />
              <span className="text-caption-md text-secondary">
                인천항 실시간 AIS · 기상 관제 연동
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="text-display-md text-primary">
                AIS 신뢰도 검증부터
                <br />
                선석 JIT 최적화까지
              </h1>
              <p className="text-body-lg text-secondary">
                항만관리자와 선장이 하나의 실시간 항적·선석 데이터로 입항 속도를 조율하고, 불필요한
                묘박 대기와 연료 소모를 줄이는 스마트 입항 관제 플랫폼입니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/admin" className={buttonClassName({ variant: "primary", size: "lg" })}>
                항만관리자 콘솔
              </Link>
              <Link href="/captain" className={buttonClassName({ variant: "outline", size: "lg" })}>
                선장 포털
              </Link>
              {!currentUser && (
                <Link href="/login" className={buttonClassName({ variant: "tonal", size: "lg" })}>
                  로그인 / 계정 시작
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <Card variant="elevated" className="gap-5 border border-default p-6 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Chip tone="brand">{preview.badge}</Chip>
                <Segmented<RoleTab>
                  options={ROLE_TABS}
                  value={ROLE_LABELS[selectedRole]}
                  onValueChange={(label) =>
                    setSelectedRole(label === "항만관리자" ? "admin" : "captain")
                  }
                  aria-label="역할별 화면 미리보기"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-h3 text-primary">{preview.title}</h2>
                <p className="text-body-sm text-secondary">{preview.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {preview.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="flex flex-col gap-1 rounded-xl border border-default bg-page p-3 transition-colors hover:border-brand"
                  >
                    <span className="text-caption-sm text-tertiary">{metric.label}</span>
                    <span className="text-h4 text-primary">{metric.value}</span>
                    <span className="text-caption-sm text-secondary">{metric.hint}</span>
                  </div>
                ))}
              </div>

              <ul className="flex flex-col gap-2 rounded-xl bg-surface-muted p-4">
                {preview.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-body-sm text-primary">
                    <span className="size-1.5 shrink-0 rounded-full bg-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-end gap-2">
                <Link
                  href={preview.href}
                  className={buttonClassName({ variant: "dark", size: "md" })}
                >
                  {preview.cta}
                </Link>
              </div>
            </Card>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-h2 text-primary">핵심 운영 기능</h2>
              <p className="text-body-sm text-secondary">
                카드를 선택해 각 기능의 상세 흐름을 확인하고 바로 이동할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              const isActive = feature.id === activeFeature.id;
              return (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => setActiveFeatureId(feature.id)}
                  className={cn(
                    "flex cursor-pointer flex-col gap-3 rounded-2xl border bg-surface p-5 text-left transition-all duration-200",
                    "hover:-translate-y-0.5 hover:shadow-sm",
                    isActive
                      ? "border-brand bg-brand-subtle shadow-sm"
                      : "border-default hover:border-brand/50",
                  )}
                >
                  <div
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl transition-colors",
                      isActive ? "bg-brand text-on-brand" : "bg-surface-muted text-primary",
                    )}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-h4 text-primary">{feature.title}</h3>
                    <p className="text-body-sm text-secondary">{feature.summary}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <Card
            variant="outlined"
            className="flex-row flex-wrap items-center justify-between gap-4 p-5"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <Chip tone="brand">선택된 기능</Chip>
                <span className="text-h4 text-primary">{activeFeature.title}</span>
              </div>
              <p className="text-body-sm text-secondary">{activeFeature.detail}</p>
            </div>
            <Link
              href={activeFeature.href}
              className={buttonClassName({ variant: "outline", size: "md" })}
            >
              {activeFeature.linkLabel}
            </Link>
          </Card>
        </section>
      </main>
    </div>
  );
}
