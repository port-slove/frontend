import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

/** 실제 화면 예시를 감싸는 브라우저 창 */
export function BrowserFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure
      role="img"
      aria-label={label}
      className="overflow-hidden rounded-3xl border border-default bg-surface shadow-lg"
    >
      <div className="flex items-center gap-2 border-b border-default px-5 py-3.5">
        <span className="size-3 rounded-full bg-red-300" />
        <span className="size-3 rounded-full bg-yellow-300" />
        <span className="size-3 rounded-full bg-green-300" />
      </div>
      {children}
    </figure>
  );
}

export interface Callout {
  title: string;
  description: string;
  /** lg 이상에서 창 위에 띄울 위치 */
  position: string;
}

/**
 * 화면 위에 겹쳐 띄우는 번호 설명 카드입니다.
 * 넓은 화면에서는 창 위에 절대 위치로, 좁은 화면에서는 창 아래 목록으로 놓입니다.
 */
export function Callouts({ items, start = 1 }: { items: Callout[]; start?: number }) {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-3 lg:pointer-events-none lg:absolute lg:inset-0 lg:mt-0 lg:block">
      {items.map((item, index) => (
        <li
          key={item.title}
          className={cn(
            "flex flex-col gap-1 rounded-3xl border border-default bg-surface px-5 py-4",
            "lg:absolute lg:border-transparent lg:shadow-lg",
            item.position,
          )}
        >
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-brand-subtle px-2 py-0.5 text-label-md text-brand tabular-nums">
              {String(start + index).padStart(2, "0")}
            </span>
            <span className="text-h3 text-primary lg:whitespace-nowrap">{item.title}</span>
          </div>
          <p className="text-body-sm text-secondary lg:whitespace-nowrap">{item.description}</p>
        </li>
      ))}
    </ol>
  );
}
