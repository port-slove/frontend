import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

const variantClass = {
  // 채워진 pill 탭
  pill: {
    base: "rounded-md px-5 py-2.5",
    active: "bg-brand text-on-brand",
    inactive: "text-secondary",
  },
  // 사이드바 레이아웃(2026-12 개편) 화면의 밑줄 탭. 부모에 border-b border-default 를 둡니다.
  underline: {
    base: "-mb-px border-b-2 pt-2 pb-2.5",
    active: "border-gray-900 text-primary",
    inactive: "border-transparent text-tertiary hover:text-secondary",
  },
} as const;

export type TabVariant = keyof typeof variantClass;

export interface TabProps extends ComponentProps<"button"> {
  active?: boolean;
  variant?: TabVariant;
}

export function Tab({
  active = false,
  variant = "pill",
  type = "button",
  className,
  ...props
}: TabProps) {
  const styles = variantClass[variant];
  return (
    <button
      type={type}
      className={cn(
        "text-label-md whitespace-nowrap",
        styles.base,
        active ? styles.active : styles.inactive,
        className,
      )}
      {...props}
    />
  );
}
