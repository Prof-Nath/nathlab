// Content and branding are independent so the site can be renamed later.
export const brand = {
  name: "NathLab",
  parent: "THE BLUES",
  shortName: "Nath",
  accentName: "Lab",
  assistant: "Nath AI",
  tagline: "Learn. Build. Prove.",
};

// Verified owner-operated companion application. Override on a future domain change.
export const relatedApps = {
  opportunityChecker: process.env.NEXT_PUBLIC_OPPORTUNITY_CHECKER_URL || 'https://opportunity-checker.prof-nath.chatgpt.site',
};
