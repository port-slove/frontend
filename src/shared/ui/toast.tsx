"use client";

import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { useSidebarCollapsed } from "@/shared/lib/use-sidebar-collapsed";
import { Button } from "./button";
import { IconCircle } from "./icon-circle";

const titleClass = {
  error: "text-error",
  warning: "text-warning",
  info: "text-brand",
} as const;

export type ToastTone = keyof typeof titleClass;

/**
 * card: 아이콘 원 + 버튼형 액션 (기존)
 * plain: 상태색 아이콘 + 중립 제목, 액션은 텍스트 링크. ToastStack 안에 넣어 본문 왼쪽 아래에 띄웁니다.
 */
export type ToastVariant = "card" | "plain";

export interface ToastProps extends ComponentProps<"div"> {
  tone?: ToastTone;
  icon: ReactNode;
  title: string;
  description: string;
  time: string;
  actionLabel?: string;
  actionIcon?: ReactNode;
  onAction?: () => void;
  onClose?: () => void;
  closeIcon: ReactNode;
  variant?: ToastVariant;
}

export function Toast({
  tone = "error",
  icon,
  title,
  description,
  time,
  actionLabel = "확인하기",
  actionIcon,
  onAction,
  onClose,
  closeIcon,
  variant = "card",
  className,
  ...props
}: ToastProps) {
  if (variant === "plain") {
    return (
      <div
        role="status"
        className={cn(
          "flex w-96 items-start gap-3 rounded-2xl border border-default bg-surface py-3.5 pr-3 pl-4 shadow-lg motion-safe:animate-toast-in",
          className,
        )}
        {...props}
      >
        <span
          className={cn("flex shrink-0 items-center pt-0.5 [&_svg]:size-4.5", titleClass[tone])}
        >
          {icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-label-md text-primary">{title}</p>
          <p className="text-caption-md text-secondary">{description}</p>
          <div className="flex items-center gap-3 pt-2">
            {onAction && (
              <button
                type="button"
                onClick={onAction}
                className="flex items-center gap-1 text-label-sm whitespace-nowrap text-brand hover:text-brand-pressed [&_svg]:size-4"
              >
                {actionLabel}
                {actionIcon}
              </button>
            )}
            <p className="text-caption-md whitespace-nowrap text-tertiary">{time}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="알림 닫기"
          onClick={onClose}
          className="-mt-1 flex size-7 shrink-0 items-center justify-center rounded-md text-tertiary hover:bg-page hover:text-secondary [&_svg]:size-4"
        >
          {closeIcon}
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-100 items-start gap-3 rounded-2xl border border-default bg-surface p-4 shadow-lg",
        className,
      )}
      {...props}
    >
      <IconCircle tone={tone === "info" ? "brand" : tone} icon={icon} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className={cn("text-label-md whitespace-nowrap", titleClass[tone])}>{title}</p>
        <p className="text-caption-md text-secondary">{description}</p>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            className="h-9.5 rounded-md px-5 text-label-md"
            onClick={onAction}
          >
            {actionLabel}
            {actionIcon}
          </Button>
          <p className="text-caption-md whitespace-nowrap text-tertiary">{time}</p>
        </div>
      </div>
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-page [&_svg]:size-3.5"
      >
        {closeIcon}
      </button>
    </div>
  );
}

/**
 * 본문 왼쪽 아래에 토스트를 쌓아 보여주는 고정 영역.
 * 오른쪽에는 상세·조치 패널이 있는 화면이 많아서 왼쪽에 두고, 본문 왼쪽 끝(사이드바 폭 + 여백 40px)에 맞춥니다.
 */
export function ToastStack({ className, ...props }: ComponentProps<"div">) {
  const [sidebarCollapsed] = useSidebarCollapsed();
  return (
    <div
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed bottom-6 z-30 flex flex-col items-start gap-3 transition-[left] duration-200 [&>*]:pointer-events-auto",
        sidebarCollapsed ? "left-27" : "left-70",
        className,
      )}
      {...props}
    />
  );
}
