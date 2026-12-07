"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { LogoIcon, SearchIcon } from "./icons";

export interface SidebarItem {
  label: string;
  href: string;
  icon: ReactNode;
}

export interface SidebarProps extends ComponentProps<"aside"> {
  items: readonly SidebarItem[];
  activeHref: string;
  /** false 면 선박명 검색창을 숨깁니다. */
  showSearch?: boolean;
  onSearchSubmit?: (value: string) => void;
  /** 하단 고정 영역(알림 버튼 등). 사용자 정보 위에 놓입니다. */
  footer?: ReactNode;
  userName: string;
  /** 사용자 이름 아래 보조 정보 (예: 소속·직책) */
  userSubtitle?: string;
}

const navItemClassName =
  "flex h-9.5 w-full items-center gap-2.5 rounded-md px-3 text-label-md whitespace-nowrap [&_svg]:size-4.5 [&_svg]:shrink-0";

export function sidebarNavItemClassName(active: boolean) {
  return cn(
    navItemClassName,
    active ? "bg-brand-subtle text-brand" : "text-secondary hover:bg-page [&_svg]:text-tertiary",
  );
}

export function Sidebar({
  items,
  activeHref,
  showSearch = true,
  onSearchSubmit,
  footer,
  userName,
  userSubtitle,
  className,
  ...props
}: SidebarProps) {
  return (
    <aside
      className={cn("flex w-60 shrink-0 flex-col gap-5 bg-surface px-4 pt-6 pb-5", className)}
      {...props}
    >
      <div className="flex items-center gap-2.5 pb-1 pl-2">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-brand text-on-brand [&_svg]:size-4">
          <LogoIcon />
        </span>
        <p className="text-label-lg text-primary">POPO</p>
      </div>

      {showSearch && (
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const value = new FormData(e.currentTarget).get("q");
            onSearchSubmit?.(typeof value === "string" ? value.trim() : "");
          }}
          className="flex h-9 items-center gap-2 rounded-md border border-default bg-surface pl-2.5 focus-within:border-brand"
        >
          <SearchIcon className="size-4 shrink-0 text-tertiary" />
          <input
            type="search"
            name="q"
            aria-label="선박명 검색"
            placeholder="선박명 검색"
            className="min-w-0 flex-1 bg-transparent pr-2.5 text-body-sm text-primary placeholder:text-tertiary focus:outline-none"
          />
        </form>
      )}

      <nav className="flex flex-col gap-0.5">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.href === activeHref ? "page" : undefined}
            className={sidebarNavItemClassName(item.href === activeHref)}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex-1" />

      <div className="flex flex-col gap-3">
        {footer}
        <div className="flex items-center gap-2.5 border-t border-default pt-3.5 pl-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-label-sm text-secondary">
            {userName.slice(0, 1)}
          </span>
          <div className="flex min-w-0 flex-col">
            <p className="text-label-md text-primary">{userName}</p>
            {userSubtitle && <p className="text-caption-md text-tertiary">{userSubtitle}</p>}
          </div>
        </div>
      </div>
    </aside>
  );
}
