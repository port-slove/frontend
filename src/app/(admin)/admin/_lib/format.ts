const kstTime = new Intl.DateTimeFormat("ko-KR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Seoul",
});

export const EMPTY_VALUE = "—";

export function formatKstTime(iso: string | null | undefined) {
  if (!iso) return EMPTY_VALUE;
  return kstTime.format(new Date(iso));
}

export function formatHoursAsMinutes(hours: number | null) {
  if (hours === null) return EMPTY_VALUE;
  return `${Math.round(hours * 60)}분`;
}

const kstDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" });

export function kstDateKey(value: string | number | Date) {
  return kstDate.format(new Date(value));
}

export function formatKstTimeFrom(iso: string, referenceIso?: string) {
  if (!referenceIso) return formatKstTime(iso);
  const date = kstDateKey(iso);
  if (date === kstDateKey(referenceIso)) return formatKstTime(iso);
  const [, month, day] = date.split("-");
  return `${month}.${day} ${formatKstTime(iso)}`;
}
