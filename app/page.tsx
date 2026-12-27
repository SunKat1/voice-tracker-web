'use client'
import Link from "next/link";
import {useEffect, useState} from 'react'
import {EntryList} from "@/components/EntryList";
import {ErrorMessage} from "@/components/ErrorMessage";
import {MicButton, MicHint} from "@/components/MicButton";
import {createEntry, getEntries, parsePhrase, UNITS, type Entry, type NewEntry, type Unit} from "@/utils/api";
import {formatDay, groupByDay} from "@/utils/days";

const EMPTY_FORM: NewEntry = {
  category: "",
  value: 0,
  unit: "hours",
}

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [error, setError] = useState<string | null>(null)
  const [formFieldValues, setFormFieldValues] = useState<NewEntry>(EMPTY_FORM)
  const [userVoiceInput, setUserVoiceInput] = useState<string>("")
  const [isListening, setIsListening] = useState(false)
  const [isParsing, setIsParsing] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getEntries(controller.signal)
        .then(setEntries)
        .catch((err: Error) => {
          if (!controller.signal.aborted) {
            setError(err.message)
          }
        })
    return () => controller.abort()
  }, []);

  const onVoiceSubmit = () => {
    setError(null)
    setIsParsing(true)
    parsePhrase(userVoiceInput)
        .then(data => {
          if (data.length === 0) {
            setError("No activities with a number and a known unit found. Try something like: read for 20 minutes or ran 5 km")
            return
          }
          setEntries(prev => [...data, ...prev])
          setUserVoiceInput("")
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setIsParsing(false))
  }

  const onSubmit = () => {
    setError(null)
    createEntry(formFieldValues)
        .then(data => {
          setEntries(prev => [data, ...prev])
          setFormFieldValues(EMPTY_FORM)
        })
        .catch((err: Error) => setError(err.message))
  }

    return (
        <main className="w-full max-w-2xl mx-auto p-6 space-y-6">
            <div className="flex items-baseline justify-between gap-4">
                <h1 className="text-2xl font-bold">VOICE TRACKER</h1>
                <Link href="/week" className="text-blue-500 hover:underline">Weekly recap →</Link>
            </div>

            {error && <ErrorMessage text={error}/>}

            <section className="space-y-2">
                <h2 className="text-sm uppercase tracking-wide text-neutral-400">Phrase</h2>
                <form
                    className="flex flex-wrap gap-2"
                    onSubmit={e => {
                        e.preventDefault()
                        onVoiceSubmit()
                    }}
                >
                    <input
                        className="flex-1 min-w-60 rounded border border-neutral-700 bg-neutral-900 px-3 py-2"
                        type="text"
                        name="voiceInput"
                        maxLength={300}
                        placeholder="For example: 20 pushups and 3 hours of Python"
                        value={userVoiceInput}
                        readOnly={isListening || isParsing}
                        onChange={e => setUserVoiceInput(e.target.value)}
                    />
                    <MicButton
                        text={userVoiceInput}
                        isListening={isListening}
                        disabled={isParsing}
                        onText={setUserVoiceInput}
                        onError={setError}
                        onListeningChange={setIsListening}
                    />
                    <button
                        className="rounded bg-blue-600 px-4 py-2 hover:bg-blue-500 disabled:opacity-50"
                        type="submit"
                        disabled={isListening || isParsing || !userVoiceInput.trim()}
                    >
                        {isParsing ? "Parsing..." : "Submit"}
                    </button>
                </form>
                <MicHint/>
            </section>

            <section className="space-y-2">
                <h2 className="text-sm uppercase tracking-wide text-neutral-400">Manual entry</h2>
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
                        placeholder="Category"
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
                <h2 className="text-sm uppercase tracking-wide text-neutral-400">Entries</h2>
                {groupByDay(entries).map(([day, dayEntries]) => (
                    <div key={day} className="space-y-2 pt-2">
                        <h3>
                            <Link href={`/day/${day}`} className="font-medium text-blue-500 hover:underline">
                                {formatDay(day)}
                            </Link>
                        </h3>
                        <EntryList entries={dayEntries}/>
                    </div>
                ))}
            </section>
        </main>
    );
}
