import { api, type Project } from "@/lib/api";
import { BoardClient } from "@/components/BoardClient";

export default async function BoardPage({ params }: PageProps<"/projects/[id]/board">) {
  const { id } = await params;
  const project = await api.get<Project>(`/projects/${id}`);
  return <BoardClient projectId={id} projectKey={project.key} />;
}
