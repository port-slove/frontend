"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authQueries } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";
import { demoJitApi, demoJitQueries } from "@/shared/api/demo-jit";
import { Button, Card, CardDescription, CardTitle } from "@/shared/ui";
import { DemoArrivalDetails } from "@/shared/ui/demo-arrival-details";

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
        모의 권고를 {respond.variables === "accept" ? "수용" : "거절"}했습니다.
      </Card>
    ) : null;
  }

  return (
    <Card variant="outlined">
      <CardTitle>응답 대기 · 모의 입항 권고</CardTitle>
      <CardDescription>
        {item.vessel_name} · MMSI {item.mmsi} · 합성 선박 시연 전용 (실제 운항에 반영되지 않음)
      </CardDescription>
      <DemoArrivalDetails item={item} />
      <div className="flex gap-2">
        <Button size="md" disabled={respond.isPending} onClick={() => respond.mutate("accept")}>
          모의 권고 수용
        </Button>
        <Button size="md" variant="outline" disabled={respond.isPending} onClick={() => respond.mutate("reject")}>
          모의 권고 거절
        </Button>
      </div>
      {respond.isError && <p role="alert" className="text-body-sm text-error">{respond.error instanceof ApiError ? respond.error.message : "응답을 저장하지 못했습니다."}</p>}
    </Card>
  );
}
