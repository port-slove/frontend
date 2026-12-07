import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";
import { ChevronDownIcon } from "./icons";

export interface SelectFieldProps extends ComponentProps<"button"> {
  value: string;
  count?: string;
}

/** Figma: Select (h36 · 내용 너비). 폭을 고정하려면 className 으로 w-* 를 넘깁니다. */
export function SelectField({ value, count, className, ...props }: SelectFieldProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-default bg-surface pr-2.5 pl-3 whitespace-nowrap",
        className,
      )}
      {...props}
    >
      <span className="text-label-md text-primary">{value}</span>
      {count && <span className="text-caption-md text-tertiary">{count}</span>}
      <span className="flex-1" />
      <ChevronDownIcon className="size-4 shrink-0 text-secondary" />
    </button>
  );
}
