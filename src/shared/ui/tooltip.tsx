import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { TooltipRow } from "./tooltip-row";

export interface TooltipProps extends ComponentProps<"div"> {
  label: string;
  title: string;
  code: string;
  rows: { label: string; value: ReactNode }[];
}

/** Figma: Popover/블록 상세 */
export function Tooltip({ label, title, code, rows, className, ...props }: TooltipProps) {
  return (
    <div
      className={cn(
        "flex w-70 flex-col overflow-hidden rounded-2xl border border-default bg-surface shadow-lg",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-0.5 border-b border-default px-4 pt-4 pb-3 whitespace-nowrap">
        <p className="text-caption-md text-tertiary">{label}</p>
        <div className="flex items-center gap-1.5 text-primary">
          <p className="text-h4">{title}</p>
          {code && <p className="text-label-md">{code}</p>}
        </div>
      </div>
      <div className="flex flex-col px-4 pt-2 pb-3">
        {rows.map((row) => (
          <TooltipRow key={row.label} label={row.label} value={row.value} />
        ))}
      </div>
    </div>
  );
}
