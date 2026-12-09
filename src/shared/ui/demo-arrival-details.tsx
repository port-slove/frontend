import type { DemoJitItem } from "@/shared/api/demo-jit";

export function DemoArrivalDetails({ item }: { item: DemoJitItem }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm text-secondary">
      <dt>현재 → 권고 속도</dt>
      <dd>{item.sog_kn} → {item.jit.recommended_speed_kn} kn</dd>
      <dt>현재 ETA</dt>
      <dd>{item.jit.eta}</dd>
      <dt>목표 ETA</dt>
      <dd>{item.jit.target_eta}</dd>
      <dt>예상 절감량</dt>
      <dd>연료 {item.jit.fuel_saved_t} t · CO₂ {item.jit.co2_saved_t} t</dd>
    </dl>
  );
}
