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

/** 단일 선택 버튼 묶음. 선택 항목은 브랜드 테두리 + 연한 배경으로 표시합니다. */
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
        "inline-flex items-stretch divide-x divide-default overflow-hidden rounded-md border border-default bg-surface",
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
              "relative h-8.5 px-3 text-label-md whitespace-nowrap transition-colors first:rounded-l-md last:rounded-r-md",
              active
                ? "z-10 bg-brand-subtle text-brand ring-1 ring-brand ring-inset"
                : "text-secondary hover:bg-page hover:text-primary",
            )}
          >
            {renderLabel ? renderLabel(option) : option}
          </button>
        );
      })}
    </div>
  );
}
