import { Suspense } from "react";

import { Button } from "@/shared/ui";

import { ArrivalTimelineCard } from "./_components/dashboard/arrival-timeline-card";
import {
  AlertsSection,
  DashboardExportButton,
  DashboardTitle,
  KpiSection,
  VesselMapSection,
} from "./_components/dashboard/dashboard-sections";

export default function Page() {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <DashboardTitle />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            오늘
          </Button>
          <DashboardExportButton />
        </div>
      </div>

      <KpiSection />

      <AlertsSection />

      <div className="flex items-stretch gap-5">
        <ArrivalTimelineCard />
        <Suspense fallback={<div className="w-90 shrink-0" />}>
          <VesselMapSection />
        </Suspense>
      </div>
    </>
  );
}
