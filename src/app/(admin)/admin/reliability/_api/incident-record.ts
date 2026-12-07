import { apiClient } from "@/shared/api/client";

export type IncidentTarget = "vts" | "coast_guard";

export interface IncidentEvent {
  action: "create" | "complete";
  occurred_at: string;
  actor: string;
  note?: string;
}

export interface IncidentInput {
  record_id: string;
  vessel_id: string;
  target: IncidentTarget;
  reason: string;
  events: IncidentEvent[];
}

export interface IncidentResult {
  source_mode: "simulation";
  storage: "client_supplied_not_persisted";
  external_transmission: false;
  computed_at: string;
  status: "requested" | "completed";
  input: IncidentInput;
}

const CLOCK_SKEW_MS = 5_000;

export function recordIncident(params: {
  mmsi: number;
  target: IncidentTarget;
  reason: string;
  actor: string;
  note: string;
}) {
  const occurredAt = new Date(Date.now() - CLOCK_SKEW_MS).toISOString();
  const body: IncidentInput = {
    record_id: `incident-${params.mmsi}-${Date.now()}`,
    vessel_id: String(params.mmsi),
    target: params.target,
    reason: params.reason,
    events: [
      { action: "create", occurred_at: occurredAt, actor: params.actor },
      { action: "complete", occurred_at: occurredAt, actor: params.actor, note: params.note },
    ],
  };
  return apiClient
    .post<IncidentResult>("/v1/simulation/incident-record", body)
    .then((res) => res.data);
}
