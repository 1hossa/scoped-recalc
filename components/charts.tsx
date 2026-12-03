"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { RegionScore, StatusCount } from "@/lib/aggregate";

export function Charts({
  byStatus,
  byRegion,
}: {
  byStatus: StatusCount[];
  byRegion: RegionScore[];
}) {
  return (
    <div className="charts">
      <section>
        <h2>Records by status</h2>
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#16375c" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section>
        <h2>Average score by region</h2>
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byRegion}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="region" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="score" fill="#2f6f4e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
