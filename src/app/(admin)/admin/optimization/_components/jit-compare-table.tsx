import { cn } from "@/shared/lib/cn";

export interface JitCompareValues {
  speed: string;
  arrival: string;
  wait: string;
  fuel: string;
  co2: string;
}

export interface JitCompareTableProps {
  current: JitCompareValues;
  recommended: JitCompareValues;
  className?: string;
}

const ROWS: { key: Exclude<keyof JitCompareValues, "speed">; label: string }[] = [
  { key: "arrival", label: "도착 시각" },
  { key: "wait", label: "묘박 대기" },
  { key: "fuel", label: "연료 소비" },
  { key: "co2", label: "CO₂ 배출" },
];

function SpeedCell({
  label,
  speed,
  recommended,
}: {
  label: string;
  speed: string;
  recommended: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-start gap-1 border-b border-default p-4",
        !recommended && "border-r",
      )}
    >
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        <p className={cn("text-caption-md", recommended ? "text-primary" : "text-secondary")}>
          {label}
        </p>
        {recommended && <span className="text-caption-md text-secondary">권고</span>}
      </div>
      <div className="flex items-end gap-1 whitespace-nowrap">
        <p className={cn("text-display-md", recommended ? "text-primary" : "text-secondary")}>
          {speed}
        </p>
        <p className={cn("pb-1.5 text-body-sm", recommended ? "text-primary" : "text-tertiary")}>
          kn
        </p>
      </div>
    </div>
  );
}

// Figma `Compare` (JIT 권고 비교): 현재 속도 유지 / JIT 권고 속도를 한 표에서 나란히 비교
export function JitCompareTable({ current, recommended, className }: JitCompareTableProps) {
  return (
    <div className={cn("flex w-full flex-col border-y border-default", className)}>
      <div className="flex w-full items-start">
        <SpeedCell label="현재 속도 유지" speed={current.speed} recommended={false} />
        <SpeedCell label="JIT 권고 속도" speed={recommended.speed} recommended />
      </div>
      {ROWS.map(({ key, label }, index) => (
        <div
          key={key}
          className={cn(
            "flex w-full items-center whitespace-nowrap",
            index < ROWS.length - 1 && "border-b border-default",
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 border-r border-default px-4 py-2.5">
            <p className="text-body-sm text-secondary">{label}</p>
            <span className="flex-1" />
            <p className="text-body-sm text-primary">{current[key]}</p>
          </div>
          <div className="flex min-w-0 flex-1 justify-end px-4 py-2.5">
            <p className="text-label-md text-primary">{recommended[key]}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
