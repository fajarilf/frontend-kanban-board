"use client";

import { useEffect, useState } from "react";
import { api, type Stats } from "@/lib/api";
import { StatCard } from "./StatCard";
import { BarChart } from "./BarChart";
import { TrendBars } from "./TrendBars";
import { Meter } from "./Meter";
import { STATUS_COLUMNS, TYPE_META, PRIORITY_META } from "./meta";

export function DashboardClient({ projectId }: { projectId: string }) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get<Stats>(`/projects/${projectId}/stats`).then(setStats);
  }, [projectId]);

  if (!stats) return <p className="text-slate">Loading…</p>;

  const inProgress = stats.byStatus.IN_PROGRESS ?? 0;
  const done = stats.byStatus.DONE ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total issues" value={stats.totalIssues} />
        <StatCard label="In progress" value={inProgress} />
        <StatCard label="Done" value={done} />
        <StatCard
          label="Points completed"
          value={stats.completedPoints}
          sub={`of ${stats.totalPoints} total`}
        />
      </div>

      {stats.activeSprint && (
        <div className="card p-4">
          <div className="flex items-baseline justify-between mb-3">
            <p className="text-xs uppercase tracking-wide text-muted">
              Active sprint — {stats.activeSprint.name}
            </p>
            {stats.activeSprint.daysRemaining != null && (
              <span className="text-xs text-slate">
                {stats.activeSprint.daysRemaining} day
                {stats.activeSprint.daysRemaining === 1 ? "" : "s"} remaining
              </span>
            )}
          </div>
          <Meter
            label="Issues"
            done={stats.activeSprint.doneIssues}
            total={stats.activeSprint.totalIssues}
          />
          {stats.activeSprint.totalPoints > 0 && (
            <div className="mt-3">
              <Meter
                label="Points"
                done={stats.activeSprint.donePoints}
                total={stats.activeSprint.totalPoints}
              />
            </div>
          )}
        </div>
      )}

      <TrendBars data={stats.completedPerDay} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <BarChart
          title="By status"
          data={STATUS_COLUMNS.map((c) => ({
            label: c.label,
            value: stats.byStatus[c.status] ?? 0,
            color: c.color,
          }))}
        />
        <BarChart
          title="By priority"
          data={(Object.keys(PRIORITY_META) as (keyof typeof PRIORITY_META)[]).map((key) => ({
            label: PRIORITY_META[key].label,
            value: stats.byPriority[key] ?? 0,
            color: PRIORITY_META[key].color,
          }))}
        />
        <BarChart
          title="By type"
          data={(Object.keys(TYPE_META) as (keyof typeof TYPE_META)[]).map((key) => ({
            label: TYPE_META[key].label,
            value: stats.byType[key] ?? 0,
            color: TYPE_META[key].color,
          }))}
        />
      </div>

      <BarChart
        title="Open issues by assignee"
        data={Object.entries(stats.byAssignee).map(([label, value]) => ({
          label,
          value,
          color: "#2a78d6",
        }))}
      />
    </div>
  );
}
