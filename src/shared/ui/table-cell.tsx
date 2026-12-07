import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

const typeClass = {
  text: "text-body-sm text-primary",
  strong: "text-label-md text-primary",
  muted: "text-body-sm text-secondary",
  caption: "text-caption-md text-tertiary",
} as const;

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

export type TableCellType = keyof typeof typeClass;

export interface TableCellProps extends ComponentProps<"td"> {
  type?: TableCellType;
  align?: keyof typeof alignClass;
}

export function TableCell({
  type = "text",
  align = "left",
  className,
  children,
  ...props
}: TableCellProps) {
  return (
    <td
      className={cn(
        "h-14 border-b border-default px-2 whitespace-nowrap",
        typeClass[type],
        alignClass[align],
        className,
      )}
      {...props}
    >
      {children}
    </td>
  );
}
