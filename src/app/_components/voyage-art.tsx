"use client";

import { useSyncExternalStore } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

const ROUTE_DONE = "M 40 540 C 170 380, 230 330, 340 312 S 480 262, 530 240";
const ROUTE = `${ROUTE_DONE} S 650 186, 730 176`;
const TARGET = { x: 730, y: 176 };
// ROUTE_DONE 끝점의 접선 방향
const STILL_SHIP = { x: 530, y: 240, angle: -22 };

const DURATION = "9s";

function Ship() {
  return (
    <g>
      <circle r="44" fill="white" opacity="0.12" />
      <circle r="24" fill="white" opacity="0.18" />
      {/* 뱃머리를 +x로 그려야 rotate="auto"가 진행 방향을 따릅니다. */}
      <path
        d="M -15 -7.5 L 6 -7.5 L 17 0 L 6 7.5 L -15 7.5 Z"
        fill="white"
        stroke="#16181e"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="1" r="3.5" fill="#2d7bf3" />
    </g>
  );
}

export function VoyageArt({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <svg
      viewBox="0 0 800 560"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden
      className={className}
    >
      <path
        d="M -20 90 C 160 40, 300 150, 470 120 S 700 30, 820 60"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeDasharray="3 7"
      />
      <path
        d="M 260 600 C 380 470, 520 450, 640 420 S 780 330, 840 300"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeDasharray="3 7"
      />

      <path
        d={ROUTE}
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeDasharray="5 7"
        strokeLinecap="round"
      />

      {reducedMotion ? (
        <path d={ROUTE_DONE} stroke="white" strokeOpacity="0.75" strokeWidth="2.5" />
      ) : (
        <path
          d={ROUTE}
          pathLength={1}
          stroke="white"
          strokeOpacity="0.75"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="1 1"
        >
          <animate
            attributeName="stroke-dashoffset"
            values="1;0"
            keyTimes="0;1"
            calcMode="spline"
            keySplines="0.4 0 0.6 1"
            dur={DURATION}
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="1;1;0"
            keyTimes="0;0.9;1"
            dur={DURATION}
            repeatCount="indefinite"
          />
        </path>
      )}

      <g transform={`translate(${TARGET.x} ${TARGET.y})`}>
        <circle r="20" stroke="white" strokeOpacity="0.6" strokeWidth="1.5" />
        <circle r="5" fill="white" />
        {!reducedMotion && (
          <circle r="20" stroke="white" strokeWidth="1.5">
            <animate attributeName="r" values="20;34" dur="2.4s" repeatCount="indefinite" />
            <animate
              attributeName="stroke-opacity"
              values="0.5;0"
              dur="2.4s"
              repeatCount="indefinite"
            />
          </circle>
        )}
      </g>

      {reducedMotion ? (
        <g transform={`translate(${STILL_SHIP.x} ${STILL_SHIP.y}) rotate(${STILL_SHIP.angle})`}>
          <Ship />
        </g>
      ) : (
        <g>
          <animateMotion
            path={ROUTE}
            dur={DURATION}
            rotate="auto"
            repeatCount="indefinite"
            keyPoints="0;1"
            keyTimes="0;1"
            calcMode="spline"
            keySplines="0.4 0 0.6 1"
          />
          <animate
            attributeName="opacity"
            values="0;1;1;0"
            keyTimes="0;0.08;0.9;1"
            dur={DURATION}
            repeatCount="indefinite"
          />
          <Ship />
        </g>
      )}
    </svg>
  );
}
