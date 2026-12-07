import type { AiAnalysis } from "@/app/(admin)/admin/_api/ai-analysis";
import { AI_LEVEL_LABELS, aiReasonLabel, isAiAlert } from "@/app/(admin)/admin/_api/ai-analysis";
import type { MvpAlert } from "@/app/(admin)/admin/_api/mvp";
import { REASON_LABELS } from "@/app/(admin)/admin/_lib/reliability";

export interface ReviewItem {
  mmsi: number;
  name: string;
  severity: "error" | "warning";
  latestAt: string;
  signature: string;
  rule?: MvpAlert;
  ai?: AiAnalysis;
  title: string;
  meta: string;
}

export function vesselLabel(mmsi: number, names: Map<number, string>) {
  return names.get(mmsi) ?? `MMSI ${mmsi}`;
}

export function ruleSummary(alert: MvpAlert) {
  const [main] = alert.reasons;
  return main ? REASON_LABELS[main.code] : "신뢰도 기준 미달";
}

export function aiSummary(analysis: AiAnalysis) {
  const level = analysis.alert_level ? AI_LEVEL_LABELS[analysis.alert_level] : "판정 없음";
  return `AI ${level} · ${aiReasonLabel(analysis.status, analysis.reason)}`;
}

function alertSignature(rule: MvpAlert | undefined, ai: AiAnalysis | undefined) {
  const ruleSig = rule ? `${rule.severity}:${rule.reasons.map((r) => r.code).join("+")}` : "-";
  const aiSig = ai ? `${ai.alert_level}:${ai.reason}` : "-";
  return `${ruleSig}|${aiSig}`;
}

function laterOf(a: string | undefined, b: string | undefined) {
  if (!a) return b ?? "";
  if (!b) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

export function buildReviewItems(
  alerts: MvpAlert[],
  analyses: AiAnalysis[],
  names: Map<number, string>,
): ReviewItem[] {
  const byMmsi = new Map<number, { rule?: MvpAlert; ai?: AiAnalysis }>();
  for (const alert of alerts) byMmsi.set(alert.mmsi, { rule: alert });
  for (const analysis of analyses) {
    if (!isAiAlert(analysis)) continue;
    const mmsi = Number(analysis.mmsi);
    byMmsi.set(mmsi, { ...byMmsi.get(mmsi), ai: analysis });
  }

  const items: ReviewItem[] = [];
  for (const [mmsi, { rule, ai }] of byMmsi) {
    const severity =
      rule?.severity === "high" || ai?.alert_level === "CRITICAL" ? "error" : "warning";
    const meta = [
      rule ? `${ruleSummary(rule)} · 신뢰도 ${rule.score}` : null,
      ai ? aiSummary(ai) : null,
    ]
      .filter(Boolean)
      .join(" · ");
    items.push({
      mmsi,
      name: vesselLabel(mmsi, names),
      severity,
      latestAt: laterOf(rule?.received_at_utc, ai?.computed_at),
      signature: alertSignature(rule, ai),
      rule,
      ai,
      title: vesselLabel(mmsi, names),
      meta,
    });
  }

  return items.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === "error" ? -1 : 1;
    return Date.parse(b.latestAt) - Date.parse(a.latestAt);
  });
}
