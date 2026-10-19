import type { ProjectContent } from '@/lib/projects';
export type CareerProject = {
  submissionId: string; moduleId: string; title: string; skill: string;
  objective: string; competencies: string[]; reviewedAt: string;
  description: string; repository: string; tools: string[];
};
export type CareerData = {
  projects: CareerProject[]; hasMore: boolean;
  pathways: { skill: string; completed: number; total: number }[];
  credentials: never[];
};
export function acceptedEvidence(row: Record<string, unknown>): { content: ProjectContent; rubric: string[] } | null {
  try {
    const content = JSON.parse(String(row.content)), rubric = JSON.parse(String(row.rubric)), checks = JSON.parse(String(row.review_checks));
    if (row.status !== 'approved' || !row.reviewed_at || !Array.isArray(rubric) || !rubric.length || !rubric.every(r => typeof r === 'string') || !Array.isArray(checks) || checks.length !== rubric.length || !checks.every(c => c === true)) return null;
    if (!content || !['code','repository','readme','tests','reflection'].every(k => typeof content[k] === 'string')) return null;
    return { content, rubric };
  } catch { return null; }
}
export function safeWorkLink(value: string): string {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; } catch { return ''; }
}
export function careerDescription(project: CareerProject, platform: string, tools: string[]): string {
  // Private README excerpts, submission IDs and repository URLs are deliberately excluded.
  return [project.title, `Learning project in ${project.skill} on ${platform}.`, `Objective: ${project.objective}`, tools.length ? `Tools I used (self-declared): ${tools.join(', ')}` : '', `An owner review accepted this project on ${project.reviewedAt.slice(0,10)} against its project rubric. This review is not an accredited certification.`, `Rubric criteria met: ${project.competencies.join('; ')}`, 'Describe your contribution, tests, limitations and assistance before publishing.'].filter(Boolean).join('\n\n');
}

// Fixed SQL counterpart for aggregate counts. Guard JSON parsing for malformed historical rows.
export const acceptedReviewSQL=`CASE WHEN status='approved' AND reviewed_at IS NOT NULL AND reviewed_at!='' AND json_valid(content) AND json_valid(rubric) AND json_valid(review_checks) THEN
 json_type(rubric)='array' AND json_array_length(rubric)>0 AND json_type(review_checks)='array' AND json_array_length(review_checks)=json_array_length(rubric)
 AND NOT EXISTS(SELECT 1 FROM json_each(rubric) WHERE type!='text') AND NOT EXISTS(SELECT 1 FROM json_each(review_checks) WHERE type!='true')
 AND json_type(content,'$.code')='text' AND json_type(content,'$.repository')='text' AND json_type(content,'$.readme')='text' AND json_type(content,'$.tests')='text' AND json_type(content,'$.reflection')='text' ELSE 0 END`;
