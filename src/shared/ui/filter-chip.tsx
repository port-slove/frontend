"use client";

import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

export interface FilterChipProps extends Omit<ComponentProps<"div">, "children"> {
  field: string;
  value: string;
  onRemove?: () => void;
}

export function FilterChip({ field, value, onRemove, className, ...props }: FilterChipProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border border-default bg-surface py-1 pr-2 pl-2.5 text-caption-md whitespace-nowrap text-primary",
        className,
      )}
      {...props}
    >
      <span>{field}</span>
      <span>{value}</span>
      <button
        type="button"
        aria-label={`${field} 필터 제거`}
        onClick={onRemove}
        className="flex size-3 shrink-0 items-center justify-center text-brand"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
          <path
            d="M3 3l6 6M9 3 3 9"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
