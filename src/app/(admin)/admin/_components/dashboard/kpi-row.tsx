import type { DashboardKpi } from "./types";

export function KpiRow({ items }: { items: DashboardKpi[] }) {
  return (
    <section className="flex flex-wrap items-start gap-x-12 gap-y-4">
      {items.map(({ id, label, value, unit, delta, sub }) => (
        <div key={id} className="flex flex-col items-start gap-0.5">
          <p className="text-caption-md whitespace-nowrap text-secondary">{label}</p>
          <div className="flex items-end gap-1 whitespace-nowrap">
            <p className="text-h2 text-primary">{value}</p>
            {unit && <p className="pb-1 text-body-sm text-secondary">{unit}</p>}
            {delta && <p className="pb-1.5 pl-1 text-caption-md text-secondary">{delta}</p>}
          </div>
          {sub && <p className="text-caption-md whitespace-nowrap text-tertiary">{sub}</p>}
        </div>
      ))}
    </section>
  );
}
