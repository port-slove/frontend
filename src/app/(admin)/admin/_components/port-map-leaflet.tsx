"use client";

import L from "leaflet";
import { useEffect, useRef } from "react";

import type { MapMarkerProps, MapMarkerStatus } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

import type { MapBounds } from "./dashboard/mappers";
import type { VesselMapPoint } from "./dashboard/types";

export const INCHEON_CENTER: [number, number] = [37.45, 126.58];
export const INCHEON_BOUNDS: MapBounds = {
  north: 37.55,
  south: 37.3,
  west: 126.21,
  east: 126.89,
};

const STATUS_COLOR: Record<MapMarkerStatus, string> = {
  "항해 중": "#16181e",
  "대기 예상": "#f5a623",
  묘박: "#3f475c",
  "검증 필요": "#f04452",
};

const MARKER_PX: Record<NonNullable<MapMarkerProps["size"]>, number> = {
  lg: 16,
  md: 12,
  sm: 10,
  xs: 8,
};

function createVesselIcon(
  point: VesselMapPoint,
  size: NonNullable<MapMarkerProps["size"]>,
  active: boolean,
) {
  const px = MARKER_PX[size];
  const color = STATUS_COLOR[point.status];
  const isAnchored = point.status === "묘박";
  const box = Math.max(px + 10, 22);
  const ringStyle = active
    ? "box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #2d7bf3; transform: scale(1.25);"
    : "box-shadow: 0 1px 3px rgba(22, 24, 30, 0.25);";
  const radius = isAnchored ? "2px" : "9999px";

  const el = document.createElement("div");
  el.style.width = `${box}px`;
  el.style.height = `${box}px`;
  el.style.display = "flex";
  el.style.alignItems = "center";
  el.style.justifyContent = "center";
  el.style.cursor = "pointer";

  const dot = document.createElement("span");
  dot.style.display = "block";
  dot.style.width = `${px}px`;
  dot.style.height = `${px}px`;
  dot.style.borderRadius = radius;
  dot.style.backgroundColor = color;
  dot.style.border = "2px solid #ffffff";
  dot.style.transition = "transform 150ms ease, box-shadow 150ms ease";
  dot.style.cssText += ringStyle;
  el.appendChild(dot);

  return L.divIcon({
    html: el,
    className: "",
    iconSize: [box, box],
    iconAnchor: [box / 2, box / 2],
  });
}

export interface ConfidenceCircle {
  centerLat: number;
  centerLon: number;
  radiusM: number;
  outside: boolean;
}

export interface PortMapLeafletProps {
  points: VesselMapPoint[];
  markerSize?: MapMarkerProps["size"];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  confidenceCircle?: ConfidenceCircle;
  zoomControl?: boolean;
  defaultZoom?: number;
  className?: string;
}

export function PortMapLeaflet({
  points,
  markerSize = "sm",
  selectedId,
  onSelect,
  confidenceCircle,
  zoomControl = true,
  defaultZoom = 11,
  className,
}: PortMapLeafletProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: INCHEON_CENTER,
      zoom: defaultZoom,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 18,
    }).addTo(map);

    L.tileLayer("https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenSeaMap",
      maxZoom: 18,
      opacity: 0.85,
    }).addTo(map);

    if (zoomControl) {
      L.control.zoom({ position: "bottomright" }).addTo(map);
    }

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, [defaultZoom, zoomControl]);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    let selectedCoords: [number, number] | null = null;

    for (const point of points) {
      const active = Boolean(point.highlighted || point.id === selectedId);
      const marker = L.marker([point.latitude, point.longitude], {
        icon: createVesselIcon(point, markerSize, active),
        zIndexOffset: active ? 500 : 0,
      });

      const title = point.label ?? `MMSI ${point.id}`;
      const speedText = point.sogKn !== undefined ? ` · ${point.sogKn.toFixed(1)} kn` : "";
      marker.bindTooltip(`${title}${speedText}`, {
        direction: "top",
        offset: [0, -10],
        permanent: active,
        opacity: 0.96,
      });

      if (onSelectRef.current) {
        marker.on("click", () => {
          onSelectRef.current?.(point.id);
        });
      }

      marker.addTo(layerGroup);
      if (active) {
        selectedCoords = [point.latitude, point.longitude];
      }
    }

    if (confidenceCircle) {
      const color = confidenceCircle.outside ? "#f04452" : "#2d7bf3";
      L.circle([confidenceCircle.centerLat, confidenceCircle.centerLon], {
        radius: Math.max(40, confidenceCircle.radiusM),
        color,
        fillColor: color,
        fillOpacity: 0.14,
        weight: 2,
        dashArray: "6 4",
      })
        .bindTooltip(`AI 95% 정상 예측 범위 (반경 ${Math.round(confidenceCircle.radiusM)}m)`)
        .addTo(layerGroup);
    }

    if (selectedCoords) {
      map.panTo(selectedCoords, { animate: true });
    }
  }, [points, markerSize, selectedId, confidenceCircle]);

  return (
    <>
      <link rel="stylesheet" href="/leaflet/leaflet.css" precedence="default" />
      <div
        ref={containerRef}
        className={cn("relative isolate z-0 size-full overflow-hidden bg-page", className)}
      />
    </>
  );
}
