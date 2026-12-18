'use client'
import React, {useEffect, useState} from 'react'
import {readServerError} from "@/utils/readServerError";
import {normalizeDate} from "@/utils/normalizeDate";
// import Image from "next/image";

const UNITS = ["hours", "minutes", "reps"] as const

type Unit = typeof UNITS[number]

const EMPTY_FORM: FormFieldValues = {
  category: "",
  value: 0,
  unit: "hours",
}

type Entry = {
  id: number,
  category: string,
  value: number,
  unit: Unit,
  created_at: string,
}

type FormFieldValues = Omit<Entry, "id" | "created_at">

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [error, setError] = useState<string | null>(null)
  const [formFieldValues, setFormFieldValues] = useState<FormFieldValues>(EMPTY_FORM)
  const [userVoiceInput, setUserVoiceInput] = useState<string>("")

  useEffect(() => {
    fetch("http://localhost:8000/entries")
        .then(response => response.json())
        .then(data => setEntries(data))
  }, []);

  const onVoiceSubmit = () => {
      setError(null)
      fetch("http://localhost:8000/ai_entries", {
          method: "POST",
          headers: {
              "Content-Type": "application/json",
          },
          body: JSON.stringify({text: userVoiceInput}),
      })
          .then(async (res) => {
              if(res.ok) {
                  return res.json()
              }
              const body = await res.json()
              throw Error(readServerError(body.detail))
          })
          .then((data: Entry[]) => {
              setEntries(prev => [...data, ...prev])
              setUserVoiceInput("")
          })
          .catch((err: Error) => {
              setError(err.message)
              console.error(err)
          })
  }

  const onSubmit = () => {
    setError(null)
    fetch("http://localhost:8000/entries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formFieldValues),
    })
        .then(async (res) => {
          if(res.ok) {
            return res.json()
          }
          const body = await res.json()
          throw Error(readServerError(body.detail))
        })
        .then((data: Entry) => {
          setEntries(prev => [data, ...prev])
          setFormFieldValues(EMPTY_FORM)
        })
        .catch((err: Error) => {
          setError(err.message)
          console.error(err)
        })
  }

    return (
        <main className="max-w-2xl mx-auto p-6 space-y-6">
            <h1 className="text-2xl font-bold">VOICE TRACKER</h1>

            {error && (
                <div className="rounded border border-red-500 bg-red-950 text-red-300 px-3 py-2">
                    {error}
                </div>
            )}

            <section className="space-y-2">
                <h2 className="text-sm uppercase tracking-wide text-neutral-400">Фраза</h2>
                <form
                    className="flex gap-2"
                    onSubmit={e => {
                        e.preventDefault()
                        onVoiceSubmit()
                    }}
                >
                    <input
                        className="flex-1 rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
                        type="text"
                        name="voiceInput"
                        placeholder="Например: 20 отжиманий и 3 часа Python"
                        value={userVoiceInput}
                        onChange={e => setUserVoiceInput(e.target.value)}
                    />
                    <button
                        className="rounded bg-blue-600 px-4 py-2 hover:bg-blue-500"
                        type="submit"
                    >
                        Submit
                    </button>
                </form>
            </section>

            <section className="space-y-2">
                <h2 className="text-sm uppercase tracking-wide text-neutral-400">Ручная запись</h2>
                <form
                    className="flex flex-wrap gap-2"
                    onSubmit={e => {
                        e.preventDefault();
                        onSubmit()
                    }}
                >
                    <input
                        className="flex-1 min-w-40 rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
                        type="text"
                        name="category"
                        placeholder="Категория"
                        value={formFieldValues.category}
                        onChange={e => setFormFieldValues({...formFieldValues, category: e.target.value})}
                    />
                    <input
                        className="w-24 rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
                        type="number"
                        name="value"
                        value={formFieldValues.value}
                        onChange={e => setFormFieldValues({...formFieldValues, value: Number(e.target.value)})}
                    />
                    <select
                        className="rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
                        name="unit"
                        value={formFieldValues.unit}
                        onChange={e => setFormFieldValues({...formFieldValues, unit: e.target.value as Unit})}
                    >
                        {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                    </select>
                    <button
                        className="rounded bg-blue-600 px-4 py-2 hover:bg-blue-500"
                        type="submit"
                    >
                        Submit
                    </button>
                </form>
            </section>

            <section className="space-y-2">
                <h2 className="text-sm uppercase tracking-wide text-neutral-400">Записи</h2>
                <ul className="space-y-2">
                    {entries.map(entry =>
                            <li
                                key={entry.id}
                                className="rounded border border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between gap-4"
                            >
                  <span>
                    <span className="font-medium">{entry.category}</span>: {entry.value} {entry.unit}
                  </span>
                                <span className="text-neutral-400 text-sm">{normalizeDate(entry.created_at)}</span>
                            </li>
                    )}
                </ul>
            </section>
        </main>
    );
}
