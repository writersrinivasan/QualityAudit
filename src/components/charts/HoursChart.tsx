"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Row = { day: string; "10-hour programme": number; "6-hour programme": number };

export function HoursChart({ data }: { data: Row[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="#efedf5" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#5b5675", fontSize: 12 }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#5b5675", fontSize: 12 }} unit="h" />
          <Tooltip
            cursor={{ fill: "rgb(124 58 237 / 0.06)" }}
            contentStyle={{ borderRadius: 12, border: "1px solid #e9e5f5", fontSize: 13 }}
            formatter={(v) => [`${v} h`]}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#1b1530" }} />
          <Bar dataKey="10-hour programme" stackId="h" fill="#257de0" stroke="#fff" strokeWidth={2} />
          <Bar dataKey="6-hour programme" stackId="h" fill="#f47230" stroke="#fff" strokeWidth={2} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
