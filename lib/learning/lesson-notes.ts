import type { ConceptDiagramKind } from './concept-diagrams';
import { focusedLessonNotes } from './focused-lesson-notes';
import type { InstructionalVisualKind } from '@/components/instructional-visual';

// Reviewed teaching additions. Original lesson IDs, tasks and grading rules stay intact.
export type TeachingNote = { title:string; concepts:string[]; example:string; practice:string; conclusion:string; visual?:InstructionalVisualKind; diagram?:ConceptDiagramKind; code?:{language:'python'|'html'|'text';source:string;output:string}; trace?:{headers:string[];rows:string[][]}; matrix?:{tp:number;fp:number;fn:number;tn:number} };
export const lessonNotes:Record<string,TeachingNote> = {
  ...focusedLessonNotes,
  'python-start-hello': {
    title: 'From writing a line to checking a result',
    visual: 'python-execution',
    concepts: ['The editor contains your instructions; output contains the result of running them.', 'Quotation marks delimit text in code. They are not printed unless you include them as part of that text.'],
    example: 'print("I am learning") displays I am learning. Change the words and run again; the old output cannot update itself.',
    practice: 'First experiment with a greeting you choose. For the checked task, follow its exact stated message. A successful run and a passed task check answer different questions.',
    conclusion: 'You can now change one instruction and predict its output. Next, practise reading an error as a clue about what needs fixing.',
  },
  'cybersecurity-workshop-1': {
    title: 'Separate a weakness from an incident',
    visual: 'cyber-risk',
    concepts: ['An asset is something worth protecting. A weakness makes an unwanted event possible.', 'Risk reasoning combines potential impact and likelihood; it does not prove an event occurred.'],
    example: 'A fictional grade sheet has public edit permission. You have evidence of a permission weakness. You do not yet have evidence that somebody changed a grade.',
    practice: 'For each register entry, write the observed fact, possible impact, proposed control and a safe validation step. State uncertainty explicitly. Use only the fictional packet.',
    conclusion: 'A defensible risk register explains both the decision and what evidence is missing. Your next topic connects these decisions to the systems carrying the data.',
  },
  'ai-workshop-5': {
    title: 'Read the counts before trusting the percentage',
    visual: 'ai-evaluation',
    concepts: ['Precision asks: of the positive predictions, how many were correct?', 'Recall asks: of the actual positives, how many were found?', 'Accuracy includes true negatives and may conceal missed rare events.'],
    example: 'Additional synthetic example: 2 true positives, 1 false positive, 1 false negative and 6 true negatives. Precision = 2 / 3; recall = 2 / 3; accuracy = 8 / 10. These metrics answer different questions.',
    practice: 'Use the actual lab rows for your activity. Write the counts first, then the fraction and interpretation. Decide which error is more costly before choosing a threshold. A zero denominator means the metric is undefined, not automatically perfect.',
    conclusion: 'A strong evaluation reports the error types and tradeoff. A high score alone cannot justify a high-stakes decision.',
    matrix: { tp: 2, fp: 1, fn: 1, tn: 6 },
  },
  'web-workshop-1': {
    title: 'Test the structure you cannot see',
    visual: 'web-request',
    concepts: ['HTML communicates meaning as well as appearance.', 'A link navigates; a button performs an action. A styled paragraph is still a paragraph.'],
    example: 'For the fictional event page, use one main heading for the event and section headings for the build plan and equipment. Put each equipment item in its own list item.',
    practice: 'Read the heading outline without CSS, follow the booking link with a keyboard and inspect the main landmark. Record an expected result and actual result. Looking right in preview is only one check.',
    conclusion: 'Your first page should have a readable structure before decoration. Carry that structure into CSS rather than replacing semantics with styling.',
  },
  'design-workshop-1': {
    title: 'Turn a design opinion into a testable question',
    visual: 'design-evidence',
    concepts: ['A task statement describes who needs what outcome in which context.', 'Fictional evidence and assumptions are starting points, not actual user research.'],
    example: '“Make a beautiful dashboard” is an output request. “A learner on a phone needs to find the next workshop and understand its time” is a task to investigate.',
    practice: 'Choose a measurable success condition, such as finding the workshop time without assistance. List what you still need to observe. Write a test plan; do not claim a usability test happened until real participants complete it.',
    conclusion: 'Your brief should connect every proposed screen to a user task and an evidence gap. Next, plan research that can challenge the assumptions.',
  },
};
