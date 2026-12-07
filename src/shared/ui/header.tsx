"use client";

import type { ChangeEvent, ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { Avatar } from "./avatar";

export const HEADER_TABS = [
  "운영 현황",
  "선박 모니터링",
  "선석 스케줄",
  "입항 최적화",
  "신뢰도 검사",
] as const;

export type HeaderTab = (typeof HEADER_TABS)[number];

export interface HeaderProps extends Omit<ComponentProps<"header">, "onChange"> {
  tabs?: readonly string[];
  active: string;
  onNavigate?: (tab: string) => void;
  logoIcon?: ReactNode;
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (value: string) => void;
  searchIcon?: ReactNode;
  onNotificationsClick?: () => void;
  notificationsIcon?: ReactNode;
  unreadNotifications?: number;
  notificationsExpanded?: boolean;
  avatarIcon?: ReactNode;
  userName: string;
  userRole?: string;
}

export function Header({
  tabs = HEADER_TABS,
  active,
  onNavigate,
  logoIcon,
  showSearch = true,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  searchIcon,
  onNotificationsClick,
  notificationsIcon,
  unreadNotifications = 0,
  notificationsExpanded,
  avatarIcon,
  userName,
  userRole,
  className,
  ...props
}: HeaderProps) {
  return (
    <header
      className={cn(
        "grid grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-md border border-default bg-surface px-5 py-3",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand [&_svg]:size-5.5 [&_svg]:text-on-brand">
          {logoIcon}
        </span>
        <p className="text-h2 text-primary">POPO</p>
      </div>

      <nav className="flex items-center gap-1 rounded-md p-1.5">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => onNavigate?.(tab)}
            className={cn(
              "rounded-md px-5 py-2.5 text-label-md whitespace-nowrap",
              tab === active ? "bg-brand text-on-brand" : "text-secondary",
            )}
          >
            {tab}
          </button>
        ))}
      </nav>

      <div className="flex items-center justify-end gap-3">
        {showSearch && (
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const value = new FormData(e.currentTarget).get("q");
              onSearchSubmit?.(typeof value === "string" ? value.trim() : "");
            }}
            className="flex items-center gap-2 rounded-md bg-page px-4 py-2.5"
          >
            <span className="flex size-4.5 shrink-0 items-center justify-center text-tertiary">
              {searchIcon}
            </span>
            <input
              type="search"
              name="q"
              aria-label="선박명 검색"
              value={searchValue}
              onChange={(e: ChangeEvent<HTMLInputElement>) => onSearchChange?.(e.target.value)}
              placeholder="선박명 검색"
              className="w-36 bg-transparent text-body-sm text-primary placeholder:text-tertiary focus:outline-none"
            />
          </form>
        )}
        <button
          type="button"
          aria-label={unreadNotifications > 0 ? `알림 ${unreadNotifications}건 읽지 않음` : "알림"}
          onClick={onNotificationsClick}
          aria-haspopup="dialog"
          aria-expanded={notificationsExpanded}
          className="relative flex size-6 shrink-0 items-center justify-center rounded-lg [&_svg]:size-5 [&_svg]:text-primary"
        >
          {notificationsIcon}
          {unreadNotifications > 0 && (
            <span className="border-surface absolute -top-0.5 -right-0.5 size-2 rounded-full border bg-error" />
          )}
        </button>
        <Avatar icon={avatarIcon} />
        <div className="flex flex-col items-start">
          <p className="text-label-lg whitespace-nowrap text-primary">{userName}</p>
          {userRole && (
            <p className="text-caption-md whitespace-nowrap text-secondary">{userRole}</p>
          )}
        </div>
      </div>
    </header>
  );
}
