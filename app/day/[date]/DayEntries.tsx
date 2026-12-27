'use client'
import {useEffect, useState} from "react";
import {EntryList} from "@/components/EntryList";
import {ErrorMessage} from "@/components/ErrorMessage";
import {getDayEntries, type Entry} from "@/utils/api";

export const DayEntries = ({date}: {date: string}) => {
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getDayEntries(date, controller.signal)
      .then(data => {
        setEntries(data)
        setError(null)
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) {
          setError(err.message)
        }
      })
    return () => controller.abort()
  }, [date])

  if (error) {
    return <ErrorMessage text={error}/>
  }
  if (!entries) {
    return <p className="text-neutral-400">Загрузка...</p>
  }
  if (entries.length === 0) {
    return <p className="text-neutral-400">В этот день записей нет</p>
  }
  return <EntryList entries={entries}/>
}
