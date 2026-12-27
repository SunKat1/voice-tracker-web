'use client'
import {useEffect, useState} from "react";
import {EntryList} from "@/components/EntryList";
import {ErrorMessage} from "@/components/ErrorMessage";
import {getDayEntries, type Entry} from "@/utils/api";
import {DaySummary} from "./DaySummary";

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
    return <p className="text-neutral-400">Loading...</p>
  }
  if (entries.length === 0) {
    return <p className="text-neutral-400">No entries for this day</p>
  }
  return (
    <>
      <DaySummary date={date}/>
      <EntryList entries={entries}/>
    </>
  )
}
