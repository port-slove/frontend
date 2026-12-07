"use client";

import { usePathname } from "next/navigation";

import {
  BellIcon,
  ClockIcon,
  MapIcon,
  SendIcon,
  Sidebar,
  type SidebarItem,
  SidebarLabel,
  sidebarNavItemClassName,
} from "@/shared/ui";
import { useSidebarCollapsed } from "@/shared/lib/use-sidebar-collapsed";

// TODO: 항해 현황·수신 이력 화면은 아직 없습니다(라우트 미구현).
const NAV_ITEMS: readonly SidebarItem[] = [
  { label: "도착 권고", href: "/captain", icon: <SendIcon /> },
  { label: "항해 현황", href: "/captain/voyage", icon: <MapIcon /> },
  { label: "수신 이력", href: "/captain/history", icon: <ClockIcon /> },
];

function activeHrefFromPathname(pathname: string) {
  const match = NAV_ITEMS.filter((item) => item.href !== "/captain").find((item) =>
    pathname.startsWith(item.href),
  );
  return match?.href ?? "/captain";
}

export interface CaptainSidebarProps {
  userName: string;
  userSubtitle?: string;
}

export function CaptainSidebar({ userName, userSubtitle }: CaptainSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useSidebarCollapsed();

  return (
    <div className="sticky top-0 flex h-screen shrink-0">
      <Sidebar
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        items={NAV_ITEMS}
        activeHref={activeHrefFromPathname(pathname)}
        showSearch={false}
        userName={userName}
        userSubtitle={userSubtitle}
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
