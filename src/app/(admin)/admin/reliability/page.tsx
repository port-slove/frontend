import { Suspense } from "react";

import { PageTitle } from "@/shared/ui";

import { ReliabilityWorkspace } from "./_components/reliability-workspace";

export default function Page() {
  return (
    <Suspense fallback={<PageTitle title="신뢰도 검사" subtitle="불러오는 중" />}>
      <ReliabilityWorkspace />
    </Suspense>
  );
}
