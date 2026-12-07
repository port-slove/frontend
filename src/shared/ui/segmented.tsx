"use client";

import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

export interface SegmentedProps<T extends string> extends Omit<ComponentProps<"div">, "onChange"> {
  options: readonly T[];
  value: T;
  onValueChange?: (value: T) => void;
  /** 값과 다른 문구(예: 개수 포함)를 보여줄 때 사용합니다. */
  renderLabel?: (option: T) => ReactNode;
}

/** 단일 선택 컨트롤 (Figma: Segmented — 회색 트랙 위 흰 칩) */
export function Segmented<T extends string>({
  options,
  value,
  onValueChange,
  renderLabel,
  className,
  ...props
}: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md bg-surface-muted p-0.5",
        className,
      )}
      {...props}
    >
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onValueChange?.(option)}
            className={cn(
              "rounded-sm px-2.5 py-1.5 text-label-md whitespace-nowrap transition-colors",
              active ? "bg-surface text-primary shadow-xs" : "text-secondary hover:text-primary",
            )}
          >
            {renderLabel ? renderLabel(option) : option}
          </button>
        );
      })}
    </div>
  );
}
