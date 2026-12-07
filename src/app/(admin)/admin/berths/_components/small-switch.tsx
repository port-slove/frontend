"use client";

import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

export interface SmallSwitchProps extends Omit<ComponentProps<"button">, "onChange" | "type"> {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** 32×18 소형 스위치 (Figma: 배정 추천 › 내 조직에 함께 공유). 공용 Toggle 은 40×24 입니다. */
export function SmallSwitch({ checked, onCheckedChange, className, ...props }: SmallSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        "inline-flex h-4.5 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        checked ? "justify-end bg-brand" : "justify-start bg-gray-200",
        className,
      )}
      {...props}
    >
      <span className="size-3.5 rounded-full bg-surface shadow-xs" />
    </button>
  );
}
