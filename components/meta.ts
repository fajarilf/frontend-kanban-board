import type { IssueStatus, IssueType, Priority } from "@/lib/api";

// Colors validated with the dataviz skill's palette validator (light surface #ffffff):
// TYPE_META is a 3-slot categorical set (blue/orange/aqua) — all-pairs CVD/contrast pass.
// PRIORITY_META reuses the fixed status palette (good/warning/serious/critical), which
// maps 1:1 onto Low/Medium/High/Urgent. STATUS_COLUMNS uses the ordinal blue ramp so the
// board reads as a light-to-dark progression toward completion.
export const STATUS_COLUMNS: { status: IssueStatus; label: string; color: string }[] = [
  { status: "TODO", label: "To Do", color: "#86b6ef" },
  { status: "IN_PROGRESS", label: "In Progress", color: "#5598e7" },
  { status: "IN_REVIEW", label: "In Review", color: "#2a78d6" },
  { status: "DONE", label: "Done", color: "#1c5cab" },
];

export const TYPE_META: Record<IssueType, { label: string; color: string }> = {
  TASK: { label: "Task", color: "#2a78d6" },
  BUG: { label: "Bug", color: "#eb6834" },
  STORY: { label: "Story", color: "#1baf7a" },
};

export const PRIORITY_META: Record<Priority, { label: string; color: string }> = {
  LOW: { label: "Low", color: "#0ca30c" },
  MEDIUM: { label: "Medium", color: "#fab219" },
  HIGH: { label: "High", color: "#ec835a" },
  URGENT: { label: "Urgent", color: "#d03b3b" },
};
