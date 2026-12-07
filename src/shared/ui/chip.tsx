import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

const toneClass = {
  neutral: "text-secondary",
  brand: "text-blue-700",
  success: "text-green-700",
  warning: "bg-warning-subtle px-3 text-yellow-700",
  error: "bg-error-subtle px-3 text-red-700",
  dark: "bg-inverse px-3 text-on-brand",
} as const;

const dotClass: Partial<Record<keyof typeof toneClass, string>> = {
  brand: "bg-blue-700",
  success: "bg-green-700",
};

// Figma `Status` (541:3060): 채워진 pill 대신 쓰는 "점 + 텍스트" 상태 표시
const statusTextClass: Record<keyof typeof toneClass, string> = {
  neutral: "text-secondary",
  brand: "text-brand",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
  dark: "text-primary",
};

const statusDotClass: Record<keyof typeof toneClass, string> = {
  neutral: "bg-gray-300",
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  dark: "bg-gray-700",
};

export type ChipTone = keyof typeof toneClass;
export type ChipVariant = "pill" | "status";

export interface ChipProps extends ComponentProps<"span"> {
  tone?: ChipTone;
  /** `status`: 사이드바 레이아웃(2026-12 개편) 화면의 점 + 텍스트 상태 표시 */
  variant?: ChipVariant;
}

export function Chip({
  tone = "neutral",
  variant = "pill",
  className,
  children,
  ...props
}: ChipProps) {
  if (variant === "status") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 text-caption-md whitespace-nowrap",
          statusTextClass[tone],
          className,
        )}
        {...props}
      >
        <span className={cn("size-1.5 shrink-0 rounded-full", statusDotClass[tone])} />
        {children}
      </span>
    );
  }

  const dot = dotClass[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xs py-1 text-label-sm whitespace-nowrap",
        toneClass[tone],
        className,
      )}
      {...props}
    >
      {dot && <span className={cn("size-1.5 shrink-0 rounded-full", dot)} />}
      {children}
    </span>
  );
}
