"use client";

import { useEffect, useMemo, useState } from "react";
import { api, type Sprint, type Issue } from "@/lib/api";
import { SprintCard } from "./SprintCard";
import { useConfirm } from "./ConfirmDialog";
import { Modal } from "./Modal";
import { PlusIcon } from "./icons";

export function SprintsClient({ projectId }: { projectId: string }) {
  const [sprints, setSprints] = useState<Sprint[] | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const confirm = useConfirm();

  function refresh() {
    api.get<Sprint[]>(`/projects/${projectId}/sprints`).then(setSprints);
    api.get<Issue[]>(`/projects/${projectId}/issues`).then(setIssues);
  }

  useEffect(refresh, [projectId]);

  const counts = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const issue of issues) {
      if (!issue.sprintId) continue;
      const entry = map.get(issue.sprintId) ?? { total: 0, done: 0 };
      entry.total++;
      if (issue.status === "DONE") entry.done++;
      map.set(issue.sprintId, entry);
    }
    return map;
  }, [issues]);

  async function createSprint(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api.post<Sprint>(`/projects/${projectId}/sprints`, {
        name: name.trim(),
        goal: goal.trim() || undefined,
      });
      setName("");
      setGoal("");
      setModalOpen(false);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed to create sprint");
    }
  }

  async function setStatus(sprint: Sprint, status: Sprint["status"]) {
    try {
      await api.patch<Sprint>(`/sprints/${sprint.id}`, { status });
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed to update sprint");
    }
  }

  async function deleteSprint(sprint: Sprint) {
    const ok = await confirm({
      title: "Delete sprint",
      message: `Delete "${sprint.name}"? Its issues return to the backlog. This cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await api.del(`/sprints/${sprint.id}`);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed to delete sprint");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-display">Sprints</h2>
        <button
          onClick={() => setModalOpen(true)}
          className="pill-button pill-button-primary flex items-center gap-1.5 py-2 px-4"
        >
          <PlusIcon />
          New sprint
        </button>
      </div>

      {error && !modalOpen && <p className="text-sm text-error mb-4">{error}</p>}

      {sprints === null && <p className="text-slate">Loading…</p>}
      {sprints && sprints.length === 0 && <p className="text-slate">No sprints yet.</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sprints?.map((sprint) => {
          const c = counts.get(sprint.id) ?? { total: 0, done: 0 };
          return (
            <SprintCard
              key={sprint.id}
              sprint={sprint}
              totalIssues={c.total}
              doneIssues={c.done}
              onStart={() => setStatus(sprint, "ACTIVE")}
              onComplete={() => setStatus(sprint, "COMPLETED")}
              onDelete={() => deleteSprint(sprint)}
            />
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New sprint">
        <form onSubmit={createSprint} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted">Name</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sprint 2"
              className="border-b border-hairline pb-1 text-sm outline-none focus:border-focus"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted">Goal (optional)</label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Ship the reporting page"
              className="border-b border-hairline pb-1 text-sm outline-none focus:border-focus"
            />
          </div>

          {error && <p className="text-sm text-error">{error}</p>}

          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="pill-button pill-button-outline">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="pill-button pill-button-primary disabled:opacity-40"
            >
              Create sprint
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
