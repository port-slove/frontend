import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

export interface ActionOptionProps extends Omit<ComponentProps<"button">, "title"> {
  selected?: boolean;
  icon: ReactNode;
  title: ReactNode;
  description: ReactNode;
}

/** 라디오형 선택 카드 (Figma: 선석 배정 추천 › 추천 선석) */
export function ActionOption({
  selected = false,
  icon,
  title,
  description,
  className,
  ...props
}: ActionOptionProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-3 rounded-lg border bg-surface px-3.5 py-3 text-left transition-colors",
        selected ? "border-brand" : "border-default hover:bg-page",
        className,
      )}
      {...props}
    >
      <span className="flex size-4.5 shrink-0 items-center justify-center text-primary [&_svg]:size-4.5">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-3 text-label-md text-primary">{title}</span>
        <span className="flex items-center gap-2.5 text-caption-md text-secondary">
          {description}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "flex size-4.5 shrink-0 items-center justify-center rounded-full",
          selected ? "bg-brand" : "border-[1.5px] border-gray-300 bg-surface",
        )}
      >
        {selected && <span className="size-2 rounded-full bg-surface" />}
      </span>
    </button>
  );
}
