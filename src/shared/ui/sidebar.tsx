"use client";

import Link from "next/link";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";

import { cn } from "@/shared/lib/cn";
import { ChevronLeftIcon, PopoMark, SearchIcon } from "./icons";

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
  /** 하단 고정 영역(알림 버튼 등). 사용자 정보 위에 놓입니다. 글자는 `SidebarLabel` 로 감싸면 접혔을 때 숨겨집니다. */
  footer?: ReactNode;
  userName: string;
  /** 사용자 이름 아래 보조 정보 (예: 소속·직책) */
  userSubtitle?: string;
  /** 아이콘만 보이도록 접힌 상태 */
  collapsed?: boolean;
  /** 넘기면 접기/펼치기 버튼이 나타납니다. */
  onCollapsedChange?: (collapsed: boolean) => void;
}

// 접힘 상태는 <aside data-collapsed> 로 내려보내고, 하위 요소는 group-data 변형으로 반응합니다.
const navItemClassName =
  "flex h-9.5 w-full items-center gap-2.5 rounded-md px-3 text-label-md whitespace-nowrap [&_svg]:size-4.5 [&_svg]:shrink-0 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0";

export function sidebarNavItemClassName(active: boolean) {
  return cn(
    navItemClassName,
    active ? "bg-brand-subtle text-brand" : "text-secondary hover:bg-page [&_svg]:text-tertiary",
  );
}

/** 사이드바가 접히면 화면에서 숨겨지는(스크린 리더에는 남는) 글자 */
export function SidebarLabel({ className, ...props }: ComponentProps<"span">) {
  return (
    <span className={cn("group-data-[collapsed=true]/sidebar:sr-only", className)} {...props} />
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
  collapsed = false,
  onCollapsedChange,
  className,
  ...props
}: SidebarProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  // 저장된 접힘 상태가 첫 렌더 직후 반영될 때는 애니메이션 없이 바로 적용하고, 사용자가 토글할 때만 너비를 애니메이션합니다.
  const [animated, setAnimated] = useState(false);
  const changeCollapsed = (next: boolean) => {
    setAnimated(true);
    onCollapsedChange?.(next);
  };
  const toggleLabel = collapsed ? "사이드바 펼치기" : "사이드바 접기";

  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        "group/sidebar flex shrink-0 flex-col gap-5 overflow-hidden bg-surface pt-6 pb-5",
        animated && "transition-[width] duration-200",
        collapsed ? "w-17 px-3" : "w-60 px-4",
        className,
      )}
      {...props}
    >
      <div className={cn("flex items-center gap-2.5 pb-1", collapsed ? "flex-col gap-3" : "pl-2")}>
        <PopoMark className="size-5.5 shrink-0 text-primary" />
        <p className={collapsed ? "sr-only" : "flex-1 text-h4 tracking-tight text-primary"}>POPO</p>
        {onCollapsedChange && (
          <button
            type="button"
            onClick={() => changeCollapsed(!collapsed)}
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            title={toggleLabel}
            className="flex size-7 shrink-0 items-center justify-center rounded-sm text-tertiary hover:bg-page hover:text-secondary"
          >
            <ChevronLeftIcon
              className={cn("size-4 transition-transform", collapsed && "rotate-180")}
            />
          </button>
        )}
      </div>

      {showSearch &&
        (collapsed ? (
          <button
            type="button"
            aria-label="선박명 검색"
            title="선박명 검색"
            onClick={() => {
              changeCollapsed(false);
              requestAnimationFrame(() => searchRef.current?.focus());
            }}
            className="flex h-9 items-center justify-center rounded-md border border-default text-tertiary hover:bg-page"
          >
            <SearchIcon className="size-4" />
          </button>
        ) : (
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
              ref={searchRef}
              type="search"
              name="q"
              aria-label="선박명 검색"
              placeholder="선박명 검색"
              className="min-w-0 flex-1 bg-transparent pr-2.5 text-body-sm text-primary placeholder:text-tertiary focus:outline-none"
            />
          </form>
        ))}

      <nav className="flex flex-col gap-0.5">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.href === activeHref ? "page" : undefined}
            title={collapsed ? item.label : undefined}
            className={sidebarNavItemClassName(item.href === activeHref)}
          >
            {item.icon}
            <SidebarLabel>{item.label}</SidebarLabel>
          </Link>
        ))}
      </nav>

      <div className="flex-1" />

      <div className="flex flex-col gap-3">
        {footer}
        <div
          title={collapsed ? userName : undefined}
          className={cn(
            "flex items-center gap-2.5 border-t border-default pt-3.5",
            collapsed ? "justify-center" : "pl-2",
          )}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-label-sm text-secondary">
            {userName.slice(0, 1)}
          </span>
          <SidebarLabel className="flex min-w-0 flex-col">
            <span className="text-label-md whitespace-nowrap text-primary">{userName}</span>
            {userSubtitle && (
              <span className="text-caption-md whitespace-nowrap text-tertiary">
                {userSubtitle}
              </span>
            )}
          </SidebarLabel>
        </div>
      </div>
    </aside>
  );
}
