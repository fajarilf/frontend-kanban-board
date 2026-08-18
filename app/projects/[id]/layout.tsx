import Link from "next/link";
import { notFound } from "next/navigation";
import { api, type Project } from "@/lib/api";
import { ProjectTabs } from "@/components/ProjectTabs";

export default async function ProjectLayout({
  children,
  params,
}: LayoutProps<"/projects/[id]">) {
  const { id } = await params;

  let project: Project;
  try {
    project = await api.get<Project>(`/projects/${id}`);
  } catch {
    notFound();
  }

  return (
    <div>
      <div className="flex items-center justify-between px-6 py-5">
        <div>
          {/* <Link href="/" className="text-xs text-muted hover:text-ink">
            ← Projects
          </Link> */}
          <h1 className="text-2xl font-display mt-1">
            {project.name}
            <span className="text-muted font-mono text-base ml-8 py-1 px-2 border rounded-xs">{project.key}</span>
          </h1>
        </div>
      </div>
      <ProjectTabs projectId={id} />
      <div className="px-10 py-6">{children}</div>
    </div>
  );
}
