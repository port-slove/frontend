import { ImageResponse } from "next/og";

/* iOS 홈 화면 아이콘. 모서리는 iOS가 둥글게 자르므로 `src/app/icon.svg`의 도형을 꽉 채운 배경 위에 그립니다. */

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
        background: "#2d7bf3",
      }}
    >
      <svg width="180" height="180" viewBox="120 120 400 400" fill="none">
        <circle cx="320" cy="320" r="112" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="12" />
        <path
          d="M320 170L356 284L470 320L356 356L320 470L284 356L170 320L284 284Z"
          fill="#ffffff"
          stroke="#ffffff"
          strokeWidth="11"
          strokeLinejoin="round"
        />
        <path
          d="M320 170L356 284L320 320L284 284Z"
          fill="#9cc2fa"
          stroke="#9cc2fa"
          strokeWidth="11"
          strokeLinejoin="round"
        />
        <circle cx="320" cy="320" r="14" fill="#2d7bf3" />
      </svg>
    </div>,
    size,
  );
}
