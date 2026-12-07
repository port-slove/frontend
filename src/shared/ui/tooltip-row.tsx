import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

export interface TooltipRowProps extends ComponentProps<"div"> {
  label: string;
  value: ReactNode;
}

export function TooltipRow({ label, value, className, ...props }: TooltipRowProps) {
  return (
    <div
      className={cn("flex items-center justify-between gap-4 py-1.5 whitespace-nowrap", className)}
      {...props}
    >
      <p className="text-body-sm text-secondary">{label}</p>
      <div className="flex items-center gap-3 text-label-md text-primary">{value}</div>
    </div>
  );
}
