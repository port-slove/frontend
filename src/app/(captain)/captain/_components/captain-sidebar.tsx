"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

import { authQueries } from "@/shared/api/auth";

import {
  BellIcon,
  SendIcon,
  Sidebar,
  type SidebarItem,
  SidebarLabel,
  sidebarNavItemClassName,
} from "@/shared/ui";
import { useSidebarCollapsed } from "@/shared/lib/use-sidebar-collapsed";

// TODO: 항해 현황(/captain/voyage)·수신 이력(/captain/history) 화면이 생기면 메뉴에 추가합니다.
export const CAPTAIN_NAV_ITEMS: readonly SidebarItem[] = [
  { label: "도착 권고", href: "/captain", icon: <SendIcon /> },
];

function activeHrefFromPathname(pathname: string) {
  const match = CAPTAIN_NAV_ITEMS.filter((item) => item.href !== "/captain").find((item) =>
    pathname.startsWith(item.href),
  );
  return match?.href ?? "/captain";
}

export interface CaptainSidebarProps {
  userName?: string;
  userSubtitle?: string;
}

export function CaptainSidebar({ userName, userSubtitle }: CaptainSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const { data: me } = useQuery(authQueries.me());
  const resolvedUserName = me?.name ?? userName ?? "선장";
  const resolvedSubtitle = me?.vessel_mmsi
    ? `MMSI ${me.vessel_mmsi}`
    : (userSubtitle ?? "선박 운항");

  return (
    <div className="sticky top-0 flex h-screen shrink-0">
      <Sidebar
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        items={CAPTAIN_NAV_ITEMS}
        activeHref={activeHrefFromPathname(pathname)}
        showSearch={false}
        userName={resolvedUserName}
        userSubtitle={resolvedSubtitle}
        footer={
          // TODO: 선박 알림 API 가 생기면 알림 패널을 연결합니다.
          <button
            type="button"
            title={collapsed ? "알림" : undefined}
            className={sidebarNavItemClassName(false)}
          >
            <BellIcon />
            <SidebarLabel>알림</SidebarLabel>
          </button>
        }
      />
    </div>
  );
}
