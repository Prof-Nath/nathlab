import { staging, stagingOrigin } from './staging';
// Public addresses only. The private owner address stays in lib/server.ts.
export const contacts = {
  official: 'thebluesinternational@gmail.com',
  support: 'thebluessupport@gmail.com',
} as const;

// Content and branding are independent so the site can be renamed later.
export const brand = {
  name: "NathLab",
  parent: "THE BLUES",
  shortName: "Nath",
  accentName: "Lab",
  assistant: "Nath AI",
  tagline: "Learn. Build. Prove.",
  favicon: "/favicon.svg",
  // Owner-approved public identity. This does not configure email delivery.
  emailIdentity: contacts.official,
  colors: { ink: "#07101f", accent: "#67e8f9" },
  url: process.env.NEXT_PUBLIC_SITE_URL || (staging ? stagingOrigin : "https://nathlab.prof-nath.chatgpt.site"),
};

// Verified owner-operated companion application. Override on a future domain change.
export const relatedApps = {
  opportunityChecker: process.env.NEXT_PUBLIC_OPPORTUNITY_CHECKER_URL || 'https://opportunity-checker.prof-nath.chatgpt.site',
};
