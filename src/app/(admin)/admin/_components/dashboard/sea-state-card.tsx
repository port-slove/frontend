import type { ReactNode } from "react";

import type { SeaState } from "./types";

export interface SeaStatePanelProps {
  seaState?: SeaState;
  message?: ReactNode;
}

/** 실시간 선박 지도 카드 하단의 해상 상태 영역 */
export function SeaStatePanel({ seaState, message }: SeaStatePanelProps) {
  return (
    <section className="flex flex-col gap-2.5 border-t border-default pt-3.5">
      <div className="flex items-center gap-2">
        <h3 className="flex-1 text-label-md text-primary">해상 상태</h3>
        {seaState && (
          <p className="flex gap-2 text-caption-md whitespace-nowrap text-tertiary">
            {seaState.source.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>
        )}
      </div>
      {seaState ? (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5">
          {seaState.rows.map((row) => (
            <div key={row.label} className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-caption-md text-tertiary">{row.label}</dt>
              <dd className="text-label-md whitespace-pre text-primary">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        message
      )}
    </section>
  );
}
