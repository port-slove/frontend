"use client";

import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";
import { NotificationItem, type NotificationItemProps } from "./notification-item";

export interface NotificationGroup {
  label: string;
  items: (NotificationItemProps & { id: string })[];
}

export interface NotificationPanelProps extends ComponentProps<"div"> {
  unreadCount: number;
  tabs: string[];
  /** 탭 이름 옆에 붙일 건수 */
  tabCounts?: Partial<Record<string, number>>;
  activeTab: string;
  onTabChange?: (tab: string) => void;
  onMarkAllRead?: () => void;
  groups: NotificationGroup[];
  onSettingsClick?: () => void;
  onViewAllClick?: () => void;
  emptyMessage?: string;
}

export function NotificationPanel({
  unreadCount,
  tabs,
  tabCounts,
  activeTab,
  onTabChange,
  onMarkAllRead,
  groups,
  onSettingsClick,
  onViewAllClick,
  emptyMessage = "새 알림이 없어요",
  className,
  ...props
}: NotificationPanelProps) {
  return (
    <div
      className={cn(
        "flex w-100 flex-col items-start overflow-hidden rounded-2xl border border-default bg-surface shadow-lg",
        className,
      )}
      {...props}
    >
      <div className="flex w-full items-center gap-2 px-6 pt-5 pb-3">
        <p className="text-h4 whitespace-nowrap text-primary">알림</p>
        <p className="flex-1 text-caption-md whitespace-nowrap text-brand">새 알림 {unreadCount}</p>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="text-label-md whitespace-nowrap text-secondary hover:text-primary"
        >
          모두 읽음
        </button>
      </div>
      <div role="tablist" className="flex w-full gap-5 border-b border-default px-6">
        {tabs.map((tab) => {
          const count = tabCounts?.[tab];
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={tab === activeTab}
              onClick={() => onTabChange?.(tab)}
              className={cn(
                "-mb-px border-b-2 pt-2 pb-2.5 text-label-md whitespace-nowrap",
                tab === activeTab
                  ? "border-gray-900 text-primary"
                  : "border-transparent text-tertiary hover:text-secondary",
              )}
            >
              {tab}
              {count !== undefined && ` ${count}`}
            </button>
          );
        })}
      </div>
      <div className="flex max-h-120 w-full flex-col items-start overflow-y-auto pt-1 pb-2">
        {groups.length === 0 && (
          <p className="w-full px-6 py-8 text-center text-body-sm text-tertiary">{emptyMessage}</p>
        )}
        {groups.map((group) => (
          <div key={group.label} className="flex w-full flex-col items-start">
            <p className="w-full px-6 pt-3 pb-1 text-caption-md whitespace-nowrap text-tertiary">
              {group.label}
            </p>
            {group.items.map(({ id, ...item }) => (
              <NotificationItem key={id} {...item} />
            ))}
          </div>
        ))}
      </div>
      <div className="flex w-full items-center justify-between border-t border-default px-6 pt-3.5 pb-4">
        {onSettingsClick ? (
          <button
            type="button"
            onClick={onSettingsClick}
            className="text-label-md whitespace-nowrap text-secondary hover:text-primary"
          >
            알림 설정
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onViewAllClick}
          className="text-label-md whitespace-nowrap text-primary hover:text-brand"
        >
          전체 알림 보기
        </button>
      </div>
    </div>
  );
}
