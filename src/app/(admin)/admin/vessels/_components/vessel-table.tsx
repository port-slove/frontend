import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { Button, Card, Checkbox, TableCell, TableHeaderCell, TableVesselCell } from "@/shared/ui";

import { StatusLabel } from "./status-label";
import { scoreTextClass, toneTextClass } from "./tone";
import type { VesselRow } from "./types";

export interface VesselTableProps {
  vessels: VesselRow[];
  total: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  message?: ReactNode;
  onExport?: () => void;
}

export function VesselTable({
  vessels,
  total,
  selectedId,
  onSelect,
  message,
  onExport,
}: VesselTableProps) {
  return (
    <Card variant="flat" className="min-w-0 flex-1 gap-2">
      <div className="flex items-center gap-2">
        <h2 className="text-h4 text-primary">선박 목록</h2>
        <p className="flex-1 text-body-sm text-tertiary">
          {total}척 중 {vessels.length}척
        </p>
        <Button variant="outline" size="sm" onClick={onExport} disabled={vessels.length === 0}>
          내보내기
        </Button>
      </div>

      <div className="max-h-156 min-h-0 flex-1 overflow-y-auto">
        <table className="w-full table-fixed border-separate border-spacing-0">
          <colgroup>
            <col className="w-13" />
            <col />
            <col className="w-24" />
            <col className="w-24" />
            <col className="w-32" />
            <col className="w-24" />
            <col className="w-18" />
            <col className="w-24" />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-surface">
            <tr>
              <TableHeaderCell className="pl-4">선택</TableHeaderCell>
              <TableHeaderCell>선박</TableHeaderCell>
              <TableHeaderCell>구역</TableHeaderCell>
              <TableHeaderCell>항만까지</TableHeaderCell>
              <TableHeaderCell>
                <span className="flex gap-2.5">
                  <span>SOG</span>
                  <span>COG</span>
                </span>
              </TableHeaderCell>
              <TableHeaderCell>AI 판정</TableHeaderCell>
              <TableHeaderCell align="right">신뢰도</TableHeaderCell>
              <TableHeaderCell align="right" className="pr-4">
                마지막 수신
              </TableHeaderCell>
            </tr>
          </thead>
          <tbody>
            {vessels.map((vessel) => {
              const selected = vessel.id === selectedId;
              return (
                <tr
                  key={vessel.id}
                  onClick={() => onSelect(selected ? null : vessel.id)}
                  className={cn("cursor-pointer", selected ? "bg-surface-muted" : "hover:bg-page")}
                >
                  <TableCell className="pl-4">
                    <Checkbox
                      checked={selected}
                      aria-label={`${vessel.name} 선택`}
                      className={cn("size-4 rounded-xs [&_svg]:size-3", !selected && "border")}
                      // 행 클릭과 같은 동작이므로 이벤트가 두 번 처리되지 않게 막습니다.
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(selected ? null : vessel.id);
                      }}
                    />
                  </TableCell>
                  <TableVesselCell name={vessel.name} imo={vessel.identifier} />
                  <TableCell type="muted">{vessel.zone}</TableCell>
                  <TableCell type="muted">{vessel.distance}</TableCell>
                  <TableCell>
                    <span className="flex gap-3">
                      <span>{vessel.sog}</span>
                      <span>{vessel.cog}</span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusLabel label={vessel.ai.label} tone={vessel.ai.tone} />
                  </TableCell>
                  <TableCell
                    type="strong"
                    align="right"
                    className={scoreTextClass(vessel.trust.tone)}
                  >
                    {vessel.trust.label}
                  </TableCell>
                  <TableCell
                    type="caption"
                    align="right"
                    className={cn(
                      "pr-4",
                      vessel.lastReceived.tone !== "neutral" &&
                        toneTextClass[vessel.lastReceived.tone],
                    )}
                  >
                    {vessel.lastReceived.label}
                  </TableCell>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {message}
    </Card>
  );
}
