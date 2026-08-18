import { api, type Project } from "@/lib/api";
import { BacklogClient } from "@/components/BacklogClient";

export default async function BacklogPage({ params }: PageProps<"/projects/[id]/backlog">) {
  const { id } = await params;
  const project = await api.get<Project>(`/projects/${id}`);
  return <BacklogClient projectId={id} projectKey={project.key} />;
}
