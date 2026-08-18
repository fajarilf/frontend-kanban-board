"use client";

import { useEffect, useMemo, useState } from "react";
import { api, type Issue, type Sprint, type IssueStatus } from "@/lib/api";
import { IssueCard } from "./IssueCard";
import { IssueForm, type NewIssueInput } from "./IssueForm";
import { STATUS_COLUMNS } from "./meta";

function insertOrder(siblings: Issue[], beforeIndex: number): number {
  const before = siblings[beforeIndex - 1]?.order;
  const at = siblings[beforeIndex]?.order;
  if (before == null && at == null) return Date.now();
  if (before == null) return at! - 1000;
  if (at == null) return before + 1000;
  return (before + at) / 2;
}

function appendOrder(siblings: Issue[]): number {
  return siblings.length ? siblings[siblings.length - 1].order + 1000 : Date.now();
}

export function BoardClient({ projectId, projectKey }: { projectId: string; projectKey: string }) {
  const [sprints, setSprints] = useState<Sprint[] | null>(null);
  const [sprintId, setSprintId] = useState<string | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [addingTo, setAddingTo] = useState<IssueStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<Sprint[]>(`/projects/${projectId}/sprints`).then((list) => {
      setSprints(list);
      const active = list.find((s) => s.status === "ACTIVE") ?? list[0] ?? null;
      setSprintId(active?.id ?? null);
    });
  }, [projectId]);

  useEffect(() => {
    if (!sprintId) return;
    api.get<Issue[]>(`/projects/${projectId}/issues?sprintId=${sprintId}`).then(setIssues);
  }, [projectId, sprintId]);

  const columns = useMemo(() => {
    const grouped: Record<IssueStatus, Issue[]> = {
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      DONE: [],
    };
    for (const issue of issues) grouped[issue.status].push(issue);
    for (const status of Object.keys(grouped) as IssueStatus[]) {
      grouped[status].sort((a, b) => a.order - b.order);
    }
    return grouped;
  }, [issues]);

  async function moveIssue(issueId: string, status: IssueStatus, order: number) {
    const previous = issues;
    setIssues((prev) => prev.map((i) => (i.id === issueId ? { ...i, status, order } : i)));
    try {
      await api.patch<Issue>(`/issues/${issueId}`, { status, order });
    } catch (err) {
      setIssues(previous);
      setError(err instanceof Error ? err.message : "failed to move issue");
    }
  }

  function handleDropOnColumn(status: IssueStatus) {
    if (!draggingId) return;
    const siblings = columns[status].filter((i) => i.id !== draggingId);
    moveIssue(draggingId, status, appendOrder(siblings));
    setDraggingId(null);
  }

  function handleDropOnCard(status: IssueStatus, targetId: string) {
    if (!draggingId || draggingId === targetId) return;
    const siblings = columns[status].filter((i) => i.id !== draggingId);
    const index = siblings.findIndex((i) => i.id === targetId);
    moveIssue(draggingId, status, insertOrder(siblings, index === -1 ? siblings.length : index));
    setDraggingId(null);
  }

  async function createIssue(status: IssueStatus, input: NewIssueInput) {
    const issue = await api.post<Issue>(`/projects/${projectId}/issues`, {
      ...input,
      sprintId,
    });
    if (status !== "TODO") {
      await api.patch<Issue>(`/issues/${issue.id}`, { status });
      issue.status = status;
    }
    setIssues((prev) => [...prev, issue]);
    setAddingTo(null);
  }

  if (sprints && sprints.length === 0) {
    return (
      <p className="text-slate">
        No sprints yet. Create one from the Sprints tab to start building a board.
      </p>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <label className="text-xs text-muted">Sprint</label>
        <select
          value={sprintId ?? ""}
          onChange={(e) => setSprintId(e.target.value || null)}
          className="border border-hairline rounded-xs px-2 py-1 text-sm"
        >
          {sprints?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} {s.status === "ACTIVE" ? "(active)" : ""}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-error mb-3">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {STATUS_COLUMNS.map((col) => (
          <div
            key={col.status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDropOnColumn(col.status)}
            className="bg-stone/40 rounded-md p-2 min-h-40"
          >
            <div className="flex items-center gap-2 px-1 mb-2">
              <span className="w-2 h-2 rounded-full" style={{ background: col.color }} />
              <h3 className="text-xs uppercase tracking-wide text-muted">{col.label}</h3>
              <span className="text-xs text-muted ml-auto">{columns[col.status].length}</span>
            </div>

            {columns[col.status].map((issue) => (
              <div
                key={issue.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.stopPropagation();
                  handleDropOnCard(col.status, issue.id);
                }}
              >
                <IssueCard
                  issue={issue}
                  issueKey={`${projectKey}-${issue.number}`}
                  draggable
                  onDragStart={() => setDraggingId(issue.id)}
                />
              </div>
            ))}

            {addingTo === col.status ? (
              <IssueForm
                onSubmit={(input) => createIssue(col.status, input)}
                onCancel={() => setAddingTo(null)}
              />
            ) : (
              <button
                onClick={() => setAddingTo(col.status)}
                className="text-xs text-muted hover:text-ink px-1 py-1"
              >
                + Add issue
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
