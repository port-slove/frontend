"use client";

import { type ReactNode, useState } from "react";

import { cn } from "@/shared/lib/cn";
import { Card, ScheduleBlock, Tooltip } from "@/shared/ui";

import { formatDateTime, formatTime, getDays, getTicks, hoursFrom, toPercent } from "./gantt-time";
import type { GanttRange, Pier, ScheduleItem } from "./types";

const LEGEND: { label: string; swatch: string }[] = [
  // Figma 는 빈 테두리 사각형이지만, 실제 블록(회색 배경 + 진한 막대)과 맞춰 둡니다.
  { label: "하역 중", swatch: "border-l-3 border-gray-900 bg-surface-muted" },
  { label: "접안 예정", swatch: "border-l-3 border-gray-300 bg-surface" },
  { label: "대기 예상", swatch: "border-l-3 border-warning bg-warning-subtle" },
  { label: "지연", swatch: "border-l-3 border-error bg-error-subtle" },
  { label: "보류", swatch: "border-l-3 border-gray-300 bg-surface-muted" },
  { label: "추천", swatch: "border border-dashed border-gray-900 bg-surface" },
];

export interface BerthGanttProps {
  range: GanttRange;
  piers: Pier[];
  items: ScheduleItem[];
  /** 꺼져 있으면 블록에 상세 툴팁을 띄우지 않습니다. */
  detailEnabled: boolean;
}

export function BerthGantt({ range, piers, items, detailEnabled }: BerthGanttProps) {
  // 누르면 고정(openId), 올려 두면 미리보기(hoverId)
  const [openId, setOpenId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const days = getDays(range);
  const ticks = getTicks(range);
  const dayEdges = new Set(days.map((day) => day.startHour));
  const nowPercent = toPercent(range, hoursFrom(range, range.now));
  const rowCount = piers.reduce((sum, pier) => sum + pier.berths.length, 0);
  let rowIndex = 0;

  return (
    <Card variant="flat" className="min-w-0 flex-1 gap-0 overflow-hidden p-0 shadow-xs">
      <div className="flex">
        {/* 부두 · 선석 라벨 열 */}
        <div className="flex w-32 shrink-0 flex-col border-r border-default">
          <div className="flex h-14 items-end border-b border-default pb-1.5 text-caption-md text-tertiary">
            <span className="w-18 pl-4">부두</span>
            <span className="w-14 pl-3.5">선석</span>
          </div>
          {piers.map((pier, index) => (
            <div key={pier.name} className={cn("flex", index > 0 && "border-t border-gray-300")}>
              <div className="flex w-18 flex-col justify-center gap-0.5 border-r border-default pl-4 whitespace-nowrap">
                <p className="text-label-md text-primary">{pier.name}</p>
                <p className="text-caption-sm text-primary">{pier.operator}</p>
              </div>
              <div className="flex w-14 flex-col">
                {pier.berths.map((berth, berthIndex) => (
                  <p
                    key={berth}
                    className={cn(
                      "flex h-18 items-center pl-4.5 text-label-md text-primary",
                      berthIndex > 0 && "border-t border-default",
                    )}
                  >
                    {berth}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* 타임라인 열 */}
        <div className="relative min-w-0 flex-1">
          {/* 배경: 날짜 구분선 · 6시간 눈금선 */}
          <div aria-hidden className="absolute inset-0">
            {ticks
              .filter((tick) => tick.hour < range.hours && !dayEdges.has(tick.hour))
              .map((tick) => (
                <div
                  key={tick.hour}
                  className="absolute top-6.5 bottom-0 w-px bg-gray-100"
                  style={{ left: `${toPercent(range, tick.hour)}%` }}
                />
              ))}
            {days
              .filter((day) => day.startHour > 0)
              .map((day) => (
                <div
                  key={day.label}
                  className="absolute inset-y-0 w-px bg-gray-300"
                  style={{ left: `${toPercent(range, day.startHour)}%` }}
                />
              ))}
          </div>

          <div className="relative h-14 border-b border-default">
            {days.map((day) => (
              <span
                key={day.label}
                className="absolute top-1.5 pl-2 text-caption-md whitespace-nowrap text-primary"
                style={{ left: `${toPercent(range, day.startHour)}%` }}
              >
                {day.label}
              </span>
            ))}
            {ticks.map((tick) => (
              <span
                key={tick.hour}
                className={cn(
                  "absolute top-9 text-caption-sm text-tertiary",
                  tick.hour >= range.hours ? "-translate-x-full pr-1" : "-translate-x-1/2",
                )}
                style={{ left: `${toPercent(range, tick.hour)}%` }}
              >
                {tick.label}
              </span>
            ))}
          </div>

          {piers.map((pier, pierIndex) => (
            <div key={pier.name} className={cn(pierIndex > 0 && "border-t border-gray-300")}>
              {pier.berths.map((berth, berthIndex) => {
                const currentRow = rowIndex++;
                // 아래쪽 두 줄은 툴팁이 카드 밖으로 넘치지 않게 위로 띄웁니다.
                const openAbove = currentRow >= rowCount - 2;
                return (
                  <div
                    key={berth}
                    className={cn("relative h-18", berthIndex > 0 && "border-t border-default")}
                  >
                    {items
                      .filter((item) => item.berth === berth)
                      .map((item) => {
                        const left = toPercent(range, hoursFrom(range, item.start));
                        const right = toPercent(range, hoursFrom(range, item.end));
                        const pinned = openId === item.id;
                        const open = detailEnabled && (pinned || hoverId === item.id);
                        return (
                          <div
                            key={item.id}
                            className={cn("absolute top-1.5 px-0.5", open && "z-20")}
                            style={{ left: `${left}%`, width: `${right - left}%` }}
                            onMouseEnter={() => setHoverId(item.id)}
                            onMouseLeave={() => setHoverId(null)}
                          >
                            <ScheduleBlock
                              status={item.status}
                              time={`${formatTime(item.start)} – ${formatTime(item.end)}`}
                              name={item.name}
                              meta={item.meta}
                              selected={open}
                              aria-expanded={detailEnabled ? open : undefined}
                              onClick={() => detailEnabled && setOpenId(pinned ? null : item.id)}
                              onBlur={() => setOpenId(null)}
                              className="w-full"
                            />
                            {open && (
                              <Tooltip
                                role="tooltip"
                                label="선박명"
                                title={item.name}
                                code={item.voyage ? `(${item.voyage})` : ""}
                                rows={tooltipRows(pier.name, item)}
                                className={cn(
                                  "absolute",
                                  openAbove ? "bottom-full mb-1" : "top-full mt-1",
                                  left > 60 ? "right-0.5" : "left-0.5",
                                )}
                              />
                            )}
                          </div>
                        );
                      })}
                  </div>
                );
              })}
            </div>
          ))}

          {/* 현재 시각 */}
          <div
            aria-hidden
            className="pointer-events-none absolute top-14 bottom-0 z-10 border-l-[1.5px] border-gray-900"
            style={{ left: `${nowPercent}%` }}
          />
          <span
            className="absolute top-9 z-10 -translate-x-1/2 bg-surface px-0.5 text-caption-sm whitespace-nowrap text-secondary"
            style={{ left: `${nowPercent}%` }}
          >
            현재 {formatTime(range.now)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 border-t border-default px-4 py-3">
        {LEGEND.map((item) => (
          <span key={item.label} className="flex items-center gap-1.5">
            <span className={cn("size-3 rounded-xs", item.swatch)} />
            <span className="text-caption-md text-secondary">{item.label}</span>
          </span>
        ))}
        <span className="flex-1" />
        <span className="text-caption-md text-tertiary">
          블록을 누르면 상세, 길게 누르면 코멘트
        </span>
      </div>
    </Card>
  );
}

function tooltipRows(pierName: string, item: ScheduleItem) {
  const rows: { label: string; value: ReactNode }[] = [
    { label: "상태", value: item.statusLabel ?? item.status },
    { label: "선석", value: `${pierName} ${item.berth}` },
    { label: "접안 예정", value: formatDateTime(item.start) },
    { label: "출항 예정", value: formatDateTime(item.end) },
  ];
  if (item.advisory) {
    rows.push({
      label: "권고 속도",
      value: item.advisory.split(" · ").map((part) => <span key={part}>{part}</span>),
    });
  }
  return rows;
}
