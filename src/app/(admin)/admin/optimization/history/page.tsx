import { HistoryFilters } from "./_components/history-filters";
import { HistoryStats } from "./_components/history-stats";
import { HistoryTable } from "./_components/history-table";
import { ShiftReportButton } from "./_components/shift-report-button";

export default function Page() {
  return (
    <div className="flex flex-col gap-5">
      <ShiftReportButton />

      <HistoryStats />
      <div className="flex w-full flex-col rounded-2xl bg-surface p-4">
        <HistoryFilters />
        <HistoryTable />
      </div>
    </div>
  );
}
