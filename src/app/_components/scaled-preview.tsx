"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

interface ScaledPreviewProps {
  width: number;
  height: number;
  children: ReactNode;
}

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
