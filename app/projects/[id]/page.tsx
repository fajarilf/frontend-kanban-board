import { redirect } from "next/navigation";

export default async function ProjectRootPage({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  redirect(`/projects/${id}/board`);
}
