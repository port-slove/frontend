import Link from "next/link";

import { buttonClassName } from "@/shared/ui";
import { JitCompareCard } from "./_components/jit-compare-card";
import { LiveVesselDemoCard } from "./_components/live-vessel-demo-card";
import { OptimizationQueueCard } from "./_components/optimization-queue-card";
import { OptimizationTitle, ReoptimizeButton } from "./_components/optimization-toolbar";
import { TrackingCard } from "./_components/tracking-card";

export default function Page() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end gap-4">
        <OptimizationTitle className="flex-1" />
        <div className="flex items-center gap-2">
          <ReoptimizeButton />
          <Link
            href="/admin/optimization/history"
            className={buttonClassName({ variant: "outline", size: "sm" })}
          >
            권고 이력
          </Link>
        </div>
      </div>

      <div className="flex items-stretch gap-5">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <OptimizationQueueCard />
          <TrackingCard />
        </div>
        <JitCompareCard />
      </div>

      <LiveVesselDemoCard />
    </div>
  );
}
