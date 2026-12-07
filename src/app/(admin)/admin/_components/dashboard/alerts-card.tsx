import Link from "next/link";
import type { ReactNode } from "react";

import { AlertIcon, buttonClassName, Card, WarningIcon } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

import { trustTone } from "@/app/(admin)/admin/_lib/reliability";
import type { DashboardAlert } from "./types";

export interface AlertsCardProps {
  alerts: DashboardAlert[];
  total: number;
  /** 건수 옆 분류별 집계 (예: 신뢰도 2, AI 판정 1) */
  breakdown?: string[];
  message?: ReactNode;
}

const scoreClass = { success: "text-success", warning: "text-warning", error: "text-error" };

export function AlertsCard({ alerts, total, breakdown = [], message }: AlertsCardProps) {
  return (
    <Card variant="flat" className="gap-0">
      <div className="flex items-center gap-2 pb-4">
        <h2 className="text-h4 whitespace-nowrap text-primary">확인 필요</h2>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className={cn("text-label-md", total > 0 ? "text-error" : "text-tertiary")}>
            {total}건
          </span>
          {breakdown.map((item) => (
            <span key={item} className="text-caption-md text-tertiary">
              {item}
            </span>
          ))}
        </div>
        <span className="flex-1" />
        <Link
          href="/admin/reliability"
          className="text-label-md whitespace-nowrap text-brand hover:text-brand-pressed"
        >
          신뢰도 검사에서 보기
        </Link>
      </div>
      <div className="border-t border-default">
        {message ?? (
          <ul className="grid grid-cols-3">
            {alerts.map((alert) => {
              const showMmsi = !alert.vesselName.startsWith("MMSI");
              return (
                <li
                  key={alert.id}
                  className="flex min-w-0 flex-col items-start gap-2.5 border-default px-5 pt-4 not-last:border-r first:pl-0 last:pr-0"
                >
                  <div className="flex w-full items-center gap-2">
                    <span
                      className={cn(
                        "flex shrink-0 [&_svg]:size-4",
                        alert.severity === "error" ? "text-error" : "text-warning",
                      )}
                    >
                      {alert.severity === "error" ? <AlertIcon /> : <WarningIcon />}
                    </span>
                    <p className="min-w-0 flex-1 truncate text-label-md text-primary">
                      {alert.title}
                    </p>
                    <p className="shrink-0 text-caption-md text-tertiary">{alert.time}</p>
                  </div>
                  <div className="flex max-w-full gap-2.5 text-caption-md whitespace-nowrap">
                    <span className="truncate text-secondary">{alert.vesselName}</span>
                    {showMmsi && <span className="text-tertiary">{alert.mmsi}</span>}
                    {alert.score !== undefined && (
                      <span className={scoreClass[trustTone(alert.score)]}>
                        신뢰도 {alert.score}
                      </span>
                    )}
                  </div>
                  <Link
                    href={alert.href}
                    className={buttonClassName({ variant: "outline", size: "sm" })}
                  >
                    신뢰도 검사
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}
