"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { NotificationPanel, type NotificationGroup } from "@/shared/ui";
import { useLocalStorage } from "@/shared/lib/use-local-storage";
import { useNow } from "@/shared/lib/use-now";

import { formatKstTimeFrom } from "@/app/(admin)/admin/_lib/format";
import { aiSummary, ruleSummary, type ReviewItem } from "@/app/(admin)/admin/_lib/review";
import { resolvingRecord, useReviewActions } from "@/app/(admin)/admin/_lib/review-actions";
import { useReviewItems } from "@/app/(admin)/admin/_lib/use-review-items";

const TABS = ["전체", "신뢰도", "AI 판정"] as const;
type NotificationTab = (typeof TABS)[number];

const MAX_ITEMS = 50;
const READ_KEY = "popo.admin.read-notifications";
const EMPTY_READ: string[] = [];

const kstDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" });

function notificationId(item: ReviewItem) {
  return `${item.mmsi}@${item.signature}`;
}

function prune(ids: string[], items: ReviewItem[]) {
  const live = new Set(items.map(notificationId));
  return [...new Set(ids)].filter((id) => live.has(id));
}

function matchesTab(item: ReviewItem, tab: NotificationTab) {
  if (tab === "신뢰도") return item.rule !== undefined;
  if (tab === "AI 판정") return item.ai !== undefined;
  return true;
}

function describe(item: ReviewItem) {
  const parts: string[] = [];
  if (item.rule) parts.push(`${ruleSummary(item.rule)} · 신뢰도 ${item.rule.score}점`);
  if (item.ai) parts.push(aiSummary(item.ai));
  return parts;
}

export interface NotificationMenuState {
  open: boolean;
  toggle: () => void;
  close: () => void;
  unreadCount: number;
  panel: ReactNode;
}

export function useNotificationMenu(): NotificationMenuState {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [tab, setTab] = useState<NotificationTab>("전체");
  const [readIds, setReadIds] = useLocalStorage(READ_KEY, EMPTY_READ);
  const { items, isPending, isError } = useReviewItems();
  const { records } = useReviewActions();
  const nowMs = useNow();

  const pending = useMemo(
    () => items.filter((item) => !resolvingRecord(item, records)).slice(0, MAX_ITEMS),
    [items, records],
  );
  const readSet = useMemo(() => new Set(readIds), [readIds]);
  const unreadCount = pending.filter((item) => !readSet.has(notificationId(item))).length;

  const groups = useMemo<NotificationGroup[]>(() => {
    const now = nowMs === null ? undefined : new Date(nowMs).toISOString();
    const today = nowMs === null ? null : kstDate.format(new Date(nowMs));
    const visible = pending.filter((item) => matchesTab(item, tab));
    const toEntry = (item: ReviewItem) => {
      const id = notificationId(item);
      return {
        id,
        tone: item.severity,
        unread: !readSet.has(id),
        title: `${item.name} 확인 필요`,
        description: describe(item),
        time: formatKstTimeFrom(item.latestAt, now),
        onClick: () => {
          setReadIds((prev) => prune([...prev, id], items));
          setOpen(false);
          router.push(`/admin/reliability?mmsi=${item.mmsi}`);
        },
      };
    };
    const isToday = (item: ReviewItem) =>
      today === null || kstDate.format(new Date(item.latestAt)) === today;
    const todayItems = visible.filter(isToday);
    const earlier = visible.filter((item) => !isToday(item));
    return [
      { label: "오늘", items: todayItems.map(toEntry) },
      { label: "이전", items: earlier.map(toEntry) },
    ].filter((group) => group.items.length > 0);
  }, [pending, items, tab, readSet, setReadIds, router, nowMs]);

  const tabCounts = useMemo(
    () =>
      Object.fromEntries(
        TABS.filter((t) => t !== "전체").map((t) => [
          t,
          pending.filter((item) => matchesTab(item, t)).length,
        ]),
      ),
    [pending],
  );

  let emptyMessage = "확인이 필요한 선박이 없어요";
  if (isPending) emptyMessage = "알림을 불러오는 중";
  else if (isError) emptyMessage = "알림을 불러오지 못했어요";

  const panel = open ? (
    <NotificationPanel
      role="dialog"
      aria-label="알림"
      unreadCount={unreadCount}
      tabs={[...TABS]}
      tabCounts={tabCounts}
      activeTab={tab}
      onTabChange={(next) => setTab(next as NotificationTab)}
      onMarkAllRead={() =>
        setReadIds((prev) => prune([...prev, ...pending.map(notificationId)], items))
      }
      groups={groups}
      emptyMessage={emptyMessage}
      onViewAllClick={() => {
        setOpen(false);
        router.push("/admin/reliability");
      }}
    />
  ) : null;

  return { open, toggle: () => setOpen((prev) => !prev), close, unreadCount, panel };
}

export function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);
  return ref;
}
