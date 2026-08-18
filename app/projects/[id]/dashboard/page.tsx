import { DashboardClient } from "@/components/DashboardClient";

export default async function DashboardPage({ params }: PageProps<"/projects/[id]/dashboard">) {
  const { id } = await params;
  return <DashboardClient projectId={id} />;
}
