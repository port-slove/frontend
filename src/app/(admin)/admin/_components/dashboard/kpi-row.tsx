import { Card } from "@/shared/ui";

import type { DashboardKpi } from "./types";

export function KpiRow({ items }: { items: DashboardKpi[] }) {
  return (
    <Card
      variant="flat"
      className="grid auto-cols-fr grid-flow-col gap-0 divide-x divide-default p-0"
      role="list"
    >
      {items.map(({ id, label, value, unit, delta, sub }) => (
        <div key={id} role="listitem" className="flex min-w-0 flex-col gap-1 px-5 py-4">
          <p className="text-label-sm whitespace-nowrap text-secondary">{label}</p>
          <div className="flex items-end gap-1 whitespace-nowrap">
            <p className="text-h1 text-primary">{value}</p>
            {unit && <p className="pb-1 text-body-sm text-secondary">{unit}</p>}
            {delta && <p className="pb-1.5 pl-1 text-caption-md text-secondary">{delta}</p>}
          </div>
          {sub && <p className="truncate text-caption-md text-tertiary">{sub}</p>}
        </div>
      ))}
    </Card>
  );
}
