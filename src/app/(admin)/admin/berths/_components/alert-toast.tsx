"use client";

import { AlertIcon, CloseIcon, type ToastTone, WarningIcon } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

const toneClass: Record<ToastTone, string> = {
  error: "text-error",
  warning: "text-warning",
  info: "text-brand",
};

export interface AlertToastProps {
  tone: ToastTone;
  title: string;
  description: string;
  actionLabel: string;
  time: string;
  onAction?: () => void;
  onClose: () => void;
}

/** Figma: 선석 스케줄 – 알림 › Toast. 공용 Toast 와 달리 아이콘 원·버튼 배경이 없는 가벼운 형태입니다. */
export function AlertToast({
  tone,
  title,
  description,
  actionLabel,
  time,
  onAction,
  onClose,
}: AlertToastProps) {
  const Icon = tone === "warning" ? WarningIcon : AlertIcon;
  return (
    <div
      role="status"
      className="flex w-100 items-start gap-3 rounded-2xl border border-default bg-surface p-4 shadow-lg"
    >
      <span className={cn("pt-0.5", toneClass[tone])}>
        <Icon className="size-4.5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={cn("text-label-md", toneClass[tone])}>{title}</p>
        <p className="text-caption-md text-secondary">{description}</p>
        <div className="flex items-center gap-3 pt-1.5">
          <button
            type="button"
            onClick={onAction}
            className="text-label-md text-secondary hover:text-primary"
          >
            {actionLabel}
          </button>
          <span className="text-caption-md text-tertiary">{time}</span>
        </div>
      </div>
      <button
        type="button"
        aria-label="알림 닫기"
        onClick={onClose}
        className="shrink-0 text-tertiary hover:text-secondary"
      >
        <CloseIcon className="size-4" />
      </button>
    </div>
  );
}
