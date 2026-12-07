import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

export interface TableVesselCellProps extends ComponentProps<"td"> {
  name: string;
  imo: string;
}

export function TableVesselCell({ name, imo, className, ...props }: TableVesselCellProps) {
  return (
    <td className={cn("h-14 border-b border-default px-2", className)} {...props}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="truncate text-label-md text-primary">{name}</p>
        <p className="truncate text-caption-md text-tertiary">{imo}</p>
      </div>
    </td>
  );
}
