"use client";

import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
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
 * plain: 사이드바 레이아웃(2026-12 개편) 토스트. 아이콘·닫기만 있고 액션은 텍스트 링크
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
          "flex w-100 items-start gap-3 rounded-2xl border border-default bg-surface p-4 shadow-lg",
          className,
        )}
        {...props}
      >
        <span
          className={cn("flex shrink-0 items-center pt-0.5 [&_svg]:size-4.5", titleClass[tone])}
        >
          {icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className={cn("text-label-md", titleClass[tone])}>{title}</p>
          <p className="text-caption-md text-secondary">{description}</p>
          <div className="flex items-center gap-3 pt-1.5">
            <button
              type="button"
              onClick={onAction}
              className="flex items-center gap-1 text-label-md whitespace-nowrap text-secondary hover:text-primary [&_svg]:size-4"
            >
              {actionLabel}
              {actionIcon}
            </button>
            <p className="text-caption-md whitespace-nowrap text-tertiary">{time}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="닫기"
          onClick={onClose}
          className="flex size-4 shrink-0 items-center justify-center text-tertiary hover:text-secondary [&_svg]:size-4"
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
