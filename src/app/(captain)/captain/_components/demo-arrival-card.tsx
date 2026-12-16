"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authQueries } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";
import { demoJitApi, demoJitQueries } from "@/shared/api/demo-jit";
import { Button, Card, CardDescription, CardTitle } from "@/shared/ui";

import { comparisonRows, RecommendationComparison } from "./recommendation-comparison";

const kstTime = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function DemoArrivalCard() {
  const { data: user } = useQuery(authQueries.me());
  if (user?.role !== "captain") return null;
  return <CaptainInbox key={user.id} userId={user.id} />;
}

function CaptainInbox({ userId }: { userId: number }) {
  const client = useQueryClient();
  const query = demoJitQueries.captain(userId);
  const inbox = useQuery(query);
  const respond = useMutation({
    mutationFn: demoJitApi.respond,
    onSettled: () => client.invalidateQueries({ queryKey: query.queryKey }),
  });
  const item = inbox.data?.item;
  if (inbox.isError) return null;
  if (item?.status !== "pending") {
    return respond.isSuccess ? (
      <Card variant="outlined" role="status">
        권고를 {respond.variables === "accept" ? "수용" : "거절"}했습니다.
      </Card>
    ) : null;
  }

  const { jit } = item;
  const delta = jit.recommended_speed_kn - item.sog_kn;
  const rows = comparisonRows({
    current_speed: `${item.sog_kn.toFixed(1)} kn`,
    recommended_speed: `${jit.recommended_speed_kn.toFixed(1)} kn`,
    speed_delta: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)} kn`,
    current_eta: kstTime.format(new Date(jit.eta)),
    target_eta: kstTime.format(new Date(jit.target_eta)),
    fuel_saved: `${jit.fuel_saved_t.toFixed(1)} t`,
    co2_saved: `${jit.co2_saved_t.toFixed(1)} t`,
  });

  return (
    <Card variant="outlined">
      <CardTitle>응답 대기 · 입항 권고</CardTitle>
      <CardDescription>
        {item.vessel_name} · MMSI {item.mmsi} · 시뮬레이션 (실제 운항에 반영되지 않음) · KST 기준
      </CardDescription>
      <RecommendationComparison rows={rows} />
      <div className="flex gap-2">
        <Button size="md" disabled={respond.isPending} onClick={() => respond.mutate("accept")}>
          권고 수용
        </Button>
        <Button
          size="md"
          variant="outline"
          disabled={respond.isPending}
          onClick={() => respond.mutate("reject")}
        >
          권고 거절
        </Button>
      </div>
      {respond.isError && (
        <p role="alert" className="text-body-sm text-error">
          {respond.error instanceof ApiError
            ? respond.error.message
            : "응답을 저장하지 못했습니다."}
        </p>
      )}
    </Card>
  );
}
