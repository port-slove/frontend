import Link from "next/link";

import { buttonClassName } from "@/shared/ui";
import { LiveVesselDemoCard } from "./_components/live-vessel-demo-card";
import { OptimizationTitle, ReoptimizeButton } from "./_components/optimization-toolbar";
import { OptimizationWorkspace } from "./_components/optimization-workspace";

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

      <OptimizationWorkspace />

      <LiveVesselDemoCard />
    </div>
  );
}
