import { cn } from "@/shared/lib/cn";
import type { ChipTone } from "@/shared/ui";

import { toneTextClass } from "./tone";

const dotClass: Record<ChipTone, string> = {
  neutral: "bg-gray-400",
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  dark: "bg-inverse",
};

export interface StatusLabelProps {
  label: string;
  tone: ChipTone;
  className?: string;
}

/** 점 + 텍스트 상태 표시 (Figma `Status`). */
export function StatusLabel({ label, tone, className }: StatusLabelProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-caption-md whitespace-nowrap",
        toneTextClass[tone],
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dotClass[tone])} />
      {label}
    </span>
  );
}
