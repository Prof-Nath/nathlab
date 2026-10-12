import { database, identity, json, unavailable } from '@/lib/server';
import { modules } from '@/lib/learning/curriculum';
import { milestone7 } from '@/lib/learning/milestone-7';
import { arena } from '@/lib/learning/arena';
import { pathFor, pathSkills } from '@/lib/paths/catalog';
import { workshopById } from '@/lib/paths/content';
import { labs } from '@/lib/labs/catalog';
import { acceptedEvidence, safeWorkLink, type CareerData, type CareerProject } from '@/lib/portfolio/career';
export const dynamic = 'force-dynamic';
function describe(id: string) {
  if (id === milestone7.id) return { title: milestone7.title, skill: 'python', objective: milestone7.brief };
  const challenge = arena.find(a => a.id === id); if (challenge) return { title: challenge.title, skill: 'python', objective: challenge.drill.brief };
  const lab = labs.find(l => l.id === id); if (lab) return { title: lab.title, skill: lab.skill, objective: lab.objective };
  const workshop = workshopById(id); if (workshop) return { title: workshop.project.title, skill: workshop.skillId, objective: workshop.project.brief };
  const courseModule = modules.find(m => m.id === id); if (courseModule) return { title: courseModule.projectTitle, skill: 'python', objective: courseModule.lessons.find(l => l.id === courseModule.projectLessonId)?.content?.assignment || courseModule.title };
  return null;
}
export async function GET() {
  try {
    const user = await identity(); if (!user) return json({ error: 'Sign in to prepare your private career evidence.' }, 401);
    const db = database();
    const [rows, progress] = await Promise.all([
      db.prepare(`SELECT s.id,s.module_id,s.content,s.rubric,s.review_checks,s.status,s.reviewed_at FROM project_submissions s WHERE s.user_id=? AND s.status='approved' AND s.id=(SELECT id FROM project_submissions WHERE user_id=? AND module_id=s.module_id AND status='approved' ORDER BY reviewed_at DESC,id DESC LIMIT 1) ORDER BY s.reviewed_at DESC,s.id LIMIT 51`).bind(user.userId,user.userId).all(),
      db.prepare('SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed_at IS NOT NULL').bind(user.userId).all(),
    ]);
    const projects: CareerProject[] = [];
    for (const row of rows.results.slice(0,50)) {
      const evidence = acceptedEvidence(row), descriptor = describe(String(row.module_id));
      if (!evidence || !descriptor) continue;
      projects.push({ submissionId: String(row.id), moduleId: String(row.module_id), ...descriptor, competencies: evidence.rubric, reviewedAt: String(row.reviewed_at), description: evidence.content.readme.slice(0,1600), repository: safeWorkLink(evidence.content.repository), tools: [] });
    }
    const completed = new Set(progress.results.map(r => String(r.lesson_id)));
    const pathways = ['python',...pathSkills].map(skill => { const ids = skill === 'python' ? modules.flatMap(m => m.lessons.map(l => l.id)) : pathFor(skill).map(m => m.id); return { skill, total: ids.length, completed: ids.filter(id => completed.has(id)).length }; });
    const data: CareerData = { projects, pathways, credentials: [], hasMore: rows.results.length > 50 };
    return json(data);
  } catch (error) { return unavailable(error); }
}
