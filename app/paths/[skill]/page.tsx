import { notFound } from "next/navigation";
import { hasPath } from "@/lib/paths/catalog";
import { PathRoadmap } from "../path-overview";
export default async function PathPage({
  params,
}: {
  params: Promise<{ skill: string }>;
}) {
  const { skill } = await params;
  if (!hasPath(skill)) notFound();
  return <PathRoadmap skill={skill} />;
}

