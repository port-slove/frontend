"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AlertIcon, CloseIcon, Toast, ToastStack } from "@/shared/ui";

export function HoldToast() {
  const [open, setOpen] = useState(true);
  const router = useRouter();

  if (!open) return null;

  return (
    <ToastStack>
      <Toast
        variant="plain"
        tone="error"
        icon={<AlertIcon />}
        closeIcon={<CloseIcon />}
        title="SEOHAE STAR 권고 자동 보류"
        description="신뢰도 32점. 위치를 검증한 뒤 Target ETA와 권고 속도를 다시 계산합니다"
        actionLabel="위치 검증하기"
        time="방금"
        onAction={() => router.push("/admin/reliability")}
        onClose={() => setOpen(false)}
      />
    </ToastStack>
  );
}
