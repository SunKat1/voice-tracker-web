import type {Entry} from "@/utils/api";
import {formatTime} from "@/utils/formatTime";

export const EntryList = ({entries}: {entries: Entry[]}) => (
  <ul className="space-y-2">
    {entries.map(entry =>
      <li
        key={entry.id}
        className="rounded border border-neutral-800 bg-neutral-900 text-neutral-100 px-3 py-2 flex justify-between gap-4"
      >
        <span>
          <span className="font-medium">{entry.category}</span>: {entry.value} {entry.unit}
        </span>
        <span className="text-neutral-400 text-sm">{formatTime(entry.created_at)}</span>
      </li>
    )}
  </ul>
)
