export type IssueType = "TASK" | "BUG" | "STORY";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type IssueStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type SprintStatus = "PLANNED" | "ACTIVE" | "COMPLETED";

export interface Project {
  id: string;
  key: string;
  name: string;
  description: string | null;
  createdAt: string;
  _count?: { issues: number; sprints: number };
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal: string | null;
  startDate: string | null;
  endDate: string | null;
  status: SprintStatus;
  _count?: { issues: number };
}

export interface Issue {
  id: string;
  projectId: string;
  sprintId: string | null;
  number: number;
  title: string;
  description: string | null;
  type: IssueType;
  priority: Priority;
  status: IssueStatus;
  assignee: string | null;
  storyPoints: number | null;
  order: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface ActiveSprintSummary {
  id: string;
  name: string;
  goal: string | null;
  startDate: string | null;
  endDate: string | null;
  daysRemaining: number | null;
  totalIssues: number;
  doneIssues: number;
  totalPoints: number;
  donePoints: number;
}

export interface Stats {
  totalIssues: number;
  byStatus: Partial<Record<IssueStatus, number>>;
  byPriority: Partial<Record<Priority, number>>;
  byType: Partial<Record<IssueType, number>>;
  totalPoints: number;
  completedPoints: number;
  byAssignee: Record<string, number>;
  completedPerDay: { date: string; count: number }[];
  activeSprint: ActiveSprintSummary | null;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let message = text;
    try {
      const body = JSON.parse(text);
      message = (Array.isArray(body.message) ? body.message.join(", ") : body.message) ?? body.error ?? text;
    } catch {
      // not JSON, keep raw text
    }
    throw new Error(message || `${method} ${path} failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  del: (path: string) => request<void>("DELETE", path),
};
