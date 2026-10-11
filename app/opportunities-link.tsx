import { relatedApps } from '@/lib/site-config';

export function OpportunitiesLink() {
  return <section className="panel mt-6" aria-labelledby="opportunities-title">
    <p className="eyebrow">FROM THE BLUES</p>
    <h2 id="opportunities-title" className="mt-3 text-xl font-semibold">Put your growing skills to work</h2>
    <p className="mt-3 max-w-2xl leading-7 text-slate-300">Explore scholarships, internships and training opportunities in Opportunity Checker. It is a separate service; you can keep learning here without an account there.</p>
    <a className="mt-4 inline-flex min-h-11 items-center rounded-lg text-cyan-200 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300" href={relatedApps.opportunityChecker} target="_blank" rel="noopener noreferrer">Explore Opportunity Checker <span className="ml-2" aria-hidden="true">↗</span></a>
    <p className="mt-2 text-xs text-slate-400">No name, email or learning progress is shared by this link.</p>
  </section>;
}
