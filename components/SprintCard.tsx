"use client";

import type { Sprint } from "@/lib/api";
import { Meter } from "./Meter";

const STATUS_LABEL: Record<Sprint["status"], string> = {
  PLANNED: "Planned",
  ACTIVE: "Active",
  COMPLETED: "Completed",
};

export function SprintCard({
  sprint,
  doneIssues,
  totalIssues,
  onStart,
  onComplete,
  onDelete,
}: {
  sprint: Sprint;
  doneIssues: number;
  totalIssues: number;
  onStart: () => void;
  onComplete: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="card p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-display">{sprint.name}</h3>
          {sprint.goal && <p className="text-sm text-slate mt-0.5">{sprint.goal}</p>}
        </div>
        <span className="text-[10px] uppercase tracking-wide px-2 py-1 rounded-xs border border-hairline text-muted shrink-0">
          {STATUS_LABEL[sprint.status]}
        </span>
      </div>

      {(sprint.startDate || sprint.endDate) && (
        <p className="text-xs text-muted">
          {sprint.startDate && new Date(sprint.startDate).toLocaleDateString()}
          {sprint.startDate && sprint.endDate && " – "}
          {sprint.endDate && new Date(sprint.endDate).toLocaleDateString()}
        </p>
      )}

      {totalIssues > 0 && <Meter label="Issues done" done={doneIssues} total={totalIssues} />}

      <div className="flex gap-2 justify-end text-xs">
        {sprint.status === "PLANNED" && (
          <button onClick={onStart} className="pill-button pill-button-primary text-xs py-1 px-3">
            Start sprint
          </button>
        )}
        {sprint.status === "ACTIVE" && (
          <button onClick={onComplete} className="pill-button pill-button-primary text-xs py-1 px-3">
            Complete sprint
          </button>
        )}
        {sprint.status === "PLANNED" && (
          <button onClick={onDelete} className="pill-button pill-button-outline text-xs py-1 px-3">
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
