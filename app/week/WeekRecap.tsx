'use client'
import {useEffect, useState} from "react";
import {ErrorMessage} from "@/components/ErrorMessage";
import {getWeek, type WeekStats} from "@/utils/api";
import {CategoryDonut} from "./CategoryDonut";
import {DaysChart} from "./DaysChart";

const CARD = "rounded border border-neutral-800 bg-neutral-900 p-4 space-y-4"

export const WeekRecap = () => {
  const [week, setWeek] = useState<WeekStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getWeek(controller.signal)
      .then(data => {
        setWeek(data)
        setError(null)
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) {
          setError(err.message)
        }
      })
    return () => controller.abort()
  }, [])

  if (error) {
    return <ErrorMessage text={error}/>
  }
  if (!week) {
    return <p className="text-neutral-400">Loading...</p>
  }
  if (week.minutes.length === 0 && week.other.length === 0) {
    return <p className="text-neutral-400">No entries this week</p>
  }

  return (
    <>
      {week.minutes.length > 0 && (
        <>
          <section className={CARD}>
            <h2 className="font-medium">Minutes per day</h2>
            <DaysChart days={week.days}/>
          </section>
          <section className={CARD}>
            <h2 className="font-medium">Time by category</h2>
            <CategoryDonut categories={week.minutes}/>
          </section>
        </>
      )}
      {week.other.length > 0 && (
        <section className={CARD}>
          <h2 className="font-medium">Other totals</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {week.other.map(({category, value, unit}) => (
              <li key={`${category} ${unit}`}>
                <span className="text-neutral-400">{category}</span> <span className="font-medium">{value} {unit}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
