import { useId } from 'react';
export type InstructionalVisualKind =
  | 'python-execution'
  | 'cyber-risk'
  | 'ai-evaluation'
  | 'web-request'
  | 'design-evidence';

const visuals: Record<InstructionalVisualKind, {
  title: string;
  description: string;
  labels: [string, string, string, string];
  caption: string;
}> = {
  'python-execution': {
    title: 'How one Python instruction becomes output',
    description: 'A four-step flow from the learner editing source code, through running it and Python interpreting it, to visible output or an error.',
    labels: ['Edit source', 'Run', 'Python reads it', 'Output or error'],
    caption: 'Changing the editor does not change the output until the program runs again.',
  },
  'cyber-risk': {
    title: 'Evidence-based risk reasoning',
    description: 'A four-step flow separating an observed fact from a possible event, its impact, and a safe defensive check.',
    labels: ['Observed fact', 'Possible event', 'Potential impact', 'Safe validation'],
    caption: 'A weakness supports a risk decision; it does not prove an incident happened.',
  },
  'ai-evaluation': {
    title: 'From predictions to a useful decision',
    description: 'A four-step flow from labelled examples through prediction counts and metric selection to a threshold decision based on error costs.',
    labels: ['Labelled examples', 'Count outcomes', 'Choose metric', 'Review error cost'],
    caption: 'Read the false positives and false negatives before choosing the metric or threshold.',
  },
  'web-request': {
    title: 'What happens when a page is opened',
    description: 'A four-step cycle in which a browser requests a resource, a server responds, the browser builds the document structure, and the learner tests the rendered page.',
    labels: ['Browser request', 'Server response', 'Build the DOM', 'Render and test'],
    caption: 'HTML structure reaches the browser before CSS changes how it looks.',
  },
  'design-evidence': {
    title: 'Design decisions should return to evidence',
    description: 'A four-step cycle from a user task to an assumption, a prototype, and an observation that updates the next decision.',
    labels: ['User task', 'State assumption', 'Prototype', 'Observe and revise'],
    caption: 'A prototype helps test a question; it does not turn an assumption into research evidence.',
  },
};

export function InstructionalVisual({ kind }: { kind: InstructionalVisualKind }) {
  const visual = visuals[kind];
  const instance = useId();
  const titleId = `visual-${kind}-${instance}-title`;
  const descriptionId = `visual-${kind}-${instance}-description`;

  return (
    <figure className="my-5 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
      <p className="mb-3 text-sm text-muted-foreground sm:hidden">Scroll the diagram sideways to follow each step.</p>
      <div className="max-w-full overflow-x-auto rounded-xl focus-visible:outline-2 focus-visible:outline-primary" tabIndex={0} aria-label={`${visual.title} diagram`}>
        <svg
          viewBox="0 0 760 210"
          className="h-auto w-full min-w-[620px]"
          role="img"
          aria-labelledby={`${titleId} ${descriptionId}`}
        >
        <title id={titleId}>{visual.title}</title>
        <desc id={descriptionId}>{visual.description}</desc>
        <defs>
          <marker id={`arrow-${kind}-${instance}`} markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" className="fill-primary" />
          </marker>
        </defs>
        {visual.labels.map((label, index) => {
          const x = 20 + index * 185;
          return (
            <g key={label}>
              {index < visual.labels.length - 1 && (
                <line
                  x1={x + 150}
                  y1="92"
                  x2={x + 176}
                  y2="92"
                  className="stroke-primary"
                  strokeWidth="3"
                  markerEnd={`url(#arrow-${kind}-${instance})`}
                />
              )}
              <rect x={x} y="45" width="150" height="94" rx="18" className="fill-background stroke-primary/40" strokeWidth="2" />
              <circle cx={x + 24} cy="68" r="13" className="fill-primary" />
              <text x={x + 24} y="73" textAnchor="middle" className="fill-primary-foreground text-sm font-bold">{index + 1}</text>
              <text x={x + 75} y="100" textAnchor="middle" className="fill-foreground text-[15px] font-semibold">{label}</text>
            </g>
          );
        })}
        </svg>
      </div>
      <ol className="mt-4 space-y-3 sm:hidden" aria-label={visual.title}>{visual.labels.map((label, index) => <li key={label} className="flex items-center gap-3 rounded-xl border border-primary/30 bg-background p-3"><span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{index + 1}</span><span className="font-semibold">{label}</span></li>)}</ol>
      <figcaption className="mt-2 text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">{visual.title}.</strong> {visual.caption}
        <span className="block sm:hidden">Read the steps in numbered order.</span>
      </figcaption>
    </figure>
  );
}
