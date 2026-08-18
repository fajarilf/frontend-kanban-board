"use client";

import type { Issue } from "@/lib/api";
import { TYPE_META, PRIORITY_META } from "./meta";

export function IssueCard({
  issue,
  issueKey,
  draggable = false,
  onClick,
  onDragStart,
}: {
  issue: Issue;
  issueKey: string;
  draggable?: boolean;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
}) {
  const type = TYPE_META[issue.type];
  const priority = PRIORITY_META[issue.priority];

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
      className="card p-3 mb-2 cursor-pointer hover:border-ink-black"
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-muted font-mono">{issueKey}</span>
        <span
          className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded-xs"
          style={{ color: priority.color, border: `1px solid ${priority.color}` }}
        >
          {priority.label}
        </span>
      </div>
      <p className="text-sm leading-snug mb-2">{issue.title}</p>
      <div className="flex items-center justify-between text-xs text-slate">
        <span style={{ color: type.color }}>{type.label}</span>
        <span className="flex items-center gap-2">
          {issue.storyPoints != null && (
            <span className="rounded-full border border-hairline w-5 h-5 flex items-center justify-center">
              {issue.storyPoints}
            </span>
          )}
          {issue.assignee && <span className="truncate max-w-20">{issue.assignee}</span>}
        </span>
      </div>
    </div>
  );
}
