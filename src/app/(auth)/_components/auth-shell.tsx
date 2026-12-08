import Link from "next/link";
import type { ReactNode } from "react";

import { Card, ChevronLeftIcon, LogoIcon } from "@/shared/ui";

export interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-page px-6 py-12">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-120 -translate-x-1/2 rounded-full bg-brand-subtle opacity-80 blur-3xl" />

      <div className="relative z-10 flex w-full max-w-105 flex-col gap-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 self-start text-label-md text-secondary transition-colors hover:text-primary"
        >
          <ChevronLeftIcon className="size-4" />
          <span>홈으로 돌아가기</span>
        </Link>

        <Card variant="elevated" className="gap-6 p-8 shadow-md">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-brand text-on-brand shadow-xs">
                <LogoIcon className="size-5" />
              </div>
              <span className="text-h4 text-primary">POPO</span>
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="text-h2 text-primary">{title}</h1>
              <p className="text-body-sm text-secondary">{subtitle}</p>
            </div>
          </div>

          {children}
        </Card>
      </div>
    </main>
  );
}
