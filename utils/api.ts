import {readServerError} from "@/utils/readServerError";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export const UNITS = ["hours", "minutes", "reps", "km", "meters", "pages", "liters", "ml", "steps"] as const

export type Unit = typeof UNITS[number]

export type Entry = {
  id: number,
  category: string,
  value: number,
  unit: Unit,
  created_at: string,
}

export type NewEntry = Omit<Entry, "id" | "created_at">

export type CategoryTotal = {
  category: string,
  value: number,
}

export type WeekStats = {
  days: {date: string, minutes: number}[],
  minutes: CategoryTotal[],
  other: (CategoryTotal & {unit: Unit})[],
}

const readError = async (res: Response) => {
  if (res.status === 503) {
    return "The model is overloaded. Wait a moment and try again"
  }
  if (res.status === 502) {
    return "The model did not respond. Try again"
  }
  const body = await res.json().catch(() => null)
  return body?.detail ? readServerError(body.detail) : `Server error (${res.status})`
}

const send = async (path: string, options?: RequestInit) => {
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, options)
  } catch (err) {
    if (options?.signal?.aborted) {
      throw err
    }
    throw Error("The server is unavailable. Check that it is running and try again")
  }
  if (!res.ok) {
    throw Error(await readError(res))
  }
  return res
}

const request = async <T>(path: string, options?: RequestInit): Promise<T> =>
  (await send(path, options)).json()

const post = <T>(path: string, body: unknown) =>
  request<T>(path, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(body),
  })

export const getEntries = (signal?: AbortSignal) =>
  request<Entry[]>("/entries", {signal})

const getTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

const dayQuery = (date: string) => new URLSearchParams({date, tz: getTimeZone()})

export const getWeek = (signal?: AbortSignal) =>
  request<WeekStats>(`/week?${new URLSearchParams({tz: getTimeZone()})}`, {signal})

export const getDayEntries = (date: string, signal?: AbortSignal) =>
  request<Entry[]>(`/entries?${dayQuery(date)}`, {signal})

export async function* streamSummary(date: string, signal: AbortSignal) {
  const res = await send(`/summary?${dayQuery(date)}`, {signal})
  if (!res.body) {
    return
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const {done, value} = await reader.read().catch(err => {
      throw signal.aborted ? err : Error("The response was interrupted. Try again")
    })
    if (done) {
      return
    }
    yield decoder.decode(value, {stream: true})
  }
}

export const createEntry = (entry: NewEntry) =>
  post<Entry>("/entries", entry)

export const parsePhrase = (text: string) =>
  post<Entry[]>("/ai_entries", {text})
