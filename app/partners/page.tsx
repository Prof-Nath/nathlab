import Link from 'next/link';
import { ArrowLeft, ArrowRight, HandHeart, Network, Building2 } from 'lucide-react';
import { brand } from '@/lib/site-config';

export const metadata = { title: `Sponsor & Partner | ${brand.name}` };
export default function Partners() {
  return <main className="public-landing public-partners-page">
    <div className="public-wrap">
      <Link className="public-text-link" href="/"><ArrowLeft size={17}/> Back to {brand.name}</Link>
      <div className="public-page-intro"><p className="public-kicker">WORK WITH US · {brand.parent}</p><h1>Open more doors to learning.</h1><p>We are exploring ways to make practical technology education more accessible and to connect learning with real opportunities. Tell us what you would like to build together.</p></div>
      <div className="public-partner-grid public-partner-detail">
        <section id="sponsor"><HandHeart size={32}/><h2>Sponsor learners</h2><p>Discuss support for individual learners, cohorts or access to a specific learning path. We will agree on scope, eligibility and reporting before any program begins.</p><ul><li>Learner and cohort access</li><li>Scholarship and grant conversations</li><li>Infrastructure and educational support</li></ul><Link className="public-button" href="/feedback?kind=sponsorship&from=%2Fpartners">Send a sponsorship enquiry <ArrowRight size={17}/></Link></section>
        <section id="partner"><Network size={32}/><h2>Partner with us</h2><p>Explore educational content, mentorship, internships, schools, training and employer collaboration. An enquiry starts a conversation; no arrangement is implied.</p><ul><li>Schools and training organizations</li><li>Mentors and subject experts</li><li>Internship and hiring pathways</li></ul><Link className="public-button" href="/feedback?kind=partnership&from=%2Fpartners">Send a partnership enquiry <ArrowRight size={17}/></Link></section>
      </div>
      <aside className="public-partner-note"><Building2 size={22}/><div><h2>How enquiries work</h2><p>Sign in to send your message through our existing private feedback system. It is stored for the owner to review and reply to on site. Your signed-in email is visible to the owner. No donation or payment is collected here. Please omit sensitive personal details and payment information.</p></div></aside>
      <footer className="public-partner-footer">{brand.name} · A product of {brand.parent}</footer>
    </div>
  </main>;
}
