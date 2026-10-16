import {projectGuides} from '../projects/guides';
import {supportFor} from '../paths/practical';
import { practiceHints } from '@/lib/learning/practice-guidance';
import { courseLessons, modules } from '@/lib/learning/curriculum';
import { workshopById } from '@/lib/paths/content';
import { arena } from '@/lib/learning/arena';
import { labById } from '@/lib/labs/catalog';
import { milestone7 } from '@/lib/learning/milestone-7';
export type VerifiedContext = {
    id: string;
    skill: string;
    title: string;
    stage: string;
    objectives: string[];
    concept: string;
    example: string;
    task: string;
    hints: string[];
    rubric: string[];
    restricted: boolean;
    source: 'verified_curriculum';
    commonErrors?: string[];
};
// Explicit projection: never serialize assessment banks, check answers or solutions.
export function curriculumContext(id: string, project = false): VerifiedContext | null {
    const lesson = courseLessons.find(l => l.id === id), courseModule = modules.find(m => m.id === (lesson?.moduleId ?? id));
    if (lesson)
        return { id, skill: 'python', title: lesson.lesson.title, stage: courseModule?.title ?? 'Python', objectives: lesson.lesson.objectives, concept: lesson.lesson.intro + '\n' + lesson.lesson.detail, example: lesson.lesson.code, task: lesson.drill.brief, hints: practiceHints(lesson.drill), rubric: lesson.content.rubric, restricted: false, source: 'verified_curriculum' };
    const w = workshopById(id);
    if (w) {
        const support = supportFor(id);
        return { id, skill: w.skillId, title: w.title, stage: w.stage, objectives: [w.outcome], concept: w.sections.slice(0, 2).map(s => s.text).join('\n'), example: w.demonstration, task: project ? w.project.brief : w.independent + (support ? '\nTransfer practice: ' + support.challenge : ''), hints: project && projectGuides[id] ? projectGuides[id].milestones.map(m=>m.hint) : w.hints, commonErrors: support ? [support.misconception + ' ' + support.correction] : [], rubric: w.project.rubric, restricted: project, source: 'verified_curriculum' };
    }
    const a = arena.find(a => a.id === id);
    if (a)
        return { id, skill: 'python', title: a.title, stage: 'Python Arena', objectives: a.concepts, concept: 'Independent programming practice. Local examples do not verify professional competence.', example: a.drill.starter, task: a.drill.brief, hints: a.drill.hints, rubric: ['Explain the reasoning and boundaries', 'Test normal and edge cases', 'Disclose assistance'], restricted: true, source: 'verified_curriculum' };
    const l = labById(id);
    if (l)
        return { id, skill: l.skill, title: l.title, stage: 'Practical lab', objectives: [l.objective], concept: l.scenario + '\n' + l.records.map(r => r.id + ': ' + r.text).join('\n'), example: 'Fictional/supplied evidence. No live model or real network is connected.', task: l.task, hints: l.hints, rubric: l.rubric, restricted: l.level === 'Independent' || project, source: 'verified_curriculum' };
    if (id === 'python-milestone-7')
        return { id, skill: 'python', title: milestone7.title, stage: 'Cumulative project', objectives: [], concept: milestone7.brief, example: '', task: milestone7.brief, hints: ['Break the brief into inputs, behavior and evidence', 'Keep an expected/actual test log'], rubric: milestone7.rubric, restricted: true, source: 'verified_curriculum' };
    if (courseModule) {
        const last = courseModule.lessons.find(l => l.id === courseModule.projectLessonId) ?? courseModule.lessons[courseModule.lessons.length - 1];
        return { id, skill: 'python', title: courseModule.title, stage: 'Python module project', objectives: last.lesson.objectives, concept: 'Approval requires owner review.', example: '', task: last.content.assignment, hints: projectGuides[id]?.milestones.map(m=>m.hint) ?? practiceHints(last.drill), rubric: last.content.rubric, restricted: true, source: 'verified_curriculum' };
    }
    return null;
}
