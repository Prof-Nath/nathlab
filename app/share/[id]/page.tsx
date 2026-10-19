import {notFound} from 'next/navigation';
import {PageFrame} from '@/app/site-shell';
import {database} from '@/lib/server';
import {uuid} from '@/lib/feedback';
import {publicationSource,projectLabel} from '@/lib/evidence/server';
import {safeWorkLink} from '@/lib/portfolio/career';
export const dynamic='force-dynamic';
export default async function SharedProject({params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!uuid(id))notFound();
 const r=await database().prepare('SELECT * FROM project_publications WHERE id=? AND revoked_at IS NULL').bind(id).first(),source=r?await publicationSource(r):null;if(!r||!source)notFound();
 const repository=safeWorkLink(String(r.repository)),label=projectLabel(String(source.module_id))!;
 return <PageFrame><article className="panel mx-auto min-w-0 max-w-4xl"><p className="eyebrow">THE BLUES · LEARNER-SELECTED PROJECT</p><h1 className="mt-4 break-words text-3xl font-bold sm:text-4xl">{String(r.title)}</h1><p className="mt-3 text-sm leading-7">{label.skill} · Submitted version reviewed {String(source.reviewed_at).slice(0,10)}</p><h2 className="mt-7 text-xl font-semibold">Project summary</h2><p className="mt-3 whitespace-pre-wrap break-words leading-7">{String(r.summary)}</p><h2 className="mt-7 text-xl font-semibold">Contribution and assistance</h2><p className="mt-3 whitespace-pre-wrap break-words leading-7">{String(r.contribution)}</p>{repository&&<a href={repository} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block break-all text-primary underline">Learner-selected repository</a>}<p className="mt-7 leading-7 text-muted-foreground">This is a learner-selected snapshot of an accepted project version. It does not certify later changes, external accreditation or employment outcomes. Access follows this private beta’s approved-viewer policy.</p></article></PageFrame>;
}
