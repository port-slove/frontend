import { ImageResponse } from "next/og";

/* iOS 홈 화면 아이콘. 흰 배경 위에 PopoMark(`src/shared/ui/icons.tsx`)와 같은 도형을 그립니다. */

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
      }}
    >
      <svg width="112" height="112" viewBox="1 1 20 20">
        <rect x="1.5" y="3" width="3" height="16" rx="0.75" fill="#16181e" />
        <path d="M4.5 3H6.5A5 5 0 0 1 6.5 13H4.5Z" fill="#16181e" />
        <circle cx="16" cy="13.5" r="4.5" fill="#2d7bf3" />
      </svg>
    </div>,
    size,
  );
}
