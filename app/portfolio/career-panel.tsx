'use client';
import { useEffect, useState } from 'react';
import { useAccount } from '@/app/site-shell';
import { clientAPI } from '@/lib/client-api';
import { careerDescription, type CareerData, type CareerProject } from '@/lib/portfolio/career';
import { linkedinProfileUrl } from '@/lib/portfolio/linkedin';
import { skills } from '@/lib/learning/catalog';
import { brand } from '@/lib/site-config';
import { Button } from '@/components/ui/button';
import { OpportunitiesLink } from '@/app/opportunities-link';
const skillName = (id: string) => skills.find(s => s.id === id)?.name || id;
export function CareerPanel() {
  const { account } = useAccount();
  const [data, setData] = useState<CareerData | null>(null), [error, setError] = useState(''), [selected, setSelected] = useState('');
  useEffect(() => { let active = true; clientAPI<CareerData>('/api/v1/portfolio/career').then(value => { if (active) setData(value); }).catch(e => { if (active) setError(e instanceof Error ? e.message : 'Could not load career evidence.'); }); return () => { active = false; }; }, []);
  const profileUrl = linkedinProfileUrl(account?.profile?.linkedin || '');
  const project = data?.projects.find(p => p.submissionId === selected);
  return <section className="panel mt-6" id="career-profile" aria-labelledby="career-heading">
    <p className="eyebrow">CAREER PROFILE · PRIVATE PREPARATION</p><h2 id="career-heading" className="mt-2 text-2xl font-bold sm:text-3xl">Give your work a clear, honest story.</h2>
    <p className="mt-3 max-w-3xl leading-7">Choose an accepted project version, review its description and prepare text for LinkedIn. Copying is your choice; nothing is published automatically. Use Evidence controls for a separate project snapshot or issued learning record. Public portfolio links and issued credentials are not available.</p>
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
      ['Self-declared', 'Skills and tools you say you know. Add only what you can explain.'],
      ['Practised', 'Recorded learning and exercise activity. This does not prove mastery.'],
      ['Demonstrated', 'Work you submitted with an artifact and explanation.'],
      ['Reviewed', 'An accepted immutable version met its project rubric. It is not an accredited qualification.'],
    ].map(([title, text]) => <div key={title} className="rounded-xl border border-foreground/10 p-4"><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></div>)}</div>
    <div className="mt-6 flex flex-wrap gap-4"><a className="text-primary underline" href="/profile#linkedin-profile">Save or update your LinkedIn URL</a>{profileUrl && <a className="text-primary underline" href={profileUrl} target="_blank" rel="noopener noreferrer">Open my LinkedIn profile</a>}</div>
    {error && <p role="alert" className="mt-5">{error}</p>}{!data && !error && <p role="status" className="mt-5">Loading accepted evidence…</p>}
    {data && <>
      <div className="mt-6 rounded-xl border p-4"><h3 className="font-semibold">Pathway checkpoints</h3><ul className="mt-3 grid gap-3 sm:grid-cols-2">{data.pathways.map(path => <li key={path.skill}>{skillName(path.skill)}: {path.completed} / {path.total} recorded concept checkpoints{path.completed === path.total && path.total > 0 ? ' · all recorded' : ''}</li>)}</ul><p className="mt-3 text-sm text-muted-foreground">These counts describe recorded checkpoints. Projects and independent assessment remain separate requirements.</p></div>
      {data.projects.length ? <div className="mt-6"><label htmlFor="career-project" className="mb-2 block font-semibold">Select an owner-accepted submission</label><select id="career-project" className="form-field" value={selected} onChange={e => setSelected(e.target.value)}><option value="">Choose a reviewed project</option>{data.projects.map(p => <option key={p.submissionId} value={p.submissionId}>{p.title} · {p.reviewedAt.slice(0,10)}</option>)}</select>{data.hasMore && <p className="mt-2 text-sm">Showing the 50 most recently reviewed project versions.</p>}</div> : <p className="mt-6 rounded-xl border p-4">No eligible accepted project yet. Submit real work through your project workspace and revise it following owner feedback. Practice results alone do not appear as reviewed career evidence.</p>}
      {project && <CareerDraft key={project.submissionId} project={project}/>}
    </>}
    <details className="mt-6 rounded-xl border p-4"><summary className="cursor-pointer font-semibold">How to add a project on LinkedIn</summary><ol className="mt-3 list-decimal space-y-2 pl-5 leading-7"><li>Open your own LinkedIn profile.</li><li>Choose Add section, then Add project. On mobile, look under Recommended.</li><li>Review the project name, description, skills and permitted media before saving.</li><li>Only add work you are allowed to publish. Leave private source code, feedback and other people’s data out.</li></ol><a className="mt-3 inline-block text-primary underline" href="https://www.linkedin.com/help/linkedin/answer/a8064614" target="_blank" rel="noopener noreferrer">LinkedIn’s current project instructions</a></details>
    <div className="mt-5 rounded-xl border p-4"><h3 className="font-semibold">Credentials</h3><a href="/evidence" className="mt-2 inline-block text-primary underline">Manage sharing and certificates</a><p className="mt-2 leading-7">Use the separate Evidence controls to inspect certificate eligibility, owner-issued records and sharing. Accepted project reviews alone are not certificates. Do not put a practice result into LinkedIn’s Licenses & certifications section as a {brand.name} credential.</p></div>
    <div className="mt-6"><OpportunitiesLink/></div>
  </section>;
}
export function CareerDraft({ project }: { project: CareerProject }) {
  const [tools, setTools] = useState(''), [description, setDescription] = useState<string | null>(null), [includeRepository, setIncludeRepository] = useState(false), [manualCopy, setManualCopy] = useState(''), [message, setMessage] = useState('');
  const toolList = tools.split(',').map(s => s.trim()).filter(Boolean).slice(0,12);
  const generated = careerDescription({ ...project, skill: skillName(project.skill) }, brand.name, toolList);
  const text = description ?? generated;
  const post = `I completed a learning project: ${project.title}.\n\n${text}${includeRepository && project.repository ? '\n\nMy public project link: ' + project.repository : ''}\n\nMy next step is to test and improve what I built.`;
  const summary = `I practised ${skillName(project.skill)} on ${brand.name}. My project “${project.title}” met its owner-reviewed rubric on ${project.reviewedAt.slice(0,10)}. This is a learning-project review, not professional certification.`;
  async function copy(value: string) { try { await navigator.clipboard.writeText(value); setManualCopy(''); setMessage('Copied. Review the text and privacy before publishing it yourself.'); } catch { setManualCopy(value); setMessage('Copy is unavailable. Select the fallback text below and copy it manually.'); } }
  return <article className="mt-5 rounded-xl border p-5"><p className="eyebrow">REVIEWED SUBMISSION · {project.reviewedAt.slice(0,10)}</p><h3 className="mt-2 text-xl font-semibold">{project.title}</h3><p className="mt-3 leading-7">{project.objective}</p><p className="mt-3 text-sm text-muted-foreground">The accepted version is {project.submissionId}. Later edits and drafts are not covered by this review. Private README text and submission identifiers are excluded from generated sharing text. Add only details you choose to publish.</p>
    <label className="mt-5 block" htmlFor="career-tools">Tools you actually used (optional, self-declared)</label><input id="career-tools" className="form-field mt-2" maxLength={300} value={tools} onChange={e => setTools(e.target.value)} placeholder="For example: Python, Git"/>
    <label className="mt-5 block" htmlFor="career-description">Project description for your review</label><textarea id="career-description" className="form-field mt-2" rows={10} maxLength={6000} value={text} onChange={e => setDescription(e.target.value)}/><p className="mt-2 text-sm text-muted-foreground">This editable preparation stays in this page session. Save your own copy before leaving. Editing tools does not overwrite your custom description.</p><Button variant="outline" className="mt-3" onClick={() => { setDescription(null); setMessage('Generated description restored. Review it before copying.'); }}>Use generated description</Button>
    {project.repository && <label className="mt-4 flex items-start gap-3 text-sm leading-6"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={includeRepository} onChange={e => setIncludeRepository(e.target.checked)}/><span>Include my submitted repository link in the post draft. I checked that it is public, safe to share and contains no private data. This does not change its visibility.</span></label>}
    <div className="mt-4 flex flex-wrap gap-3"><Button disabled={!text.trim()} onClick={() => void copy(text)}>Copy description</Button><Button variant="outline" onClick={() => void copy(summary)}>Copy accurate skill summary</Button><Button variant="outline" disabled={!text.trim()} onClick={() => void copy(post)}>Copy achievement-post draft</Button></div><p className="mt-3 text-sm whitespace-pre-wrap">{summary}</p>
    <p className="mt-4 text-sm leading-6">Copy a draft, open LinkedIn and paste it into a new post or your Projects section. Choose the audience there and review before publishing. Removing your profile link here cannot remove a post you publish on LinkedIn.</p><a className="mt-3 inline-block text-primary underline" href="https://www.linkedin.com/feed/" target="_blank" rel="noopener noreferrer">Open LinkedIn to paste your draft</a>
    {project.repository && <p className="mt-4"><a className="text-primary underline" href={project.repository} target="_blank" rel="noopener noreferrer">Open the repository supplied with this accepted version</a><span className="block text-sm text-muted-foreground">Repository visibility and continued availability are controlled outside this platform.</span></p>}
    <a className="mt-4 inline-block text-primary underline" href={'/projects?module='+encodeURIComponent(project.moduleId)}>Inspect private evidence and review history</a><p role="status" className="mt-3">{message}</p>{manualCopy && <div className="mt-3"><label htmlFor="career-copy-fallback">Text to copy manually</label><textarea id="career-copy-fallback" className="form-field mt-2" rows={8} readOnly value={manualCopy}/></div>}
  </article>;
}
