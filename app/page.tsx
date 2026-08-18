"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type Project } from "@/lib/api";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api.get<Project[]>("/projects").then(setProjects).catch((err) => setError(err.message));
  }, []);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !key.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const project = await api.post<Project>("/projects", { name: name.trim(), key: key.trim() });
      setProjects((prev) => [...(prev ?? []), project]);
      setName("");
      setKey("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed to create project");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-4xl mb-2">Projects</h1>
      <p className="text-slate mb-8">Create and maintain your projects, sprints, and boards.</p>

      <form onSubmit={createProject} className="card p-4 mb-8 flex flex-wrap gap-3 items-end">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Marketing Site Revamp"
            className="border-b hairline pb-1 text-sm outline-none focus:border-focus w-56"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted">Key</label>
          <input
            value={key}
            onChange={(e) => setKey(e.target.value.toUpperCase())}
            placeholder="MKT"
            maxLength={10}
            className="border-b hairline pb-1 text-sm outline-none focus:border-focus w-24 font-mono"
          />
        </div>
        <button
          type="submit"
          disabled={creating || !name.trim() || !key.trim()}
          className="pill-button pill-button-primary disabled:opacity-40 ml-auto"
        >
          Create project
        </button>
      </form>

      {error && <p className="text-sm text-error mb-4">{error}</p>}

      {projects === null && <p className="text-slate">Loading…</p>}

      {projects && projects.length === 0 && (
        <p className="text-slate">No projects yet — create your first one above.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {projects?.map((project) => (
          <Link
            key={project.id}
            href={`/projects/${project.id}`}
            className="card p-5 block hover:border-ink-black transition-colors"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-mono text-muted">{project.key}</span>
              <span className="text-xs text-slate">
                {project._count?.issues ?? 0} issues · {project._count?.sprints ?? 0} sprints
              </span>
            </div>
            <h2 className="text-xl font-display">{project.name}</h2>
            {project.description && (
              <p className="text-sm text-slate mt-1 line-clamp-2">{project.description}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
