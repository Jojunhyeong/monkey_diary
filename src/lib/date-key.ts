import { format } from "date-fns";

export function localDateKey(date = new Date()) {
  return format(date, "yyyy-MM-dd");
}

export function parseLocalDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}
