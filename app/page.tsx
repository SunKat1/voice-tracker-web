'use client'
import React, {useEffect, useState} from 'react'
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

  useEffect(() => {
    fetch("http://localhost:8000/entries")
        .then(response => response.json())
        .then(data => setEntries(data))
  }, []);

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
          throw Error(body.detail[0].msg)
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
      <>
        <h1>VOICE TRACKER</h1>
        {error && <div style={{color: "red"}}>{error}</div>}
        <form onSubmit={e => {
          e.preventDefault();
          onSubmit()
        }}>
          <input
              type="text"
              name="category"
              value={formFieldValues.category}
              onChange={e => setFormFieldValues({...formFieldValues, category: e.target.value})} />
          <select
              name="unit"
              value={formFieldValues.unit}
              onChange={e => setFormFieldValues({...formFieldValues, unit: e.target.value as Unit})}
          >
            {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
          </select>
          <input
              type="number"
              name="value"
              value={formFieldValues.value}
              onChange={e => setFormFieldValues({...formFieldValues, value: Number(e.target.value)})}
          />
          <button type="submit">Submit</button>
        </form>
        <ul>{entries.map
                  (entry =>
                      <li key={entry.id}>{entry.category}: {entry.value} {entry.unit} at {normalizeDate(entry.created_at)}</li>
                  )
        }</ul>
      </>
  );
}
