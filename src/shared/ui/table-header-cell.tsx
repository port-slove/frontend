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
        "h-9 border-b border-default px-2 text-caption-md whitespace-nowrap text-tertiary",
        alignClass[align],
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}
