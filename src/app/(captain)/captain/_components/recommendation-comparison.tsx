import { cn } from "@/shared/lib/cn";

import { toneTextClass } from "./panel";
import type { Recommendation } from "./types";

type ComparisonValues = {
  current_speed: string;
  recommended_speed: string;
  speed_delta: string;
  current_eta: string;
  target_eta: string;
  fuel_saved: string;
  co2_saved: string;
};

export function comparisonRows(values: ComparisonValues): Recommendation["compare"] {
  return [
    {
      label: "권고 속도",
      current: values.current_speed,
      recommended: values.recommended_speed,
      diff: values.speed_delta,
      diffTone: "success",
    },
    {
      label: "예상 도착(ETA)",
      current: values.current_eta,
      recommended: values.target_eta,
      diff: "선석 동기화",
      diffTone: "default",
    },
    {
      label: "연료 절감",
      current: "기준 소모",
      recommended: values.fuel_saved,
      diff: `CO₂ ${values.co2_saved} 감축`,
      diffTone: "success",
    },
  ];
}

export function RecommendationComparison({ rows }: { rows: Recommendation["compare"] }) {
  return (
    <table className="w-full table-fixed border-b border-default">
      <thead>
        <tr className="h-10 text-label-sm text-secondary [&>th]:bg-page">
          <th className="rounded-l-md px-4 text-left">항목</th>
          <th className="px-4 text-right">현재 속도 유지</th>
          <th className="px-4 text-right">권고 수용 시</th>
          <th className="rounded-r-md px-4 text-right">차이</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="h-11 border-t border-default first:border-t-0">
            <td className="px-4 text-body-sm text-secondary">{row.label}</td>
            <td className="px-4 text-right text-label-md text-primary">{row.current}</td>
            <td className="px-4 text-right text-label-md text-primary">{row.recommended}</td>
            <td className={cn("px-4 text-right text-label-md", toneTextClass[row.diffTone])}>
              {row.diff}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
