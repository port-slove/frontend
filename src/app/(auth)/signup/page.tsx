"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authApi, authQueries } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";
import { Button, TextField } from "@/shared/ui";

import { AuthShell } from "@/app/(auth)/_components/auth-shell";

export default function SignupPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [vesselMmsi, setVesselMmsi] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const signupMutation = useMutation({
    mutationFn: authApi.signup,
    onSuccess: (data) => {
      queryClient.setQueryData(authQueries.me().queryKey, data.user);
      router.push(data.user.role === "admin" ? "/admin" : "/captain");
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("회원가입 중 오류가 발생했습니다. 다시 시도해주세요.");
      }
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!name.trim() || !email.trim() || !password) {
      setErrorMessage("필수 항목을 모두 입력해주세요.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("비밀번호는 8자 이상이어야 합니다.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("비밀번호가 일치하지 않습니다.");
      return;
    }

    let parsedMmsi: number | null = null;
    if (vesselMmsi.trim()) {
      const numeric = Number(vesselMmsi.trim());
      if (!Number.isInteger(numeric) || numeric < 100000000 || numeric > 999999999) {
        setErrorMessage("선박 MMSI는 9자리 숫자여야 합니다.");
        return;
      }
      parsedMmsi = numeric;
    }

    signupMutation.mutate({
      email: email.trim(),
      password,
      name: name.trim(),
      vessel_mmsi: parsedMmsi,
    });
  };

  return (
    <AuthShell
      title="회원가입"
      subtitle="계정을 생성하면 선장 포털이 기본 연결되며, 항만관리자 권한은 관리자 계정에서 부여합니다."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-primary">이름</span>
          <TextField
            type="text"
            autoComplete="name"
            placeholder="김선장"
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={signupMutation.isPending}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-primary">이메일</span>
          <TextField
            type="email"
            autoComplete="email"
            placeholder="name@port.kr"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={signupMutation.isPending}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-primary">
            담당 선박 MMSI <span className="text-caption-md text-tertiary">(선택)</span>
          </span>
          <TextField
            type="text"
            inputMode="numeric"
            maxLength={9}
            placeholder="예: 440123456"
            value={vesselMmsi}
            onChange={(event) => setVesselMmsi(event.target.value.replace(/\D/g, ""))}
            disabled={signupMutation.isPending}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-primary">비밀번호</span>
          <TextField
            type="password"
            autoComplete="new-password"
            placeholder="8자 이상 입력"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={signupMutation.isPending}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-primary">비밀번호 확인</span>
          <TextField
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호 재입력"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            disabled={signupMutation.isPending}
          />
        </label>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-error bg-error-subtle px-3.5 py-2.5 text-body-sm text-error"
          >
            {errorMessage}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={signupMutation.isPending}
          className="mt-1"
        >
          {signupMutation.isPending ? "가입 처리 중..." : "계정 만들기"}
        </Button>
      </form>

      <div className="flex items-center justify-between border-t border-default pt-4 text-body-sm">
        <span className="text-secondary">이미 계정이 있으신가요?</span>
        <Link href="/login" className="text-label-md text-brand hover:underline">
          로그인
        </Link>
      </div>
    </AuthShell>
  );
}
