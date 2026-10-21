/* eslint-disable @next/next/no-html-link-for-pages -- Native document navigation avoids the reproduced hosted vinext client-router failure. */
import Image from 'next/image';
import { SupportContacts } from '@/components/support-contacts';
import { ArrowRight, ArrowUpRight, BookOpen, Braces, Code2, Compass, Layers3, Palette, ShieldCheck, Sparkles } from 'lucide-react';
import { brand, relatedApps } from '@/lib/site-config';
import { skills } from '@/lib/learning/catalog';
import { SkillArtwork } from '@/components/skill-artwork';

const featured = ['python', 'cybersecurity', 'ai', 'web', 'design']
  .map(id => skills.find(skill => skill.id === id)!)
  .filter(Boolean);
const symbols = [Braces, ShieldCheck, Sparkles, Code2, Palette];
const journey = [
  ['01', 'Explore', 'See what a skill is used for and try an introduction before choosing.'],
  ['02', 'Focus', 'Choose one primary path. Your dashboard points to the next useful step.'],
  ['03', 'Practise', 'Work through explanations, exercises, labs and checkpoints.'],
  ['04', 'Build', 'Make projects and revise them with feedback and testing.'],
  ['05', 'Prove', 'Keep private evidence of work and review status in your portfolio.'],
] as const;

export function PublicLanding() {
  return <div className="public-landing">
    <a className="public-skip" href="#main-content">Skip to content</a>
    <header className="public-header">
      <div className="public-wrap public-header-inner">
        <a href="/" className="public-wordmark" aria-label={`${brand.name} home`}>
          <span className="public-existing-mark" aria-hidden="true"><Braces size={22} strokeWidth={2.3} /></span>
          <span>{brand.name}</span>
        </a>
        <nav className="public-nav" aria-label="Public navigation">
          <a href="#how-it-works">How it works</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#about">About</a><a href="#faq">FAQ</a><a href="#contact">Contact</a>
        </nav>
        <div className="public-header-actions">
          <a className="public-signin" href="/signin-with-chatgpt?return_to=%2Fget-started" target="_top">Sign in</a>
          <a className="public-button public-button-small" href="/get-started" target="_top">Get started <ArrowRight size={16}/></a>
        </div>
        <details className="public-mobile-menu"><summary>Menu</summary><nav aria-label="Mobile public navigation"><a href="#how-it-works">How it works</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#about">About</a><a href="#faq">FAQ</a><a href="#contact">Contact</a><a href="/signin-with-chatgpt?return_to=%2Fget-started" target="_top">Sign in</a></nav></details>
      </div>
    </header>
    <main id="main-content">
      <section className="public-hero public-wrap" aria-labelledby="hero-heading">
        <div className="public-hero-copy">
          <p className="public-kicker"><span className="public-kicker-line"/> A product of {brand.parent}</p>
          <h1 id="hero-heading">Learn the skill.<br/><span>Build the thing.</span><br/>Show your work.</h1>
          <p className="public-lead">A practical place to discover technology, choose a path, learn from the beginning and turn practice into evidence of what you can do.</p>
          <div className="public-hero-actions"><a className="public-button" href="/get-started" target="_top">Get started <ArrowRight size={18}/></a><a className="public-button-secondary" href="/explore">Explore skills <ArrowUpRight size={18}/></a></div>
          <p className="public-honesty">Explore every skill. Try introductions and selected free learning activities before committing to a path.</p>
        </div>
        <div className="public-hero-visual" aria-label="Illustration of the current learning journey">
          <div className="public-orbit public-orbit-one" aria-hidden="true"/><div className="public-orbit public-orbit-two" aria-hidden="true"/>
          <div className="public-journey-card">
            <div className="public-journey-top"><span className="public-tiny-icon"><Braces size={19}/></span><span>YOUR LEARNING JOURNEY</span><span className="public-card-dots" aria-hidden="true">•••</span></div>
            <div className="public-journey-body"><p>Begin with a question.</p><strong>What could I build?</strong><div className="public-path-line"><span>Learn</span><i/><span>Practise</span><i/><span>Build</span></div>
              <div className="public-progress-example"><BookOpen size={18}/><div><b>Python · Start Here</b><small>A real beginner entry point</small></div><ArrowRight size={18}/></div>
            </div>
          </div>
          <span className="public-visual-label public-visual-label-one">ONE CLEAR NEXT STEP</span><span className="public-visual-label public-visual-label-two">LEARN → BUILD → PROVE</span>
        </div>
      </section>
      <section className="public-proof-strip" aria-label="Learning principles"><div className="public-wrap"><span>Explore freely</span><span>Focus deliberately</span><span>Practise with feedback</span><span>Build real work</span></div></section>
      <section id="how-it-works" className="public-section public-wrap">
        <div className="public-section-heading"><div><p className="public-kicker">THE LEARNING MODEL</p><h2>One path at a time.<br/><span>A world of possibilities.</span></h2></div><p>{brand.name} keeps the platform broad and the learner experience focused. The sequence stays familiar as the tools change from code to labs to design critique.</p></div>
        <div className="public-steps">{journey.map(([number,title,description]) => <div className="public-step" key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></div>)}</div>
        <div className="public-modes"><div><Compass size={25}/><h3>Explore Mode</h3><p>Read about every skill, see where it is used and try available introductions. Exploration does not change your primary skill.</p></div><div><Layers3 size={25}/><h3>Focus Mode</h3><p>Choose one primary learning path. Your dashboard, progress and next action follow that choice while other introductions remain open.</p></div></div>
      </section>
      <section id="skills" className="public-section public-skills"><div className="public-wrap"><div className="public-section-heading"><div><p className="public-kicker">FIVE PRACTICAL PATHWAYS</p><h2>Find your starting point.</h2></div><p>Each available path has structured workshops or modules and practice. Browse the introductions before deciding what to master first.</p></div><div className="public-skill-grid">{featured.map((skill,index) => { const Icon=symbols[index]; return <a href={`/explore/${skill.id}`} className="public-skill" key={skill.id}><SkillArtwork skill={skill.id} /><span className="public-skill-icon"><Icon size={25}/></span><span className="public-skill-status">Learning path available</span><h3>{skill.name}</h3><p>{skill.intro}</p><span className="public-skill-link">Explore path <ArrowUpRight size={17}/></span></a>})}</div><a href="/explore" className="public-text-link">See the complete skill catalogue <ArrowRight size={17}/></a><p className="public-footnote">Other catalogue subjects have introductions while their full paths are in preparation.</p></div></section>
      <section id="projects" className="public-section public-wrap public-product-section"><div className="public-section-heading"><div><p className="public-kicker">INSIDE THE LEARNING SPACE</p><h2>Practice belongs beside the lesson.</h2></div><p>Move from an explanation into a real task, test your attempt, save your progress when signed in, and return to improve it.</p></div><div className="public-product-grid"><figure className="public-preview"><div className="public-preview-bar"><span aria-hidden="true">● ● ●</span><span>PYTHON · START HERE</span></div><Image src="/images/python-lesson-preview.jpg" alt="Actual public Python beginner lesson showing grouped modules, lesson objectives and a free preview" loading="lazy" width="1348" height="922"/><figcaption>Actual public lesson screenshot. Account-specific progress and advanced practice depend on sign-in and learning gates.</figcaption></figure><div className="public-product-copy"><div><span className="public-number">01 / LEARN</span><h3>Understand the idea.</h3><p>Short explanations, concrete examples and common mistakes make the next step clear.</p></div><div><span className="public-number">02 / TRY</span><h3>Work through it.</h3><p>Use coding drills, safe fictional investigations, AI exercises or design critique depending on the path.</p></div><div><span className="public-number">03 / SHOW</span><h3>Keep evidence of your work.</h3><p>Projects and a private portfolio distinguish practice attempts, automated checks and owner-reviewed submissions.</p></div><a className="public-button-secondary" href="/learn?sample=1">Try a Python lesson <ArrowRight size={17}/></a></div></div></section>
      <section className="public-section public-bridge"><div className="public-wrap public-bridge-grid"><div><p className="public-kicker">LEARN → BUILD → PROVE → CONNECT → GROW</p><h2>Learning can lead somewhere.</h2><p>Your work deserves a clear story. Keep project evidence in your private learning portfolio, then discover external scholarships, internships and training through Opportunity Checker when you choose.</p><a className="public-button-secondary" href={relatedApps.opportunityChecker} target="_blank" rel="noopener noreferrer">Explore Opportunity Checker <ArrowUpRight size={17}/></a><small>Opportunity Checker is a separate product of {brand.parent}. This link shares no name, email or private learning progress.</small></div><div className="public-evidence-card"><span>PRIVATE LEARNER PORTFOLIO</span><div><BookOpen size={19}/><p>Learning progress <small>Recorded from real activities</small></p></div><div><Braces size={19}/><p>Practice attempts <small>Automated checks are labeled</small></p></div><div><ShieldCheck size={19}/><p>Project review <small>Human feedback has its own status</small></p></div><p className="public-evidence-note">Portfolio work is private by default. No job outcome or certification is guaranteed.</p></div></div></section>
      <section id="about" className="public-section public-wrap public-about"><div><p className="public-kicker">BUILT FOR THE CURIOUS BEGINNER</p><h2>Start from zero.<br/><span>Keep your work.</span></h2></div><div><p>{brand.name} is a technology learning platform from {brand.parent}. It brings discovery, guided lessons, practical work and evidence of progress into one account. Desktop supports the full coding environment; mobile stays useful for lessons, browsing and lighter exercises.</p><p>The built-in {brand.assistant} panel currently offers contextual guided resources. Live provider-backed AI tutoring and payments are not active.</p><div className="public-inline-actions"><a href="/start">Beginner guide <ArrowRight size={17}/></a><a href="/billing">Plans and access <ArrowRight size={17}/></a></div></div></section>
      <section className="public-section public-partners"><div className="public-wrap"><div className="public-section-heading"><div><p className="public-kicker">GROWTH WITH PURPOSE</p><h2>Help more learners build.</h2></div><p>We welcome conversations about access, learning and practical opportunities. These are invitations to enquire, not claims of existing partnerships.</p></div><div className="public-partner-grid"><a href="/partners#sponsor"><h3>Sponsor learners</h3><p>Discuss support for individuals, cohorts or access to practical education.</p><span>Explore sponsorship <ArrowUpRight size={17}/></span></a><a href="/partners#partner"><h3>Partner with us</h3><p>Explore schools, mentorship, content, internships and hiring collaborations.</p><span>Explore partnerships <ArrowUpRight size={17}/></span></a></div></div></section>
      <section id="faq" className="public-section public-wrap public-faq"><div><p className="public-kicker">GOOD TO KNOW</p><h2>Questions before you begin?</h2><a className="public-text-link" href="/feedback">Contact and feedback <ArrowRight size={17}/></a><div id="contact"><SupportContacts /></div></div><div><details><summary>Can I explore without choosing a skill?</summary><p>Yes. Browse every skill introduction and try available previews before selecting a primary path.</p></details><details><summary>Is there useful free learning?</summary><p>Yes. The catalogue, introductions, selected foundation lessons and sample practice remain available. The Plans & Access page explains current access; payments are not active.</p></details><details><summary>Will I earn a certificate or a job by finishing lessons?</summary><p>Lesson clicks alone do not prove professional skill. Projects and reviews provide evidence of work; {brand.name} does not guarantee employment or external accreditation.</p></details><details><summary>Is Nath AI a live AI tutor?</summary><p>The panel currently offers contextual curriculum guidance. Live provider-backed tutoring is inactive and is labeled as such in the learning environment.</p></details></div></section>
      <section className="public-final"><div className="public-wrap"><p className="public-kicker">YOUR NEXT STEP IS WAITING</p><h2>Start with one useful thing.</h2><p>Explore a skill. Try a lesson. Build from there.</p><div><a className="public-button" href="/get-started" target="_top">Get started <ArrowRight size={18}/></a><a className="public-button-secondary" href="/explore">Explore skills <ArrowUpRight size={18}/></a></div></div></section>
    </main>
    <footer className="public-footer"><div className="public-wrap"><div><strong>{brand.name}</strong><p>A product of {brand.parent}</p><SupportContacts /></div><nav aria-label="Footer navigation"><a href="/explore">Skills</a><a href="/start">Beginner guide</a><a href="/partners">Sponsor & Partner</a><a href="/feedback">Contact</a><a href="/privacy">Privacy</a></nav><small>Learning works best when you can practise, build and explain what you made.</small></div></footer>
  </div>;
}
