import { SprintsClient } from "@/components/SprintsClient";

export default async function SprintsPage({ params }: PageProps<"/projects/[id]/sprints">) {
  const { id } = await params;
  return <SprintsClient projectId={id} />;
}
