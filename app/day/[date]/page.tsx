import Link from "next/link";
import {Suspense} from "react";
import {ErrorMessage} from "@/components/ErrorMessage";
import {formatDay, isValidDay} from "@/utils/days";
import {DayEntries} from "./DayEntries";

const Day = ({date}: {date: string}) => {
  if (!isValidDay(date)) {
    return <ErrorMessage text="This date does not exist. Use the YYYY-MM-DD format, for example 2026-12-22"/>
  }
  return (
    <>
      <h1 className="text-2xl font-bold">{formatDay(date)}</h1>
      <DayEntries key={date} date={date}/>
    </>
  )
}

export default function DayPage({params}: PageProps<"/day/[date]">) {
  return (
    <main className="w-full max-w-2xl mx-auto p-6 space-y-6">
      <Link href="/" className="inline-block text-blue-500 hover:underline">← All entries</Link>
      <Suspense fallback={<p className="text-neutral-400">Loading...</p>}>
        {params.then(({date}) => <Day date={date}/>)}
      </Suspense>
    </main>
  )
}
