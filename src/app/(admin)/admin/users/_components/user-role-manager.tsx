"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { authApi, authQueries, type AuthUser, type UserRole } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";
import { buttonClassName, Card, Chip, PageTitle, Segmented } from "@/shared/ui";

const ROLE_OPTIONS = ["선장", "항만관리자"] as const;
type RoleLabel = (typeof ROLE_OPTIONS)[number];
const ROLE_LABELS: Record<UserRole, RoleLabel> = {
  captain: "선장",
  admin: "항만관리자",
};

export function UserRoleManager() {
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(
    null,
  );

  const { data: me } = useQuery(authQueries.me());
  const { data: users, isPending, error } = useQuery(authQueries.users());

  const roleMutation = useMutation({
    mutationFn: ({
      userId,
      role,
      vesselMmsi,
    }: {
      userId: number;
      role: UserRole;
      vesselMmsi?: number | null;
    }) =>
      authApi.updateUserRole(userId, {
        role,
        ...(role === "captain" && vesselMmsi ? { vessel_mmsi: vesselMmsi } : {}),
      }),
    onSuccess: (updated: AuthUser) => {
      queryClient.invalidateQueries({ queryKey: authQueries.users().queryKey });
      setFeedback({
        tone: "success",
        text: `${updated.name} (${updated.email}) 계정의 역할이 ${ROLE_LABELS[updated.role]}(으)로 변경되었습니다.`,
      });
    },
    onError: (err) => {
      setFeedback({
        tone: "error",
        text: err instanceof ApiError ? err.message : "역할 변경 중 오류가 발생했습니다.",
      });
    },
  });

  if (isPending) {
    return (
      <Card variant="flat" className="p-8 text-center text-body-sm text-secondary">
        사용자 목록을 불러오는 중입니다...
      </Card>
    );
  }

  if (error) {
    const message =
      error instanceof ApiError ? error.message : "사용자 목록을 불러오지 못했습니다.";
    return (
      <Card variant="flat" className="items-start gap-4 p-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-h4 text-primary">관리자 권한이 필요합니다</h2>
          <p className="text-body-sm text-secondary">{message}</p>
        </div>
        <Link href="/login" className={buttonClassName({ variant: "primary", size: "md" })}>
          관리자 계정으로 로그인
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {feedback && (
        <div
          role="status"
          className={
            feedback.tone === "success"
              ? "rounded-xl border border-success bg-success-subtle px-4 py-3 text-body-sm text-success"
              : "rounded-xl border border-error bg-error-subtle px-4 py-3 text-body-sm text-error"
          }
        >
          {feedback.text}
        </div>
      )}

      <Card variant="flat" className="gap-0 overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-default px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-h4 text-primary">등록 계정 목록</h2>
            <Chip tone="neutral">{users?.length ?? 0}명</Chip>
          </div>
          {me && (
            <span className="text-caption-md text-secondary">
              현재 로그인: {me.name} ({me.email})
            </span>
          )}
        </div>

        <div className="divide-y divide-default">
          {(users ?? []).map((user) => {
            const isSelf = me?.id === user.id;
            return (
              <div
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-page/60"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-label-lg text-primary">{user.name}</span>
                    <Chip tone={user.role === "admin" ? "brand" : "neutral"}>
                      {ROLE_LABELS[user.role]}
                    </Chip>
                    {isSelf && <Chip tone="success">내 계정</Chip>}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-caption-md text-secondary">
                    <span>{user.email}</span>
                    {user.vessel_mmsi && <span>MMSI {user.vessel_mmsi}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {user.role === "captain" && user.vessel_mmsi && (
                    <button
                      type="button"
                      disabled={roleMutation.isPending}
                      onClick={() => {
                        setFeedback(null);
                        roleMutation.mutate({
                          userId: user.id,
                          role: "captain",
                          vesselMmsi: user.vessel_mmsi,
                        });
                      }}
                      className={buttonClassName({ variant: "outline", size: "sm" })}
                    >
                      선박 연결 승인
                    </button>
                  )}
                  <Segmented<RoleLabel>
                    options={ROLE_OPTIONS}
                    value={ROLE_LABELS[user.role]}
                    aria-label={`${user.name} 역할 변경`}
                    onValueChange={(label) => {
                      const nextRole: UserRole = label === "항만관리자" ? "admin" : "captain";
                      if (nextRole === user.role || isSelf) return;
                      setFeedback(null);
                      roleMutation.mutate({
                        userId: user.id,
                        role: nextRole,
                        vesselMmsi: user.vessel_mmsi,
                      });
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export function UsersPageHeader() {
  return (
    <PageTitle
      title="계정 · 권한 관리"
      subtitle={[
        "일반 회원가입 계정은 기본 선장 권한으로 생성됩니다",
        "항만관리자 권한을 부여하거나 해제할 수 있습니다",
      ]}
    />
  );
}
