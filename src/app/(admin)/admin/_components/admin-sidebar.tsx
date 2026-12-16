"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";

import { authQueries } from "@/shared/api/auth";

import {
  BellIcon,
  CalendarIcon,
  ClockIcon,
  LogoIcon,
  ShieldCheckIcon,
  Sidebar,
  type SidebarItem,
  SidebarLabel,
  sidebarNavItemClassName,
  TargetIcon,
  UserIcon,
} from "@/shared/ui";
import { useSidebarCollapsed } from "@/shared/lib/use-sidebar-collapsed";

import { useDismiss, useNotificationMenu } from "./notification-menu";

export const ADMIN_NAV_ITEMS: readonly SidebarItem[] = [
  { label: "운영 현황", href: "/admin", icon: <TargetIcon /> },
  { label: "선박 모니터링", href: "/admin/vessels", icon: <LogoIcon /> },
  { label: "선석 스케줄", href: "/admin/berths", icon: <CalendarIcon /> },
  { label: "입항 최적화", href: "/admin/optimization", icon: <ClockIcon /> },
  { label: "신뢰도 검사", href: "/admin/reliability", icon: <ShieldCheckIcon /> },
  { label: "계정 · 권한 관리", href: "/admin/users", icon: <UserIcon /> },
];

function activeHrefFromPathname(pathname: string) {
  const match = ADMIN_NAV_ITEMS.filter((item) => item.href !== "/admin").find((item) =>
    pathname.startsWith(item.href),
  );
  return match?.href ?? "/admin";
}

export interface AdminSidebarProps {
  userName?: string;
}

export function AdminSidebar({ userName }: AdminSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: me } = useQuery(authQueries.me());
  const resolvedUserName = me?.name ?? userName ?? "항만관리자";
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const notifications = useNotificationMenu();
  const { open, toggle, close } = notifications;
  const containerRef = useDismiss(open, close);

  return (
    <div ref={containerRef} className="sticky top-0 z-30 flex h-screen shrink-0">
      <Sidebar
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        items={ADMIN_NAV_ITEMS}
        activeHref={activeHrefFromPathname(pathname)}
        onSearchSubmit={(query) =>
          router.push(query ? `/admin/vessels?q=${encodeURIComponent(query)}` : "/admin/vessels")
        }
        userName={resolvedUserName}
        footer={
          <button
            type="button"
            onClick={toggle}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={
              notifications.unreadCount > 0
                ? `알림 ${notifications.unreadCount}건 읽지 않음`
                : "알림"
            }
            title={collapsed ? "알림" : undefined}
            className={sidebarNavItemClassName(open)}
          >
            <span className="relative flex">
              <BellIcon />
              {notifications.unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-white bg-error" />
              )}
            </span>
            <SidebarLabel>알림</SidebarLabel>
          </button>
        }
      />
      {notifications.panel && (
        <div className="absolute bottom-6 left-full z-40 -ml-2">{notifications.panel}</div>
      )}
    </div>
  );
}
