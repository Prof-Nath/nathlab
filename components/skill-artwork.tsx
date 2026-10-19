const artwork: Record<string, { src: string; alt: string }> = {
  python: {
    src: '/images/skills/python.svg',
    alt: 'Python learning illustration: a code editor turns a list of daily sales into a printed total.',
  },
  cybersecurity: {
    src: '/images/skills/cybersecurity.svg',
    alt: 'Cybersecurity learning illustration: a protective shield beside login evidence and recovery records.',
  },
  ai: {
    src: '/images/skills/ai.svg',
    alt: 'AI learning illustration: labelled examples flow into a model and a prediction review grid.',
  },
  web: {
    src: '/images/skills/web.svg',
    alt: 'Web development learning illustration: one event page adapts from a desktop browser to a phone.',
  },
  design: {
    src: '/images/skills/design.svg',
    alt: 'UI/UX learning illustration: a wireframe develops into a prototype with an annotated user journey.',
  },
};

/** Same-origin SVG files work without an image proxy, third-party request or feature flag. */
export function SkillArtwork({ skill, className = '', eager = false }: {
  skill: string; className?: string; eager?: boolean;
}) {
  const image = artwork[skill];
  if (!image) return null;
  return <img src={image.src} alt={image.alt} width={640} height={360}
    loading={eager ? 'eager' : 'lazy'} decoding="async" data-skill-artwork={skill}
    className={`skill-artwork ${className}`} />;
}
