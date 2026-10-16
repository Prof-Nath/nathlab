import {pythonErrorGuidance} from '../learning/error-guidance';
import type { VerifiedContext } from './context';
import type { TutorAction } from './policy';
export function guidance(c: VerifiedContext, action: TutorAction, level: number, code: string, feedback: string) {
    const boundary = c.restricted ? 'Independent work: guidance is limited to concepts and next steps. No complete graded submission is provided.\n\n' : '';
    let text = '';
    switch (action) {
        case 'hint':
            text = ['Task: ' + c.task, 'Concept hint: ' + (c.hints[0] ?? c.objectives[0] ?? c.concept), 'Technique: ' + (c.hints[1] ?? 'Break the task into inputs, decisions and outputs.'), 'Small next step: ' + (c.hints[2] ?? 'Check one boundary and record what you expected.')][Math.min(3, level - 1)];
            break;
        case 'walkthrough':
            text = '1. Restate the goal: ' + c.task + '\n2. Identify the relevant concept: ' + (c.hints[0] ?? c.objectives[0] ?? c.concept) + '\n3. Try one small case, then a boundary case.\n4. Compare expected and observed behavior; record the difference.';
            break;
        case 'debug': {
            const clues: string[] = c.skill === 'python' ? pythonErrorGuidance(feedback) : [];
            if (c.commonErrors?.length) clues.push('Module-specific pitfall to check (not a diagnosis of your work): ' + c.commonErrors[0]);
            if (!code)
                clues.push('Share the exact attempt if you want static checks.');
            if (/\bprint\s*\(/.test(code) && /\breturn\b/i.test(c.task) && !/\breturn\b/.test(code))
                clues.push('The brief asks for a return value. Printing displays a value but does not return it to the caller.');
            if (/\bpass\b/.test(code))
                clues.push('The attempt contains pass. Check whether the required behavior has been implemented.');
            if (/\b(?:eval|exec)\s*\(/.test(code))
                clues.push('Avoid evaluating untrusted text as code. Parse or validate the supplied data instead.');
            if (c.skill === 'web' && /<input\b/.test(code) && !/(?:<label|aria-label)/.test(code))
                clues.push('Check that inputs have associated accessible labels.');
            text = 'Static checklist, not code execution.\n' + clues.join('\n') + '\n' + (c.hints[0] ?? 'Check inputs, expected behavior and one minimal example.') + (feedback ? '\nLearner-shared feedback (not independently verified):\n' + feedback : '') + '\nRun your existing playground to obtain actual execution results.';
            break;
        }
        case 'quiz':
            text = 'Practice reflection, not a graded checkpoint:\nDescribe a concrete example for this goal: ' + (c.objectives[0] ?? c.task) + '\nPredict one failure or boundary case and explain why.\nSelf-check: connect your reasoning to ' + (c.hints[0] ?? c.concept) + '.';
            break;
        case 'example':
            text = c.restricted ? 'Use a smaller practice problem to rehearse the concept: ' + (c.hints[0] ?? c.objectives[0]) + '. Change the inputs, predict the behavior and test it before returning to the independent task.' : c.example || 'Use the provided scenario: ' + c.concept;
            break;
        case 'review':
            text = 'Self-review checklist (not human approval):\n' + c.rubric.map((r, i) => (i + 1) + '. ' + r).join('\n') + '\nExplain one limitation and one improvement. Your project status is unchanged.';
            break;
        case 'different':
            text = 'Try a different route through the lesson:\nGoal: ' + c.objectives.join('; ') + '\nRead the example first, predict what happens, then use the explanation to check your prediction.\n' + c.concept;
            break;
        default: text = c.concept + '\n\nGoal: ' + c.objectives.join('; ');
    }
    return boundary + text;
}
