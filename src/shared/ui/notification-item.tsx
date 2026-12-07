import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

// 읽지 않은 알림의 점 색. 읽은 알림은 회색 점으로 표시합니다.
const dotClass = {
  brand: "bg-brand",
  warning: "bg-warning",
  error: "bg-error",
  success: "bg-success",
  neutral: "bg-gray-300",
} as const;

export type NotificationTone = keyof typeof dotClass;

export interface NotificationItemProps extends ComponentProps<"div"> {
  tone?: NotificationTone;
  unread?: boolean;
  title: string;
  /** 배열로 넘기면 항목 사이를 띄워서 나열합니다. */
  description: string | readonly string[];
  time: string;
}

export function NotificationItem({
  tone = "brand",
  unread = false,
  title,
  description,
  time,
  className,
  onClick,
  ...props
}: NotificationItemProps) {
  const interactive = onClick !== undefined;
  const parts = typeof description === "string" ? [description] : description;
  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.currentTarget.click();
              }
            }
          : undefined
      }
      className={cn(
        "flex w-full gap-2.5 px-6 py-2.5 text-left",
        interactive &&
          "cursor-pointer hover:bg-page focus-visible:bg-page focus-visible:outline-none",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "mt-2 size-1.5 shrink-0 rounded-full",
          unread ? dotClass[tone] : dotClass.neutral,
        )}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className={cn("text-label-md", unread ? "text-primary" : "text-secondary")}>{title}</p>
        {parts.length > 0 && (
          <p className="flex flex-wrap gap-x-2.5 text-caption-md text-tertiary">
            {parts.map((part) => (
              <span key={part}>{part}</span>
            ))}
          </p>
        )}
      </div>
      <p className="shrink-0 text-caption-md whitespace-nowrap text-tertiary">{time}</p>
    </div>
  );
}
