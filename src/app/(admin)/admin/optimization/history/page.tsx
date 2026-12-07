import { Button, PageTitle } from "@/shared/ui";
import { HistoryFilters } from "./_components/history-filters";
import { HistoryStats } from "./_components/history-stats";
import { HistoryTable } from "./_components/history-table";

export default function Page() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end gap-4">
        <PageTitle title="권고 이력" subtitle="보낸 권고와 선박 응답 기록" className="flex-1" />
        <Button variant="outline" size="sm">
          CSV 내보내기
        </Button>
      </div>

      <HistoryStats />
      <div className="flex w-full flex-col rounded-2xl bg-surface p-4">
        <HistoryFilters />
        <HistoryTable />
      </div>
    </div>
  );
}
