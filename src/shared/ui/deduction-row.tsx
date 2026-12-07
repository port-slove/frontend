import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

export interface DeductionRowProps extends ComponentProps<"div"> {
  reason: string;
  /** 보조 정보. 배열로 넘기면 항목 사이를 띄워서 나열합니다. */
  detail: string | readonly string[];
  points: string;
}

/** Figma: 신뢰도 검사 › 감점 내역 행 (상단 구분선, 감점은 빨간 굵은 글씨) */
export function DeductionRow({ reason, detail, points, className, ...props }: DeductionRowProps) {
  const meta = typeof detail === "string" ? [detail] : detail;
  return (
    <div
      className={cn("flex items-center gap-3 border-t border-default py-3", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-label-md text-primary">{reason}</p>
        {meta.length > 0 && (
          <p className="flex min-w-0 gap-2.5 text-caption-md text-tertiary">
            {meta.map((item, index) => (
              <span key={index} className="truncate">
                {item}
              </span>
            ))}
          </p>
        )}
      </div>
      <p className="shrink-0 text-label-md whitespace-nowrap text-error">{points}</p>
    </div>
  );
}
