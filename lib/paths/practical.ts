import material from './practical.json';

// Public instructional scaffolding only; no graded checkpoint answers or learner data.
export type PracticalSupport = {
  misconception: string;
  correction: string;
  challenge: string;
  criteria: string[];
  cases: { input: string; expected: string }[];
  stretch: string;
};
export const practicalSupport = material as Record<string, PracticalSupport>;
export const supportFor = (id: string) => practicalSupport[id];

export const pathPlans: Record<string, { preparation: string; environment: string; stages: { title: string; from: number; to: number; outcome: string }[]; capstones: number[]; next: string }> = {
  cybersecurity: {
    preparation: 'Begin with assets and permission. No prior security tooling is required; Python becomes optional in workshop 15.',
    environment: 'Fictional evidence packets and local defensive reasoning exercises. No live network, endpoint, permission changes or attack tools are connected.',
    stages: [
      { title: 'Understand systems and scope', from: 1, to: 3, outcome: 'Map assets, permissions and a request journey before proposing controls.' },
      { title: 'Investigate and respond', from: 4, to: 9, outcome: 'Trace identity and log evidence, choose proportionate actions and specify a restore test.' },
      { title: 'Integrate your first defence', from: 10, to: 10, outcome: 'Combine risks, access, triage and recovery into one inspectable centre report.' },
      { title: 'Specialize and defend a decision', from: 11, to: 16, outcome: 'Reason about cryptography, endpoints, vulnerabilities and cloud recovery; reconcile a multi-source capstone.' },
    ], capstones: [10, 16], next: 'Choose a defensive specialization, practise Linux/network fundamentals in an authorized lab and improve your reviewed case report. This series does not establish professional incident-response competence.',
  },
  web: {
    preparation: 'No coding experience required. Start with meaningful HTML; later JavaScript work builds on functions and explicit state.',
    environment: 'Editable HTML/CSS/JavaScript in an isolated browser preview. Network requests, payments and real reservations are blocked; browser-local simulations cannot prove server persistence.',
    stages: [
      { title: 'Build a readable foundation', from: 1, to: 3, outcome: 'Deliver semantic pages and layouts that survive narrow screens and long content.' },
      { title: 'Make interactions dependable', from: 4, to: 9, outcome: 'Validate forms, trace state, simulate responses and write reproducible regression tests.' },
      { title: 'Deliver a booking frontend', from: 10, to: 10, outcome: 'Integrate the first nine workshops with an honest simulation label and eight-case QA log.' },
      { title: 'Build independently', from: 11, to: 16, outcome: 'Transfer layout, filtering, recovery and accessibility to a student dashboard portfolio project.' },
    ], capstones: [10, 16], next: 'Test your exported app in a real browser, improve the reviewed project, then study an authenticated backend and deployment separately. A sandbox preview is not a production service.',
  },
  design: {
    preparation: 'No coding required. Paper sketches and a text specification are valid starting artifacts; label supplied research as synthetic.',
    environment: 'Local critique, small prototype controls and written evidence. These rehearse design decisions; they do not conduct participant research or generate a complete design-tool file.',
    stages: [
      { title: 'Frame an evidenced problem', from: 1, to: 3, outcome: 'Connect tasks, neutral research questions and contradictory observations to a bounded problem.' },
      { title: 'Design and test the journey', from: 4, to: 9, outcome: 'Specify navigation, recovery, wireframes, accessible components and a labelled usability protocol.' },
      { title: 'Present a booking case study', from: 10, to: 10, outcome: 'Trace evidence through a prototype, test log, iteration and developer handoff.' },
      { title: 'Transfer and defend your design', from: 11, to: 16, outcome: 'Apply hierarchy, content, states and responsive reasoning to a student dashboard case study.' },
    ], capstones: [10, 16], next: 'Revise the reviewed case study, test with consenting participants when available and learn a design tool for a higher-fidelity prototype. Report observed outcomes separately from hypotheses.',
  },
  ai: {
    preparation: 'The first cases require careful reading and arithmetic. Optional Python exercises later require functions, collections and validation; external ML libraries need a separate local setup.',
    environment: 'Synthetic case files, five deterministic calculators and optional core-Python practice. No live model training, retrieval service or paid AI provider runs here.',
    stages: [
      { title: 'Frame and measure', from: 1, to: 3, outcome: 'Choose a useful problem, audit data and define a leakage-aware baseline.' },
      { title: 'Evaluate and control failure', from: 4, to: 9, outcome: 'Compare prediction errors, test grounded answers and specify privacy, oversight and monitoring.' },
      { title: 'Present an assistant evaluation', from: 10, to: 10, outcome: 'Deliver a bounded ten-case assistant evaluation with failure analysis and honest execution labels.' },
      { title: 'Build a reproducible experiment', from: 11, to: 17, outcome: 'Prepare data without leakage, explain model/tool choices and evaluate a demand capstone against a baseline.' },
    ], capstones: [10, 17], next: 'Strengthen Python and statistics, reproduce a small experiment locally and improve the reviewed evaluation. Five synthetic examples cannot justify operational deployment.',
  },
};

// Display-only evidence summary. It neither changes gates nor issues credentials.
export function pathwayEvidence(skill: string, completed: Iterable<string>, approved: Iterable<string>) {
  const plan = pathPlans[skill];
  if (!plan) return null;
  const done = new Set(completed), accepted = new Set(approved);
  const total = plan.stages.at(-1)!.to;
  const ids = Array.from({ length: total }, (_, i) => `${skill}-workshop-${i + 1}`);
  const capstones = plan.capstones.map(n => `${skill}-workshop-${n}`);
  const checkpoints = ids.filter(id => done.has(id)).length;
  const reviewed = capstones.filter(id => accepted.has(id));
  return { total, checkpoints, capstones, reviewed, ready: checkpoints === total && reviewed.length === capstones.length };
}
