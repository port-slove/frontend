"use client";

import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";
import { CalendarIcon } from "./icons";

export interface DateRangeProps extends Omit<ComponentProps<"div">, "children"> {
  range: string;
  onPrev?: () => void;
  onNext?: () => void;
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d={direction === "left" ? "M10 4 6 8l4 4" : "M6 4l4 4-4 4"}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DateRange({ range, onPrev, onNext, className, ...props }: DateRangeProps) {
  return (
    <div
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-md border border-default bg-surface px-2 text-primary",
        className,
      )}
      {...props}
    >
      <button type="button" aria-label="이전" onClick={onPrev} className="text-secondary">
        <Chevron direction="left" />
      </button>
      <CalendarIcon className="size-4 shrink-0 text-secondary" />
      <span className="text-label-md whitespace-nowrap">{range}</span>
      <button type="button" aria-label="다음" onClick={onNext} className="text-secondary">
        <Chevron direction="right" />
      </button>
    </div>
  );
}
