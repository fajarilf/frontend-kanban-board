"use client";

import { useEffect, useState } from "react";
import { api, type Issue, type Sprint } from "@/lib/api";
import { IssueForm, type NewIssueInput } from "./IssueForm";
import { TYPE_META, PRIORITY_META } from "./meta";
import { Modal } from "./Modal";
import { PlusIcon } from "./icons";

export function BacklogClient({ projectId, projectKey }: { projectId: string; projectKey: string }) {
  const [issues, setIssues] = useState<Issue[] | null>(null);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<Issue[]>(`/projects/${projectId}/issues?backlog=true`).then(setIssues);
    api
      .get<Sprint[]>(`/projects/${projectId}/sprints`)
      .then((list) => setSprints(list.filter((s) => s.status !== "COMPLETED")));
  }, [projectId]);

  async function createIssue(input: NewIssueInput) {
    const issue = await api.post<Issue>(`/projects/${projectId}/issues`, input);
    setIssues((prev) => [...(prev ?? []), issue]);
    setModalOpen(false);
  }

  async function assignToSprint(issue: Issue, sprintId: string) {
    try {
      await api.patch<Issue>(`/issues/${issue.id}`, { sprintId });
      setIssues((prev) => (prev ?? []).filter((i) => i.id !== issue.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed to assign issue");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-display">Backlog</h2>
        <button
          onClick={() => setModalOpen(true)}
          className="pill-button pill-button-primary flex items-center gap-1.5 py-2 px-4"
        >
          <PlusIcon />
          New issue
        </button>
      </div>

      {error && <p className="text-sm text-error mb-3">{error}</p>}

      {issues === null && <p className="text-slate">Loading…</p>}
      {issues && issues.length === 0 && (
        <p className="text-slate">Backlog is empty — every issue is in a sprint.</p>
      )}

      <div className="border-t border-hairline">
        {issues?.map((issue) => (
          <div
            key={issue.id}
            className="flex items-center gap-4 py-3 border-b border-hairline text-sm"
          >
            <span className="text-xs font-mono text-muted w-16 shrink-0">
              {projectKey}-{issue.number}
            </span>
            <span
              className="text-xs w-14 shrink-0"
              style={{ color: TYPE_META[issue.type].color }}
            >
              {TYPE_META[issue.type].label}
            </span>
            <span className="flex-1 truncate">{issue.title}</span>
            <span
              className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded-xs shrink-0"
              style={{
                color: PRIORITY_META[issue.priority].color,
                border: `1px solid ${PRIORITY_META[issue.priority].color}`,
              }}
            >
              {PRIORITY_META[issue.priority].label}
            </span>
            <span className="text-xs text-slate w-20 shrink-0 truncate">
              {issue.assignee ?? "—"}
            </span>
            <select
              defaultValue=""
              onChange={(e) => e.target.value && assignToSprint(issue, e.target.value)}
              className="text-xs border border-hairline rounded-xs px-1.5 py-1 shrink-0"
            >
              <option value="" disabled>
                Move to sprint…
              </option>
              {sprints.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New issue">
        <IssueForm onSubmit={createIssue} onCancel={() => setModalOpen(false)} bare />
      </Modal>
    </div>
  );
}
