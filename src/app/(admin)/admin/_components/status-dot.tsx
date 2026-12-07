import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

// Figma "Status" 컴포넌트: 점 + 텍스트. 채워진 pill 대신 사용합니다.
const toneClass = {
  default: { dot: "bg-gray-900", text: "text-primary" },
  muted: { dot: "bg-gray-300", text: "text-secondary" },
  success: { dot: "bg-success", text: "text-success" },
  warning: { dot: "bg-warning", text: "text-warning" },
  error: { dot: "bg-error", text: "text-error" },
} as const;

export type StatusDotTone = keyof typeof toneClass;

export interface StatusDotProps extends ComponentProps<"span"> {
  tone?: StatusDotTone;
}

export function StatusDot({ tone = "default", className, children, ...props }: StatusDotProps) {
  const { dot, text } = toneClass[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-caption-md whitespace-nowrap",
        text,
        className,
      )}
      {...props}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", dot)} />
      {children}
    </span>
  );
}
