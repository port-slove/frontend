import Link from "next/link";
import type { ReactNode } from "react";

import {
  AlertIcon,
  AlertItem,
  ArrowRightIcon,
  buttonClassName,
  Card,
  CardHeader,
  Chip,
  WarningIcon,
} from "@/shared/ui";

import type { DashboardAlert } from "./types";

export interface AlertsCardProps {
  alerts: DashboardAlert[];
  total: number;
  message?: ReactNode;
}

export function AlertsCard({ alerts, total, message }: AlertsCardProps) {
  return (
    <Card variant="outlined" className="flex-1 gap-2">
      <CardHeader title="확인 필요" badge={<Chip>{total}건</Chip>} />
      {message ??
        alerts.map(({ id, href, severity, ...alert }) => (
          <Link key={id} href={href} className="-mx-2 rounded-md px-2 hover:bg-page">
            <AlertItem
              severity={severity}
              icon={severity === "error" ? <AlertIcon /> : <WarningIcon />}
              {...alert}
            />
          </Link>
        ))}
      <Link
        href="/admin/reliability"
        className={buttonClassName({ variant: "ghost", size: "md", className: "self-start" })}
      >
        신뢰도 검사에서 보기
        <ArrowRightIcon />
      </Link>
    </Card>
  );
}
