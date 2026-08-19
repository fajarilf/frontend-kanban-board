"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type Project } from "@/lib/api";
import { Modal } from "@/components/Modal";
import { useConfirm } from "@/components/ConfirmDialog";
import { PlusIcon } from "@/components/icons";

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path
        d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path
        d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="19" cy="12" r="1.75" />
    </svg>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const confirm = useConfirm();

  useEffect(() => {
    api.get<Project[]>("/projects").then(setProjects).catch((err) => setError(err.message));
  }, []);

  // Close the open card menu on outside click or Escape.
  useEffect(() => {
    if (!menuId) return;
    const close = () => setMenuId(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuId(null);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuId]);

  function openCreate() {
    setEditing(null);
    setName("");
    setKey("");
    setDescription("");
    setError(null);
    setModalOpen(true);
  }

  function openEdit(project: Project) {
    setEditing(project);
    setName(project.name);
    setKey(project.key);
    setDescription(project.description ?? "");
    setError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || (!editing && !key.trim())) return;
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        const updated = await api.patch<Project>(`/projects/${editing.id}`, {
          name: name.trim(),
          description: description.trim() || undefined,
        });
        setProjects((prev) => prev?.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)) ?? null);
      } else {
        const project = await api.post<Project>("/projects", {
          name: name.trim(),
          key: key.trim(),
          description: description.trim() || undefined,
        });
        setProjects((prev) => [...(prev ?? []), project]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed to save project");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project: Project) {
    const ok = await confirm({
      title: "Delete project",
      message: `Delete "${project.name}"? This also deletes its sprints and issues. This cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await api.del(`/projects/${project.id}`);
      setProjects((prev) => prev?.filter((p) => p.id !== project.id) ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed to delete project");
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-4xl">Projects</h1>
        <button
          onClick={openCreate}
          aria-label="New project"
          className="pill-button pill-button-primary flex items-center gap-1.5 py-2 px-4"
        >
          <PlusIcon />
          New project
        </button>
      </div>
      <p className="text-slate mb-8">Create and maintain your projects, sprints, and boards.</p>

      {error && !modalOpen && <p className="text-sm text-error mb-4">{error}</p>}

      {projects === null && <p className="text-slate">Loading…</p>}

      {projects && projects.length === 0 && (
        <p className="text-slate">No projects yet — create your first one above.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {projects?.map((project) => (
          <div key={project.id} className="card p-5 relative hover:border-ink-black transition-colors">
            <div className="absolute top-3 right-3">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuId(menuId === project.id ? null : project.id);
                }}
                aria-haspopup="menu"
                aria-expanded={menuId === project.id}
                aria-label={`Actions for ${project.name}`}
                className="p-1.5 rounded-xs text-muted hover:text-ink hover:bg-stone"
              >
                <DotsIcon />
              </button>

              {menuId === project.id && (
                <div role="menu" className="card absolute right-0 top-full mt-1 w-36 p-1 z-20">
                  <button
                    role="menuitem"
                    onClick={() => openEdit(project)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-xs text-sm text-ink hover:bg-stone"
                  >
                    <PencilIcon />
                    Edit
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => handleDelete(project)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-xs text-sm text-ink hover:bg-stone hover:text-error"
                  >
                    <TrashIcon />
                    Delete
                  </button>
                </div>
              )}
            </div>
            <Link href={`/projects/${project.id}`} className="block pr-8">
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
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit project" : "New project"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted">Name</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Marketing Site Revamp"
              className="border-b border-hairline pb-1 text-sm outline-none focus:border-focus"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted">Key</label>
            {editing ? (
              <span className="text-sm font-mono text-slate">{key} (not editable)</span>
            ) : (
              <input
                value={key}
                onChange={(e) => setKey(e.target.value.toUpperCase())}
                placeholder="MKT"
                maxLength={10}
                className="border-b border-hairline pb-1 text-sm outline-none focus:border-focus w-24 font-mono"
              />
            )}
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project for?"
              rows={3}
              className="border border-hairline rounded-xs px-2 py-1.5 text-sm outline-none focus:border-focus resize-none"
            />
          </div>

          {error && <p className="text-sm text-error">{error}</p>}

          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="pill-button pill-button-outline">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim() || (!editing && !key.trim())}
              className="pill-button pill-button-primary disabled:opacity-40"
            >
              {editing ? "Save changes" : "Create project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
