"use client";

import { useState } from "react";
import type { IssueType, Priority } from "@/lib/api";
import { TYPE_META, PRIORITY_META } from "./meta";

export interface NewIssueInput {
  title: string;
  type: IssueType;
  priority: Priority;
  assignee?: string;
  storyPoints?: number;
}

export function IssueForm({
  onSubmit,
  onCancel,
  bare = false,
}: {
  onSubmit: (input: NewIssueInput) => Promise<void>;
  onCancel: () => void;
  /** Drop the form's own card border/background — for when a parent (e.g. Modal) already provides one. */
  bare?: boolean;
}) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<IssueType>("TASK");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [assignee, setAssignee] = useState("");
  const [storyPoints, setStoryPoints] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        type,
        priority,
        assignee: assignee.trim() || undefined,
        storyPoints: storyPoints ? Number(storyPoints) : undefined,
      });
      setTitle("");
      setAssignee("");
      setStoryPoints("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed to create issue");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={bare ? "flex flex-col gap-2" : "card p-3 mb-2 flex flex-col gap-2"}>
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Issue title"
        className="border-b border-hairline pb-1 text-sm outline-none focus:border-focus"
      />
      <div className="flex flex-wrap gap-2 text-xs">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as IssueType)}
          className="border border-hairline rounded-xs px-1.5 py-1"
        >
          {Object.entries(TYPE_META).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          className="border border-hairline rounded-xs px-1.5 py-1"
        >
          {Object.entries(PRIORITY_META).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <input
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Assignee"
          className="border border-hairline rounded-xs px-1.5 py-1 w-24"
        />
        <input
          value={storyPoints}
          onChange={(e) => setStoryPoints(e.target.value.replace(/\D/g, ""))}
          placeholder="Pts"
          className="border border-hairline rounded-xs px-1.5 py-1 w-12"
        />
      </div>
      {error && <p className="text-xs text-error">{error}</p>}
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="text-xs text-muted hover:text-ink">
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="pill-button pill-button-primary text-xs py-1 px-3 disabled:opacity-40"
        >
          Add issue
        </button>
      </div>
    </form>
  );
}
