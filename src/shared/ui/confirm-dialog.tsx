"use client";

import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { Button } from "./button";
import { IconCircle } from "./icon-circle";

export interface ConfirmDialogProps extends ComponentProps<"div"> {
  /** `compact` 레이아웃에서는 생략할 수 있습니다. */
  icon?: ReactNode;
  title: string;
  /** 배열로 넘기면 항목 사이를 띄워서 한 줄에 나열합니다. */
  description: string | readonly string[];
  cancelLabel?: string;
  confirmLabel?: string;
  /**
   * `default`: 아이콘 원 + 오른쪽 정렬 버튼 (기존)
   * `compact`: 사이드바 레이아웃(2026-12 개편)의 확인 모달. 아이콘 없이 같은 폭 버튼 두 개
   */
  layout?: "default" | "compact";
  onCancel?: () => void;
  onConfirm?: () => void;
}

export function ConfirmDialog({
  icon,
  title,
  description,
  cancelLabel = "취소",
  confirmLabel = "확인",
  layout = "default",
  onCancel,
  onConfirm,
  className,
  ...props
}: ConfirmDialogProps) {
  const descriptionItems = typeof description === "string" ? [description] : description;

  if (layout === "compact") {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "flex flex-col items-start gap-5 rounded-2xl bg-surface p-4 shadow-xs",
          className,
        )}
        {...props}
      >
        {icon}
        <div className="flex w-full flex-col items-start gap-1.5">
          <p className="text-h3 text-primary">{title}</p>
          <p className="flex flex-wrap gap-x-3 text-body-sm text-secondary">
            {descriptionItems.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>
        </div>
        <div className="flex w-full items-start gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button size="sm" className="flex-1" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-start gap-5 rounded-3xl bg-surface p-8 shadow-xl",
        className,
      )}
      {...props}
    >
      {icon && <IconCircle tone="brand" icon={icon} />}
      <div className="flex w-full flex-col items-start gap-2">
        <p className="text-h3 whitespace-nowrap text-primary">{title}</p>
        <p className="flex flex-wrap gap-x-3 text-body-sm text-secondary">
          {descriptionItems.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </p>
      </div>
      <div className="flex w-full items-start justify-end gap-3">
        <Button variant="outline" className="h-10 px-5" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button className="h-10 px-5" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}
