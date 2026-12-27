'use client'
import {useEffect, useRef, useState} from "react";
import {ErrorMessage} from "@/components/ErrorMessage";
import {streamSummary} from "@/utils/api";

const WORD_DELAY_MS = 40

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const DaySummary = ({date}: {date: string}) => {
  const [text, setText] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)

  const stop = () => controllerRef.current?.abort()

  useEffect(() => stop, [])

  const start = async () => {
    const controller = new AbortController()
    controllerRef.current = controller
    setText("")
    setError(null)
    setIsStreaming(true)

    try {
      for await (const chunk of streamSummary(date, controller.signal)) {
        // Модель присылает сразу по несколько слов, показываем их по одному
        for (const word of chunk.split(/(?<=\s)/)) {
          await sleep(WORD_DELAY_MS)
          controller.signal.throwIfAborted()
          setText(prev => prev + word)
        }
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError((err as Error).message)
      }
    } finally {
      setIsStreaming(false)
    }
  }

  const startLabel = error ? "Повторить" : text ? "Написать заново" : "Сводка дня"

  return (
    <section className="space-y-3">
      {text && <p className="leading-relaxed whitespace-pre-wrap">{text}</p>}
      {isStreaming && !text && <p className="text-neutral-400">Модель думает...</p>}
      {error && <ErrorMessage text={error}/>}
      {isStreaming
        ? <button type="button" className="rounded border border-neutral-700 px-4 py-2 hover:bg-neutral-800" onClick={stop}>Стоп</button>
        : <button type="button" className="rounded bg-blue-600 px-4 py-2 hover:bg-blue-500" onClick={start}>{startLabel}</button>
      }
    </section>
  )
}
