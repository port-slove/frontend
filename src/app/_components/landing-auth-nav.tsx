"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

import { authApi, authQueries } from "@/shared/api/auth";
import { Button, buttonClassName } from "@/shared/ui";

export function LandingAuthNav() {
  const queryClient = useQueryClient();
  const { data: currentUser } = useQuery(authQueries.me());
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authQueries.me().queryKey });
    },
  });

  if (!currentUser) {
    return (
      <nav className="flex items-center gap-1">
        <Link href="/login" className={buttonClassName({ variant: "ghost", size: "sm" })}>
          로그인
        </Link>
        <Link href="/signup" className={buttonClassName({ variant: "primary", size: "sm" })}>
          회원가입
        </Link>
      </nav>
    );
  }

  const isAdmin = currentUser.role === "admin";

  return (
    <nav className="flex items-center gap-1">
      <span className="hidden px-2 text-label-md text-secondary sm:inline">
        {isAdmin ? "항만관리자" : "선장"} · {currentUser.name}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => logoutMutation.mutate()}
        disabled={logoutMutation.isPending}
      >
        로그아웃
      </Button>
      <Link
        href={isAdmin ? "/admin" : "/captain"}
        className={buttonClassName({ variant: "primary", size: "sm" })}
      >
        대시보드
      </Link>
    </nav>
  );
}
