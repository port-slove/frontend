import Image from "next/image";

import {
  AlertIcon,
  AlertItem,
  BellIcon,
  BerthTile,
  Button,
  Card,
  CardHeader,
  ChevronDownIcon,
  ExportIcon,
  Header,
  IconCircle,
  KpiCard,
  LegendItem,
  LogoIcon,
  MAP_MARKER_STATUSES,
  MapMarker,
  type MapMarkerStatus,
  SearchIcon,
  TableCell,
  TableHeaderCell,
  TableVesselCell,
  UserIcon,
  WarningIcon,
} from "@/shared/ui";

/*
 * 랜딩에서 보여 주는 항만관리자 운영 현황 화면 예시입니다.
 * 실제 대시보드와 같은 컴포넌트를 쓰되, 공개 페이지라 API 대신 고정된 예시 값을 넣습니다.
 */

export const ADMIN_PREVIEW_SIZE = { width: 1280, height: 860 } as const;

const KPIS = [
  { label: "접근 선박", value: "18", unit: "척", delta: "↑ 3", sub: "1시간 전 15척" },
  { label: "묘박 대기", value: "4", unit: "척", delta: "↓ 1", sub: "평균 대기 6h 30m" },
  { label: "권고 수용률", value: "82", unit: "%", delta: "↑ 4%", sub: "오늘 권고 22건 중 18건" },
  { label: "오늘 절감 연료", value: "3.5", unit: "t", delta: "↑ 0.6", sub: "CO₂ 10.9 tCO₂ 감축" },
] as const;

const MARKERS: { status: MapMarkerStatus; x: string; y: string }[] = [
  { status: "항해 중", x: "60%", y: "62%" },
  { status: "항해 중", x: "86%", y: "80%" },
  { status: "항해 중", x: "93%", y: "92%" },
  { status: "대기 예상", x: "70%", y: "90%" },
  { status: "묘박", x: "47%", y: "82%" },
  { status: "묘박", x: "51%", y: "88%" },
  { status: "검증 필요", x: "78%", y: "70%" },
];

const SEA_STATE = [
  ["풍향 · 풍속", "NE 76° · 5.0 m/s"],
  ["파고 · 주기", "0.75 m · 5.5 s"],
  ["조류", "0.3 m/s · 70°"],
  ["가시거리", "10.4 km"],
] as const;

const ARRIVALS = [
  {
    order: 1,
    name: "HANBIT PIONEER",
    imo: "IMO 1234561",
    eta: "15:20",
    speed: "11.2 kn",
    berth: "3부두 B1",
  },
  {
    order: 2,
    name: "SEOHAE STAR",
    imo: "IMO 1234567",
    eta: "16:05",
    speed: "9.8 kn",
    berth: "3부두 B2",
  },
  {
    order: 3,
    name: "NAMHAE GLORY",
    imo: "IMO 1234570",
    eta: "17:40",
    speed: "10.4 kn",
    berth: "4부두 B1",
  },
] as const;

export function AdminPreview() {
  return (
    <div className="flex h-full flex-col gap-5 bg-page p-6">
      <Header
        active="운영 현황"
        logoIcon={<LogoIcon />}
        searchIcon={<SearchIcon />}
        notificationsIcon={<BellIcon />}
        avatarIcon={<UserIcon />}
        unreadNotifications={2}
        userName="부산항 VTS"
        userRole="항만관리자"
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-h1 text-primary">항만 운항 현황</p>
          <p className="text-caption-md text-tertiary">마지막 갱신 14:35 · 5분마다 자동 갱신</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            오늘
            <ChevronDownIcon />
          </Button>
          <Button variant="outline" size="sm">
            내보내기
            <ExportIcon />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {KPIS.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
        <KpiCard
          label="확인 필요"
          value="8"
          unit="건"
          delta="↑ 3"
          sub="검증 필요 2 · 지연 1"
          icon={<IconCircle tone="error" icon={<AlertIcon />} />}
        />
      </div>

      <div className="grid grid-cols-[1fr_22rem] gap-4">
        <Card variant="outlined">
          <CardHeader
            title="실시간 선박 지도"
            badge={<span className="text-caption-md text-tertiary">8척</span>}
          />
          <div className="relative h-80 overflow-hidden rounded-xl">
            <Image
              src="/images/admin/port-map-muted.png"
              alt=""
              fill
              sizes="640px"
              className="object-cover"
            />
            {MARKERS.map((marker, index) => (
              <MapMarker
                key={index}
                status={marker.status}
                size="md"
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: marker.x, top: marker.y }}
              />
            ))}
          </div>
          <div className="flex items-center gap-4">
            {MAP_MARKER_STATUSES.map((status) => (
              <LegendItem key={status} status={status} label={status} />
            ))}
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card variant="outlined">
            <CardHeader
              title="해상 상태"
              badge={<span className="text-caption-md text-tertiary">기상청 · 10분 전</span>}
            />
            <dl className="grid grid-cols-[5rem_1fr] gap-y-2.5">
              {SEA_STATE.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-caption-md text-tertiary">{label}</dt>
                  <dd className="text-label-sm text-primary">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card variant="outlined" className="gap-0">
            <CardHeader
              title="확인 필요"
              badge={<span className="text-caption-md text-tertiary">3건</span>}
            />
            <AlertItem
              icon={<AlertIcon />}
              title="AIS-레이더 위치 불일치"
              meta="SEOHAE STAR · 신뢰도 32"
              time="14:35"
            />
            <AlertItem
              icon={<AlertIcon />}
              title="연속 위치 점프 감지"
              meta="HANBIT PIONEER · 신뢰도 41"
              time="14:31"
            />
            <AlertItem
              severity="warning"
              icon={<WarningIcon />}
              title="도착 지연 예상"
              meta="3부두 B2 · 약 40분"
              time="14:20"
            />
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_22rem] gap-4">
        <Card variant="outlined">
          <CardHeader title="입항 순서" />
          <table className="w-full">
            <thead>
              <tr>
                <TableHeaderCell>순서</TableHeaderCell>
                <TableHeaderCell>선박</TableHeaderCell>
                <TableHeaderCell>목표 도착</TableHeaderCell>
                <TableHeaderCell>권고 속도</TableHeaderCell>
                <TableHeaderCell>선석</TableHeaderCell>
              </tr>
            </thead>
            <tbody>
              {ARRIVALS.map((row) => (
                <tr key={row.order}>
                  <TableCell type="muted">{row.order}</TableCell>
                  <TableVesselCell name={row.name} imo={row.imo} />
                  <TableCell>{row.eta}</TableCell>
                  <TableCell type="strong" className="text-brand">
                    {row.speed}
                  </TableCell>
                  <TableCell type="muted">{row.berth}</TableCell>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card variant="outlined">
          <CardHeader title="선석 현황" />
          <div className="grid grid-cols-2 gap-3">
            <BerthTile berth="3부두 B1" state="하역 중" meta="~15:30 · 82%" progress={82} />
            <BerthTile
              status="delayed"
              berth="3부두 B2"
              state="지연 예상"
              meta="~16:30 · 64%"
              progress={64}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
