import {readServerError} from "@/utils/readServerError";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export const UNITS = ["hours", "minutes", "reps"] as const

export type Unit = typeof UNITS[number]

export type Entry = {
  id: number,
  category: string,
  value: number,
  unit: Unit,
  created_at: string,
}

export type NewEntry = Omit<Entry, "id" | "created_at">

const request = async <T>(path: string, options?: RequestInit): Promise<T> => {
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, options)
  } catch (err) {
    if (options?.signal?.aborted) {
      throw err
    }
    throw Error("Сервер недоступен. Проверь, что он запущен, и попробуй ещё раз")
  }

  if (res.ok) {
    return res.json()
  }
  const body = await res.json().catch(() => null)
  throw Error(body?.detail ? readServerError(body.detail) : `Ошибка сервера (${res.status})`)
}

const post = <T>(path: string, body: unknown) =>
  request<T>(path, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(body),
  })

export const getEntries = (signal?: AbortSignal) =>
  request<Entry[]>("/entries", {signal})

export const getDayEntries = (date: string, signal?: AbortSignal) => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  return request<Entry[]>(`/entries?${new URLSearchParams({date, tz})}`, {signal})
}

export const createEntry = (entry: NewEntry) =>
  post<Entry>("/entries", entry)

export const parsePhrase = (text: string) =>
  post<Entry[]>("/ai_entries", {text})
