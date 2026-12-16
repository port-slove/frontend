"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authApi, authQueries } from "@/shared/api/auth";
import { ApiError } from "@/shared/api/client";
import { Button, TextField } from "@/shared/ui";

import { AuthShell } from "@/app/(auth)/_components/auth-shell";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      queryClient.setQueryData(authQueries.me().queryKey, data.user);
      router.push(data.user.role === "admin" ? "/admin" : "/captain");
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("로그인 중 오류가 발생했습니다. 다시 시도해주세요.");
      }
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    if (!email.trim() || !password) {
      setErrorMessage("이메일과 비밀번호를 모두 입력해주세요.");
      return;
    }
    loginMutation.mutate({ email: email.trim(), password });
  };

  return (
    <AuthShell title="로그인" subtitle="계정으로 로그인하여 항만 관제 또는 선장 포털로 이동하세요.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-primary">이메일</span>
          <TextField
            type="email"
            autoComplete="email"
            placeholder="name@port.kr"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loginMutation.isPending}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-primary">비밀번호</span>
          <TextField
            type="password"
            autoComplete="current-password"
            placeholder="8자 이상 입력"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loginMutation.isPending}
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
          disabled={loginMutation.isPending}
          className="mt-1"
        >
          {loginMutation.isPending ? "로그인 중..." : "로그인"}
        </Button>
      </form>

      <div className="flex items-center justify-between border-t border-default pt-4 text-body-sm">
        <span className="text-secondary">아직 계정이 없으신가요?</span>
        <Link href="/signup" className="text-label-md text-brand hover:underline">
          회원가입
        </Link>
      </div>
    </AuthShell>
  );
}
