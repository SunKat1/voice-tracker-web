'use client'
import {Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";
import type {WeekStats} from "@/utils/api";
import {formatDay, formatWeekday} from "@/utils/days";
import {formatMinutes} from "@/utils/formatMinutes";

const AXIS_TEXT = {fill: "#a3a3a3", fontSize: 12}

export const DaysChart = ({days}: {days: WeekStats["days"]}) => (
  <>
    <div aria-hidden>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={days} margin={{top: 8, right: 0, bottom: 0, left: 0}} accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke="#2e2e2e"/>
          <XAxis dataKey="date" tickFormatter={formatWeekday} tick={AXIS_TEXT} tickLine={false} axisLine={{stroke: "#404040"}}/>
          <YAxis width={40} tick={AXIS_TEXT} tickLine={false} axisLine={false} allowDecimals={false}/>
          <Tooltip
            cursor={{fill: "#262626"}}
            contentStyle={{background: "#0a0a0a", border: "1px solid #404040", borderRadius: 4}}
            labelStyle={{color: "#a3a3a3"}}
            itemStyle={{color: "#ededed"}}
            labelFormatter={day => formatDay(String(day))}
            formatter={value => [formatMinutes(Number(value)), "Total"]}
          />
          <Bar dataKey="minutes" fill="#338ced" maxBarSize={24} radius={[4, 4, 0, 0]}/>
        </BarChart>
      </ResponsiveContainer>
    </div>
    <table className="sr-only">
      <caption>Minutes per day</caption>
      <tbody>
        {days.map(({date, minutes}) => (
          <tr key={date}>
            <th scope="row">{formatDay(date)}</th>
            <td>{formatMinutes(minutes)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </>
)
