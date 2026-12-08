"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { type Map as MapLibreMap, setWorkerUrl } from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import MapGl, {
  AttributionControl,
  Layer,
  type MapLayerMouseEvent,
  type MapRef,
  NavigationControl,
  Source,
} from "react-map-gl/maplibre";

import type { MapMarkerStatus } from "@/shared/ui";
import { env } from "@/shared/config/env";

import { PORT_MAP, type PortMapProps } from "./port-map";

// maplibre-gl 6 은 워커 파일을 자기 모듈 옆에서 찾는데, 번들 후에는 그 위치에 파일이 없습니다.
// 번들러가 워커 파일을 별도 에셋으로 내보내도록 URL 로 참조해 직접 지정합니다.
setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

const LAYER_ID = "vessels";

// MapMarker(`@/shared/ui`)와 같은 색입니다. 캔버스에 그려야 해서 토큰 대신 값을 씁니다.
const MARKER_COLOR = {
  "항해 중": "#16181e",
  "대기 예상": "#f5a623",
  묘박: "#3f475c",
  "검증 필요": "#f04452",
} as const satisfies Record<MapMarkerStatus, string>;

const BRAND = "#2d7bf3";
const PIXEL_RATIO = 2;
/** md 기준 마커 한 변(px). 흰 테두리 2px 포함 */
const MARKER_PX = 12;

/** 상태별 마커 이미지(원, 묘박은 사각형)를 흰 테두리와 함께 그려 지도에 등록합니다. */
function addMarkerImages(map: MapLibreMap) {
  const size = MARKER_PX * PIXEL_RATIO;
  const border = 2 * PIXEL_RATIO;
  for (const [status, color] of Object.entries(MARKER_COLOR)) {
    if (map.hasImage(status)) continue;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#ffffff";
    if (status === "묘박") {
      const inset = PIXEL_RATIO;
      ctx.fillRect(inset, inset, size - inset * 2, size - inset * 2);
      ctx.fillStyle = color;
      ctx.fillRect(
        inset + border,
        inset + border,
        size - (inset + border) * 2,
        size - (inset + border) * 2,
      );
    } else {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - border, 0, Math.PI * 2);
      ctx.fill();
    }
    map.addImage(status, ctx.getImageData(0, 0, size, size), { pixelRatio: PIXEL_RATIO });
  }
}

export function PortMapGl({
  points,
  markerSize = "sm",
  selectedId,
  onSelect,
  interactive = true,
  zoom,
  children,
}: PortMapProps) {
  const [ready, setReady] = useState(false);
  const [hovering, setHovering] = useState(false);

  const data = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: points.map((point) => ({
        type: "Feature" as const,
        geometry: { type: "Point" as const, coordinates: [point.longitude, point.latitude] },
        properties: {
          id: point.id,
          status: point.status,
          active: point.highlighted === true || point.id === selectedId,
        },
      })),
    }),
    [points, selectedId],
  );

  const [initialViewState] = useState(() => ({
    ...PORT_MAP.center,
    zoom: zoom ?? (markerSize === "md" ? 10.5 : 9.3),
  }));

  // 강조·선택한 선박이 화면 밖에 있으면 그 위치로 이동합니다.
  const mapRef = useRef<MapRef>(null);
  const focus = points.find((point) => point.highlighted || point.id === selectedId);
  const focusLng = focus?.longitude;
  const focusLat = focus?.latitude;
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || focusLng === undefined || focusLat === undefined) return;
    if (map.getBounds().contains([focusLng, focusLat])) return;
    map.flyTo({ center: [focusLng, focusLat], zoom: Math.max(map.getZoom(), 11) });
  }, [ready, focusLng, focusLat]);

  const baseSize = markerSize === "md" ? 1 : 10 / MARKER_PX;

  const handleClick = (event: MapLayerMouseEvent) => {
    const id = event.features?.[0]?.properties?.id;
    if (onSelect && typeof id === "string") onSelect(id);
  };

  return (
    <MapGl
      ref={mapRef}
      initialViewState={initialViewState}
      mapStyle={env.mapStyleUrl}
      interactive={interactive}
      dragRotate={false}
      pitchWithRotate={false}
      touchPitch={false}
      attributionControl={false}
      interactiveLayerIds={onSelect ? [LAYER_ID] : undefined}
      cursor={hovering ? "pointer" : undefined}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={onSelect ? handleClick : undefined}
      onLoad={(event) => {
        // 작은 카드에서는 저작권 표시를 (i) 버튼으로 접어 둡니다. 누르면 펼쳐집니다.
        if (!interactive) {
          event.target
            .getContainer()
            .querySelector(".maplibregl-compact-show")
            ?.classList.remove("maplibregl-compact-show");
        }
        addMarkerImages(event.target);
        setReady(true);
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <AttributionControl compact={!interactive} position="bottom-right" />
      {interactive && <NavigationControl showCompass={false} position="bottom-right" />}
      {ready && (
        <Source id={LAYER_ID} type="geojson" data={data}>
          <Layer
            id={LAYER_ID}
            type="symbol"
            layout={{
              "icon-image": ["get", "status"],
              "icon-allow-overlap": true,
              "icon-ignore-placement": true,
              "icon-size": ["case", ["get", "active"], baseSize * 1.5, baseSize],
              "symbol-sort-key": ["case", ["get", "active"], 1, 0],
            }}
          />
          <Layer
            id={`${LAYER_ID}-active`}
            type="circle"
            filter={["==", ["get", "active"], true]}
            paint={{
              "circle-radius": MARKER_PX * baseSize * 0.75 + 3,
              "circle-opacity": 0,
              "circle-stroke-width": 2,
              "circle-stroke-color": BRAND,
            }}
          />
        </Source>
      )}
      {children}
    </MapGl>
  );
}
