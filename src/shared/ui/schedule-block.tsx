import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

// Figma: 선석 스케줄 Bar/* (2026-12 개편). 왼쪽 3px 막대 색으로 상태를 구분합니다.
const statusClass = {
  "하역 중": "bg-surface-muted",
  "접안 예정": "border border-default bg-surface",
  "대기 예상": "bg-warning-subtle",
  지연: "bg-error-subtle",
  보류: "bg-surface-muted",
  추천: "border-[1.5px] border-dashed border-gray-900 bg-surface",
} as const;

const barClass = {
  "하역 중": "bg-gray-900",
  "접안 예정": "bg-gray-300",
  "대기 예상": "bg-warning",
  지연: "bg-error",
  보류: "bg-gray-300",
  추천: null,
} as const;

// 선택(상세 열림) 시 막대 색으로 테두리를 두릅니다.
const selectedClass = {
  "하역 중": "border-[1.5px] border-solid border-gray-900",
  "접안 예정": "border-[1.5px] border-solid border-gray-400",
  "대기 예상": "border-[1.5px] border-solid border-warning",
  지연: "border-[1.5px] border-solid border-error",
  보류: "border-[1.5px] border-solid border-gray-400",
  추천: "border-solid",
} as const;

const nameClass = {
  "하역 중": "text-primary",
  "접안 예정": "text-primary",
  "대기 예상": "text-primary",
  지연: "text-error",
  보류: "text-primary",
  추천: "text-primary",
} as const;

export type ScheduleBlockStatus = keyof typeof statusClass;

export interface ScheduleBlockProps extends ComponentProps<"button"> {
  status?: ScheduleBlockStatus;
  time: string;
  name: string;
  /** 배열로 넘기면 항목 사이를 띄워서 나열합니다. */
  meta?: string | readonly string[];
  /** 상세 툴팁이 열린 상태 */
  selected?: boolean;
}

export function ScheduleBlock({
  status = "하역 중",
  time,
  name,
  meta,
  selected = false,
  className,
  ...props
}: ScheduleBlockProps) {
  const bar = barClass[status];
  return (
    <button
      type="button"
      className={cn(
        "relative flex h-15 w-50 flex-col items-start overflow-hidden rounded-sm py-1.5 pr-2 pl-2.5 text-left whitespace-nowrap",
        statusClass[status],
        selected && selectedClass[status],
        className,
      )}
      {...props}
    >
      {bar && <span aria-hidden className={cn("absolute inset-y-0 left-0 w-0.75", bar)} />}
      <span className="text-caption-sm text-tertiary">{time}</span>
      <span className={cn("text-caption-md", nameClass[status])}>{name}</span>
      {meta && meta.length > 0 && (
        <span className="flex gap-1.5 text-caption-sm text-tertiary">
          {(typeof meta === "string" ? [meta] : meta).map((item) => (
            <span key={item}>{item}</span>
          ))}
        </span>
      )}
    </button>
  );
}
