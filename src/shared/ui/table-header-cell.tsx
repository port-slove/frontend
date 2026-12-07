import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

export interface TableHeaderCellProps extends ComponentProps<"th"> {
  align?: keyof typeof alignClass;
}

export function TableHeaderCell({
  align = "left",
  className,
  children,
  ...props
}: TableHeaderCellProps) {
  return (
    <th
      className={cn(
        "h-10 bg-page px-2 text-label-sm whitespace-nowrap text-secondary first:rounded-l-md last:rounded-r-md",
        alignClass[align],
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}
