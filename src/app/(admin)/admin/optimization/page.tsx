import Link from "next/link";

import { cn } from "@/shared/lib/cn";
import { JitCompareCard } from "./_components/jit-compare-card";
import { LiveVesselDemoCard } from "./_components/live-vessel-demo-card";
import { OptimizationQueueCard } from "./_components/optimization-queue-card";
import { OptimizationTitle, ReoptimizeButton } from "./_components/optimization-toolbar";
import { TrackingCard } from "./_components/tracking-card";

function HistoryIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-4">
      <circle cx="8" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 5.5V8.5L10 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Page() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <OptimizationTitle />
        <div className="flex items-center gap-3">
          <ReoptimizeButton />
          <Link
            href="/admin/optimization/history"
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-lg px-5 text-label-md whitespace-nowrap transition-colors",
              "h-10 text-secondary hover:bg-page active:bg-surface-muted",
            )}
          >
            권고 이력
            <HistoryIcon />
          </Link>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <div className="flex w-212 shrink-0 flex-col gap-4">
          <OptimizationQueueCard />
          <TrackingCard />
        </div>
        <JitCompareCard />
      </div>

      <LiveVesselDemoCard />
    </div>
  );
}
