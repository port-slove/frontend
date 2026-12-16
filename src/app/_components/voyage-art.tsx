"use client";

import { useSyncExternalStore } from "react";

/*
 * 마무리 배너의 항로 그림 (발표 자료 43번 장표).
 * 배가 지나온 길은 실선, 남은 길은 점선으로 그리고, 배는 항로를 따라 목표 지점으로 이동합니다.
 * 동작 줄이기를 켠 사용자에게는 멈춘 그림을 보여 줍니다.
 */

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

/** 지나온 구간 (멈춘 그림에서 실선으로 쓰는 부분) */
const ROUTE_DONE = "M 40 540 C 170 380, 230 330, 340 312 S 480 262, 530 240";
const ROUTE = `${ROUTE_DONE} S 650 186, 730 176`;
const TARGET = { x: 730, y: 176 };
/** 멈춘 그림에서 배가 놓이는 위치와 방향 (ROUTE_DONE 끝점의 접선) */
const STILL_SHIP = { x: 530, y: 240, angle: -22 };

const DURATION = "9s";

function Ship() {
  return (
    <g>
      <circle r="44" fill="white" opacity="0.12" />
      <circle r="24" fill="white" opacity="0.18" />
      {/* +x 방향을 뱃머리로 그려 두면 animateMotion rotate="auto"가 진행 방향으로 돌립니다. */}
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
      {/* 배경 해류선 */}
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

      {/* 남은 항로 */}
      <path
        d={ROUTE}
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeDasharray="5 7"
        strokeLinecap="round"
      />

      {/* 지나온 항로 */}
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

      {/* 목표 지점 */}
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

      {/* 배 */}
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
