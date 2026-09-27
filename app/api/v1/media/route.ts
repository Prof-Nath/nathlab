import { publishedVideos } from "@/lib/learning/media";
import { json } from "@/lib/server";
// A shared, versioned catalog for web and future app clients. Draft briefs stay out.
export async function GET() {
  return json({ videos: publishedVideos() });
}
