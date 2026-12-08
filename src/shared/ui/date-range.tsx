"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";
import { CalendarIcon } from "./icons";

export interface DateRangeProps extends Omit<ComponentProps<"div">, "children"> {
  range: string;
  onPrev?: () => void;
  onNext?: () => void;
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
        <ChevronLeft size={16} strokeWidth={1.75} aria-hidden />
      </button>
      <CalendarIcon className="size-4 shrink-0 text-secondary" />
      <span className="text-label-md whitespace-nowrap">{range}</span>
      <button type="button" aria-label="다음" onClick={onNext} className="text-secondary">
        <ChevronRight size={16} strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
}
