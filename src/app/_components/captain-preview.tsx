import { Sparkles } from "lucide-react";

import {
  Button,
  Card,
  CardHeader,
  Chip,
  CompareCard,
  InfoChip,
  LogoIcon,
  SendIcon,
} from "@/shared/ui";

/*
 * 랜딩에서 보여 주는 선장 포털 권고 수신 화면 예시입니다.
 * 공개 페이지라 API 대신 고정된 예시 값을 넣습니다.
 */

export const CAPTAIN_PREVIEW_SIZE = { width: 1040, height: 790 } as const;

const FACTS = [
  ["대상 선박", "SEOHAE STAR"],
  ["MMSI", "440123456"],
  ["배정 선석", "3부두 B2"],
  ["기준점까지", "42 NM"],
] as const;

export function CaptainPreview() {
  return (
    <div className="flex h-full flex-col gap-5 bg-page p-6">
      <header className="flex items-center justify-between rounded-md border border-default bg-surface px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-brand text-on-brand [&_svg]:size-5.5">
            <LogoIcon />
          </span>
          <p className="text-h2 text-primary">POPO</p>
          <span className="text-label-md text-secondary">선장 포털</span>
        </div>
        <div className="flex flex-col items-end">
          <p className="text-label-lg text-primary">SEOHAE STAR</p>
          <p className="text-caption-md text-secondary">선장 · IMO 1234567</p>
        </div>
      </header>

      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <p className="text-h1 text-primary">도착 권고 수신</p>
            <Chip tone="warning">응답 대기</Chip>
          </div>
          <p className="text-body-sm text-secondary">
            부산항 VTS · 14:36 수신 · 3부두 B2 접안 예정 시각(16:30)에 맞춘 감속 권고입니다.
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {FACTS.map(([label, value]) => (
            <InfoChip key={label} label={label} value={value} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_1fr_24rem] gap-4">
        <CompareCard
          title="현재 속도 유지"
          speed="13.6"
          arrival="16:03"
          wait="27분"
          fuel="기준"
          co2="기준"
        />
        <CompareCard
          recommended
          title="권고 수용 시"
          speed="10.2"
          arrival="16:30"
          wait="없음"
          fuel="−8.0 t"
          co2="−24.9 tCO₂"
        />
        <Card variant="outlined" className="gap-4">
          <CardHeader title="응답 선택" />
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between rounded-xl border-[1.5px] border-brand bg-brand-subtle px-4 py-3.5">
              <span className="text-label-md text-brand">권고 수용</span>
              <span className="text-caption-md text-brand">10.2 kn 적용</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-default px-4 py-3.5">
              <span className="text-label-md text-primary">속도 조정 요청</span>
              <span className="text-caption-md text-tertiary">사유 입력</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-default px-4 py-3.5">
              <span className="text-label-md text-primary">수용 불가</span>
              <span className="text-caption-md text-tertiary">운항 사유</span>
            </div>
          </div>
          <Button fullWidth size="md">
            관제실로 응답 전송
            <SendIcon />
          </Button>
        </Card>

        <Card variant="outlined" className="col-span-2 gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-brand" aria-hidden />
            <p className="text-label-lg text-primary">왜 이 속도인가요?</p>
          </div>
          <p className="text-body-sm text-secondary">
            3부두 B2 하역 지연으로 16:30 접안이 예상됩니다. 현재 13.6 kn을 유지하면 항만 앞에서 27분
            묘박 대기가 생기므로, 10.2 kn으로 감속하면 연료 8.0 t(CO₂ 24.9 t)를 절감할 수 있습니다.
          </p>
          <div className="flex flex-col gap-2 border-t border-default pt-4">
            <p className="self-end rounded-2xl rounded-br-xs bg-inverse px-4 py-2.5 text-body-sm text-on-brand">
              기관 안전상 11.2 kn까지만 감속 가능하면 어떻게 되나요?
            </p>
            <p className="self-start rounded-2xl rounded-bl-xs bg-page px-4 py-2.5 text-body-sm text-primary">
              11.2 kn 기준으로 도착 시각 · 묘박 대기 · 연료/CO₂ 절감량을 다시 계산했습니다.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
