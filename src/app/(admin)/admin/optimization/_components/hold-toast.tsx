"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { AlertIcon, CloseIcon, Toast, ToastStack } from "@/shared/ui";
import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { mvpQueries } from "@/app/(admin)/admin/_api/mvp";

export function HoldToast() {
  const [dismissedMmsi, setDismissedMmsi] = useState<number | null>(null);
  const router = useRouter();

  const { data } = useQuery(mvpQueries.vessels());
  const { data: ais } = useQuery(aisQueries.positions());
  const names = useMemo(() => (ais ? toShipNameMap(ais) : new Map<number, string>()), [ais]);

  const heldVessel = data?.vessels.find(
    (v) =>
      v.map_state === "verification_required" || v.reliability.score < 40 || v.reliability.anomaly,
  );

  if (!heldVessel || dismissedMmsi === heldVessel.mmsi) return null;

  const vesselName = names.get(heldVessel.mmsi) ?? `MMSI ${heldVessel.mmsi}`;

  return (
    <ToastStack>
      <Toast
        variant="plain"
        tone="error"
        icon={<AlertIcon />}
        closeIcon={<CloseIcon />}
        title={`${vesselName} 권고 자동 보류`}
        description={`신뢰도 ${heldVessel.reliability.score}점. 위치를 검증한 뒤 Target ETA와 권고 속도를 다시 계산합니다`}
        actionLabel="위치 검증하기"
        time="방금"
        onAction={() => router.push(`/admin/reliability?vessel=${heldVessel.mmsi}`)}
        onClose={() => setDismissedMmsi(heldVessel.mmsi)}
      />
    </ToastStack>
  );
}
