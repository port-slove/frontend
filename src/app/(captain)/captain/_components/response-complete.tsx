import { cn } from "@/shared/lib/cn";
import { Button, CheckIcon, PageTitle } from "@/shared/ui";

import { MetaList, Panel, PanelHeader, toneTextClass } from "./panel";
import type { ConfirmedInfoRow, ControlMessage, ResponseResult, ResponseStep } from "./types";

export interface ResponseCompleteProps {
  senderOrg: string;
  result: ResponseResult;
  onChangeResponse: () => void;
}

export function ResponseComplete({ senderOrg, result, onChangeResponse }: ResponseCompleteProps) {
  return (
    <>
      <PageTitle
        title="도착 권고"
        subtitle={[
          `${senderOrg}에 응답을 보냈습니다`,
          `${result.sentAt} 전송`,
          `현재 ${result.now}`,
        ]}
      />

      <Panel className="gap-0">
        <div className="flex items-center gap-4 px-6 py-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success text-on-brand">
            <CheckIcon className="size-5" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-h3 text-primary">{result.title}</p>
            <p className="text-body-sm text-secondary">{result.description}</p>
          </div>
          <Button variant="outline" size="sm" onClick={onChangeResponse}>
            응답 변경
          </Button>
        </div>
        <ol className="flex px-6 py-5">
          {result.steps.map((step, index) => (
            <Step
              key={step.label.join(" ")}
              step={step}
              isLast={index === result.steps.length - 1}
            />
          ))}
        </ol>
      </Panel>

      <div className="flex items-stretch gap-5">
        <ConfirmedInfoPanel rows={result.confirmedInfo} />
        <ControlMessagesPanel messages={result.messages} />
      </div>
    </>
  );
}

const stepDotClass: Record<ResponseStep["state"], string> = {
  done: "bg-inverse",
  current: "border-2 border-warning bg-surface",
  upcoming: "border-2 border-gray-300 bg-surface",
};

function Step({ step, isLast }: { step: ResponseStep; isLast: boolean }) {
  return (
    <li className="flex min-w-0 flex-1 flex-col gap-2">
      <span className="flex items-center">
        <span className={cn("size-3 shrink-0 rounded-full", stepDotClass[step.state])} />
        {!isLast && (
          <span
            className={cn("h-0.5 flex-1", step.state === "done" ? "bg-inverse" : "bg-gray-200")}
          />
        )}
      </span>
      <span className="flex flex-col gap-0.5 pr-3">
        <MetaList
          className={cn(
            "gap-3 text-label-md",
            step.state === "upcoming" ? "text-secondary" : "text-primary",
          )}
          items={step.label}
        />
        <MetaList
          className={cn(
            "text-caption-md",
            step.state === "current" ? "text-warning" : "text-tertiary",
          )}
          items={step.meta}
        />
      </span>
    </li>
  );
}

function ConfirmedInfoPanel({ rows }: { rows: readonly ConfirmedInfoRow[] }) {
  return (
    <Panel className="min-w-0 flex-1 gap-0">
      <PanelHeader title="확정 예정 정보" className="pb-2" />
      <dl className="flex flex-col">
        {rows.map((row, index) => (
          <div
            key={row.label}
            className={cn(
              "flex items-center justify-between gap-5 py-3",
              index < rows.length - 1 && "border-b border-default",
            )}
          >
            <dt className="text-body-sm whitespace-nowrap text-secondary">{row.label}</dt>
            <dd>
              <MetaList
                className={cn("gap-3 text-label-md", toneTextClass[row.tone ?? "default"])}
                items={row.values}
              />
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function ControlMessagesPanel({ messages }: { messages: readonly ControlMessage[] }) {
  return (
    <Panel className="w-120 shrink-0 gap-3.5">
      <PanelHeader title="관제 메시지" />
      <ul className="flex flex-col gap-3.5">
        {messages.map((message) => {
          const fromVessel = message.from === "vessel";
          return (
            <li
              key={`${message.time}-${message.text}`}
              className={cn("flex flex-col gap-1", fromVessel ? "items-end" : "items-start")}
            >
              <p className="flex items-center gap-1.5 text-caption-md whitespace-nowrap">
                <MetaList
                  className={fromVessel ? "text-primary" : "text-secondary"}
                  items={message.sender}
                />
                <span className="text-tertiary">{message.time}</span>
              </p>
              <p
                className={cn(
                  "w-90 rounded-lg px-3.5 py-2.5 text-body-sm",
                  fromVessel ? "bg-brand text-on-brand" : "bg-surface-muted text-primary",
                )}
              >
                {message.text}
              </p>
            </li>
          );
        })}
      </ul>
      {/* TODO: VHF 호출 연동 방식 확정 후 연결 */}
      <Button variant="outline" size="sm" fullWidth>
        VHF 호출
      </Button>
    </Panel>
  );
}
