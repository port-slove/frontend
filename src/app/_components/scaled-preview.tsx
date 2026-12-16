"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

interface ScaledPreviewProps {
  /** 화면을 실제 크기로 그릴 캔버스 너비(px) */
  width: number;
  /** 캔버스 높이(px). 넘치는 부분은 잘립니다. */
  height: number;
  children: ReactNode;
}

/**
 * 실제 화면 컴포넌트를 원래 크기로 그린 뒤 부모 너비에 맞춰 축소합니다.
 * 비율은 CSS aspect-ratio로 먼저 잡아 두므로 측정 전후로 높이가 바뀌지 않습니다.
 */
export function ScaledPreview({ width, height, children }: ScaledPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        inert
        className="absolute top-0 left-0 origin-top-left select-none"
        style={{
          width,
          height,
          transform: `scale(${scale ?? 0})`,
          visibility: scale === null ? "hidden" : "visible",
        }}
      >
        {children}
      </div>
    </div>
  );
}
