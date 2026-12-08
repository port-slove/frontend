import axios, { type AxiosError } from "axios";

export interface ApiErrorBody {
  code?: string;
  message?: string;
  detail?: string | { msg?: string }[];
}

function messageFrom(body: ApiErrorBody | undefined) {
  if (!body) return undefined;
  if (body.message) return body.message;
  if (typeof body.detail === "string") return body.detail;
  if (Array.isArray(body.detail)) {
    const messages = body.detail.map((item) => item.msg).filter(Boolean);
    if (messages.length > 0) return messages.join(", ");
  }
  return undefined;
}

/** 화면에서 다루기 쉬운 형태로 정규화한 API 에러 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number | null,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// 배포 환경에 백엔드 포트가 노출되지 않아, 항상 같은 오리진의 /api를 호출하고
// next.config.ts의 rewrites가 실제 백엔드로 프록시합니다.
export const apiClient = axios.create({
  baseURL: "/api",
  timeout: 10_000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const TOKEN_STORAGE_KEY = "popo_access_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAccessToken() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status ?? null;
    const body = error.response?.data;

    if (status === 401) {
      clearAccessToken();
    }
    return Promise.reject(new ApiError(messageFrom(body) ?? error.message, status, body?.code));
  },
);
