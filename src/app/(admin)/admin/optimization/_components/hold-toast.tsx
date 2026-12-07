"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AlertIcon, CloseIcon } from "@/shared/ui";

// Figma `Toast` (548:4217): 권고 자동 보류 알림. 본문 왼쪽 아래(사이드바 240px + 여백 40px)에 고정합니다.
export function HoldToast() {
  const [open, setOpen] = useState(true);
  const router = useRouter();

  if (!open) return null;

  return (
    <div
      role="status"
      className="fixed bottom-6 left-70 z-20 flex w-100 items-start gap-3 rounded-2xl border border-default bg-surface p-4 shadow-lg"
    >
      <span className="pt-0.5 text-error">
        <AlertIcon className="size-4.5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-label-md text-error">SEOHAE STAR 권고 자동 보류</p>
        <p className="text-caption-md text-secondary">
          신뢰도 32점. 위치를 검증한 뒤 Target ETA와 권고 속도를 다시 계산합니다
        </p>
        <div className="flex items-center gap-3 pt-1.5">
          <button
            type="button"
            className="text-label-md text-secondary hover:text-primary"
            onClick={() => router.push("/admin/reliability")}
          >
            위치 검증하기
          </button>
          <p className="text-caption-md text-tertiary">방금</p>
        </div>
      </div>
      <button
        type="button"
        aria-label="닫기"
        className="text-tertiary hover:text-secondary"
        onClick={() => setOpen(false)}
      >
        <CloseIcon className="size-4" />
      </button>
    </div>
  );
}
