import Link from 'next/link';
import { brand } from '@/lib/site-config';

export const metadata = { title: `Visual identity concepts | ${brand.name}` };
type Direction = 'path' | 'spark' | 'frame';
function Mark({ direction, size = 84 }: { direction: Direction; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 96 96" fill="none" role="img" aria-label={`${direction} logo concept`} xmlns="http://www.w3.org/2000/svg">
    {direction === 'path' && <><path d="M18 70V33c0-8 7-15 15-15h30c8 0 15 7 15 15v30c0 8-7 15-15 15H26" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/><path d="m31 55 15-15 10 10 17-19" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/><circle cx="26" cy="70" r="7" fill="currentColor"/></>}
    {direction === 'spark' && <><path d="M48 11v17M48 68v17M11 48h17M68 48h17" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/><path d="M48 27 60 43 48 69 36 43 48 27Z" stroke="currentColor" strokeWidth="6" strokeLinejoin="round"/><circle cx="48" cy="48" r="5" fill="currentColor"/></>}
    {direction === 'frame' && <><path d="M32 15H20a7 7 0 0 0-7 7v12M64 15h12a7 7 0 0 1 7 7v12M13 62v12a7 7 0 0 0 7 7h12M83 62v12a7 7 0 0 1-7 7H64" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/><path d="m31 48 11 11 23-25" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/></>}
  </svg>;
}
const concepts = [
  { id: 'path' as const, name: 'The Path', idea: 'A learner’s progress travels through an open frame. The small origin point and rising line speak to movement from first step to demonstrated skill.', recommended: true },
  { id: 'spark' as const, name: 'The Signal', idea: 'A central idea radiates outward. It emphasizes curiosity and discovery with a symmetric symbol that can stand alone at small sizes.', recommended: false },
  { id: 'frame' as const, name: 'The Proof', idea: 'A clear frame surrounds a completed action. It connects learning with real work and evidence without using a conventional education icon.', recommended: false },
];
export default function BrandDirections() {
  return <main className="brand-directions"><div className="public-wrap"><Link href="/" className="public-text-link">← Back to {brand.name}</Link><p className="public-kicker">ORIGINAL VECTOR DIRECTIONS · PROPOSALS</p><h1>A mark for what learners become.</h1><p className="brand-intro">The product name is temporary. These scalable symbol directions can accompany a future name. None has been adopted as the public logo or favicon. Formal trademark clearance and final identity approval remain separate decisions.</p><div className="brand-direction-grid">{concepts.map(concept => <article key={concept.id} className="brand-direction-card"><div className="brand-direction-top"><span>0{concepts.indexOf(concept)+1} / {concept.name.toUpperCase()}</span>{concept.recommended && <b>Recommended direction</b>}</div><div className="brand-swatches"><div className="brand-swatch brand-swatch-dark"><Mark direction={concept.id}/><span>{brand.name}</span><Mark direction={concept.id} size={28}/></div><div className="brand-swatch brand-swatch-light"><Mark direction={concept.id}/><span>{brand.name}</span><Mark direction={concept.id} size={28}/></div></div><h2>{concept.name}</h2><p>{concept.idea}</p></article>)}</div><p className="brand-approval">Recommendation: explore The Path further because its direction and origin point reflect the product journey. It remains a proposal until the owner approves a final mark. The existing brand artwork is unchanged.</p><footer>A product of {brand.parent}</footer></div></main>;
}
