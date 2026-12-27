import type {Entry} from "@/utils/api";

const pad = (value: number, length = 2) => String(value).padStart(length, "0")

const toDay = (date: Date) =>
  `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

// new Date("2026-12-22") означает полночь по UTC, поэтому собираем дату по частям
const parseDay = (day: string) => {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(year, month - 1, date)
}

export const isValidDay = (day: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(day) && toDay(parseDay(day)) === day

export const formatDay = (day: string) =>
  parseDay(day).toLocaleDateString("ru-RU", {day: "numeric", month: "long", year: "numeric"})

export const formatWeekday = (day: string) =>
  parseDay(day).toLocaleDateString("ru-RU", {weekday: "short", day: "numeric"})

export const groupByDay = (entries: Entry[]) => {
  const days = new Map<string, Entry[]>()
  for (const entry of entries) {
    const day = toDay(new Date(entry.created_at))
    days.set(day, [...(days.get(day) ?? []), entry])
  }
  return [...days]
}
