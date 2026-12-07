import { Button, Chip } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { HISTORY_ROWS, RESULT_TONE } from "./history-mock-data";

// 열 너비는 Figma 이력 표(550:4359) 기준. 첫·마지막 열은 행 좌우 여백 16px 포함
const COLUMNS = [
  { label: "보낸 시각", className: "w-26.5 pl-4" },
  { label: "선박", className: "" },
  { label: "권고", className: "w-37.5" },
  { label: "Target ETA", className: "w-30" },
  { label: "결과", className: "w-27.5" },
  { label: "응답", className: "w-17.5" },
  { label: "담당", className: "w-22.5" },
  { label: "비고", className: "w-49 pr-4" },
];

const cellClass = "h-13 text-body-sm whitespace-nowrap";

export function HistoryTable() {
  return (
    <>
      <table className="w-full table-fixed">
        <thead>
          <tr className="border-b border-default bg-surface-muted">
            {COLUMNS.map((column) => (
              <th
                key={column.label}
                scope="col"
                className={cn(
                  "h-9 text-left text-caption-md whitespace-nowrap text-tertiary",
                  column.className,
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HISTORY_ROWS.map((row) => (
            <tr key={`${row.sentAt}-${row.name}`} className="border-b border-default">
              <td className={cn(cellClass, "pl-4 text-secondary")}>{row.sentAt}</td>
              <td className={cn(cellClass, "truncate pr-2 text-label-md text-primary")}>
                {row.name}
              </td>
              <td className={cn(cellClass, "text-primary")}>{row.recommendation}</td>
              <td className={cn(cellClass, "text-label-md text-primary")}>{row.targetEta}</td>
              <td className={cellClass}>
                <Chip variant="status" tone={RESULT_TONE[row.result]}>
                  {row.result}
                </Chip>
              </td>
              <td className={cn(cellClass, "text-secondary")}>{row.response}</td>
              <td className={cn(cellClass, "text-secondary")}>{row.owner}</td>
              <td className={cn(cellClass, "truncate pr-4 text-secondary")}>{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between pt-3">
        <p className="text-caption-md text-tertiary">22건 중 9건 표시</p>
        <Button variant="outline" size="sm">
          더 보기
        </Button>
      </div>
    </>
  );
}
