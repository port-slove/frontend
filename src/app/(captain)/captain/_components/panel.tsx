import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { Card, type CardProps } from "@/shared/ui";

import type { Tone } from "./types";

export const toneTextClass: Record<Tone, string> = {
  default: "text-primary",
  success: "text-success",
  warning: "text-warning",
};

/** 선박 화면 공통 패널: 흰 카드 + 제목 줄 */
export function Panel({ className, ...props }: CardProps) {
  return <Card variant="flat" className={cn("shadow-xs", className)} {...props} />;
}

export interface PanelHeaderProps {
  title: string;
  aside?: ReactNode;
  className?: string;
}

export function PanelHeader({ title, aside, className }: PanelHeaderProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <h2 className="text-h4 whitespace-nowrap text-primary">{title}</h2>
      <div className="flex-1" />
      {aside}
    </div>
  );
}

/** 공백으로 띄운 메타 항목 묶음 (예: "부산항 관제  REVLIS") */
export function MetaList({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 whitespace-nowrap", className)}>
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </span>
  );
}
