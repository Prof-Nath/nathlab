import { notFound } from "next/navigation";
import { publicModule, workshopById } from "@/lib/paths/content";
import { Workshop } from "../../workshop";
export default async function WorkshopPage({
  params,
}: {
  params: Promise<{ skill: string; module: string }>;
}) {
  const { skill, module } = await params,
    selected = workshopById(module);
  if (!selected || selected.skillId !== skill) notFound();
  return <Workshop key={selected.id} module={publicModule(selected)} />;
}
