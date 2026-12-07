import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

export interface PanelHeaderProps {
  title: string;
  /** 제목 옆의 보조 정보 (예: "8척 중 5척") */
  meta?: string;
  /** 오른쪽 끝에 붙는 상태·기준 표시 */
  aside?: ReactNode;
  className?: string;
}

// Figma `PanelHeader`: 16 Bold 제목 + 14 Regular 보조 정보 + 오른쪽 상태
export function PanelHeader({ title, meta, aside, className }: PanelHeaderProps) {
  return (
    <div className={cn("flex w-full items-center gap-2", className)}>
      <h2 className="text-h4 whitespace-nowrap text-primary">{title}</h2>
      {meta && <p className="text-body-sm whitespace-nowrap text-tertiary">{meta}</p>}
      <span className="flex-1" />
      {aside}
    </div>
  );
}
