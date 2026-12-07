import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

export interface PageTitleProps extends ComponentProps<"div"> {
  title: string;
  /** 제목 아래 보조 정보. 배열로 넘기면 항목 사이를 띄워서 나열합니다. */
  subtitle?: string | readonly string[];
}

export function PageTitle({ title, subtitle, className, ...props }: PageTitleProps) {
  const meta = subtitle === undefined ? [] : typeof subtitle === "string" ? [subtitle] : subtitle;
  return (
    <div className={cn("flex min-w-0 flex-col items-start gap-1", className)} {...props}>
      <h1 className="text-h2 whitespace-nowrap text-primary">{title}</h1>
      {meta.length > 0 && (
        <p className="flex flex-wrap gap-x-2.5 text-body-sm text-tertiary">
          {meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </p>
      )}
    </div>
  );
}
