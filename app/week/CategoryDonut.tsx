'use client'
import {easeCubicOut} from "d3-ease";
import {arc, pie} from "d3-shape";
import {useEffect, useState} from "react";
import type {CategoryTotal} from "@/utils/api";
import {formatMinutes} from "@/utils/formatMinutes";

const COLORS = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b"]
const OTHER_COLOR = "#737373"
const RADIUS = 100
const ANIMATION_MS = 900

type Slice = CategoryTotal & {color: string}

const toSlices = (categories: CategoryTotal[]): Slice[] => {
  const slices = categories.slice(0, COLORS.length).map((item, i) => ({...item, color: COLORS[i]}))
  const rest = categories.slice(COLORS.length)
  if (rest.length === 0) {
    return slices
  }
  const value = rest.reduce((sum, item) => sum + item.value, 0)
  return [...slices, {category: "остальное", value, color: OTHER_COLOR}]
}

// Идёт от 0 до 1, пока диаграмма раскрывается
const useProgress = () => {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ANIMATION_MS
    const startedAt = performance.now()
    let frame = requestAnimationFrame(function draw() {
      const elapsed = performance.now() - startedAt
      const share = elapsed >= duration ? 1 : elapsed / duration
      setProgress(easeCubicOut(share))
      if (share < 1) {
        frame = requestAnimationFrame(draw)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return progress
}

export const CategoryDonut = ({categories}: {categories: CategoryTotal[]}) => {
  const progress = useProgress()
  const [active, setActive] = useState<string | null>(null)

  const slices = toSlices(categories)
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  const center = slices.find(slice => slice.category === active)

  const angles = pie<Slice>().sort(null).value(slice => slice.value)(slices)
  const drawArc = arc()
    .cornerRadius(3)
    .padAngle(slices.length > 1 ? 0.025 : 0)

  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <svg viewBox="-104 -104 208 208" className="w-52 shrink-0" aria-hidden>
        {angles.map(({data, startAngle, endAngle}) => (
          <path
            key={data.category}
            d={drawArc({
              innerRadius: RADIUS * 0.64,
              outerRadius: RADIUS,
              startAngle: startAngle * progress,
              endAngle: endAngle * progress,
            }) ?? undefined}
            fill={data.color}
            opacity={active && active !== data.category ? 0.35 : 1}
            className="transition-opacity"
            onMouseEnter={() => setActive(data.category)}
            onMouseLeave={() => setActive(null)}
          />
        ))}
        <text textAnchor="middle" y={-4} fill="#ededed" fontSize={17} fontWeight={600}>
          {formatMinutes(center?.value ?? total)}
        </text>
        <text textAnchor="middle" y={16} fill="#a3a3a3" fontSize={11}>
          {center ? `${Math.round(center.value / total * 100)}%` : "всего"}
        </text>
      </svg>
      <ul className="flex-1 min-w-60 space-y-1">
        {slices.map(({category, value, color}) => (
          <li
            key={category}
            className={`flex items-center gap-3 rounded px-2 py-1 ${active === category ? "bg-neutral-800" : ""}`}
            onMouseEnter={() => setActive(category)}
            onMouseLeave={() => setActive(null)}
          >
            <span className="size-3 shrink-0 rounded-sm" style={{background: color}}/>
            <span className="flex-1 break-words min-w-0">{category}</span>
            <span className="text-neutral-400 text-sm whitespace-nowrap">
              {formatMinutes(value)} · {Math.round(value / total * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
