import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

export interface PropertyRowProps extends ComponentProps<"div"> {
  label: ReactNode;
  value: ReactNode;
  valueClassName?: string;
}

export function PropertyRow({
  label,
  value,
  valueClassName,
  className,
  ...props
}: PropertyRowProps) {
  return (
    <div
      className={cn("flex items-center justify-between gap-3 py-1.5 whitespace-nowrap", className)}
      {...props}
    >
      <p className="text-body-sm text-secondary">{label}</p>
      <p className={cn("text-label-md text-primary", valueClassName)}>{value}</p>
    </div>
  );
}
