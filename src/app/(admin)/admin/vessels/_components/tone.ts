import type { ChipTone } from "@/shared/ui";

/** 새 디자인은 채워진 칩 대신 글자색으로 상태를 표시합니다. */
export const toneTextClass: Record<ChipTone, string> = {
  neutral: "text-secondary",
  brand: "text-brand",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
  dark: "text-primary",
};

/** 신뢰도 숫자: 정상 범위는 기본 글자색, 낮을 때만 색으로 강조합니다. */
export function scoreTextClass(tone: ChipTone) {
  return tone === "success" ? "text-primary" : toneTextClass[tone];
}
