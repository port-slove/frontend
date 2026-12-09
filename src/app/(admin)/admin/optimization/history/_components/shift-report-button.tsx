"use client";

import { useMutation } from "@tanstack/react-query";
import { Check, Copy, FileText, Sparkles, X } from "lucide-react";
import { useState } from "react";

import { llmApi } from "@/shared/api/llm";
import { Button, Card, Chip, PageTitle } from "@/shared/ui";

export function ShiftReportButton() {
  const [report, setReport] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<string>("llm");
  const [copied, setCopied] = useState(false);

  const mutation = useMutation({
    mutationFn: () => llmApi.shiftReport("주간 관제 교대"),
    onSuccess: (data) => {
      setReport(data.report);
      setSourceMode(data.source_mode);
      setCopied(false);
    },
  });

  const handleCopy = async () => {
    if (!report) return;
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-3">
        <PageTitle title="권고 이력" subtitle="보낸 권고와 선박 응답 기록" className="flex-1" />
        <Button
          variant="primary"
          size="sm"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          <Sparkles className="size-3.5" />
          {mutation.isPending ? "리포트 생성 중..." : "AI 인수인계 리포트 생성"}
        </Button>
        <Button variant="outline" size="sm">
          CSV 내보내기
        </Button>
      </div>

      {report && (
        <Card variant="flat" className="gap-3 border border-brand/20 bg-brand-subtle/30">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-brand" />
              <h2 className="text-label-lg text-primary">AI 교대 인수인계 리포트</h2>
              <Chip tone={sourceMode === "llm" ? "brand" : "neutral"}>
                {sourceMode === "llm" ? "LLM 생성" : "요약 모드"}
              </Chip>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "복사됨" : "복사"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                aria-label="리포트 닫기"
                onClick={() => setReport(null)}
              >
                <X className="size-3.5" />
              </Button>
            </div>
          </div>
          <pre className="rounded-lg bg-surface p-4 text-body-sm whitespace-pre-wrap text-secondary">
            {report}
          </pre>
        </Card>
      )}
    </div>
  );
}
