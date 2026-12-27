import Link from "next/link";
import {WeekRecap} from "./WeekRecap";

export default function WeekPage() {
  return (
    <main className="w-full max-w-2xl mx-auto p-6 space-y-6">
      <Link href="/" className="inline-block text-blue-500 hover:underline">← All entries</Link>
      <h1 className="text-2xl font-bold">Last 7 days</h1>
      <WeekRecap/>
    </main>
  )
}
