"use client";

import { useLocalStorage } from "./use-local-storage";

const SIDEBAR_COLLAPSED_KEY = "popo.sidebar-collapsed";

/** 사이드바 접힘 여부. 새로고침·페이지 이동 후에도 유지되도록 localStorage 에 저장합니다. */
export function useSidebarCollapsed() {
  return useLocalStorage(SIDEBAR_COLLAPSED_KEY, false);
}
