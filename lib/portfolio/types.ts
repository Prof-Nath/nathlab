export type EvidenceStatus = "Draft" | "Awaiting review" | "Needs improvement" | "Reviewed and accepted";
export type PortfolioProject = {
  moduleId: string; skill: string; title: string; href: string;
  status: EvidenceStatus; draftRevision: number; hasDraft: boolean;
  submissions: number; latestId: string | null; feedback: string;
  submittedAt: string | null; reviewedAt: string | null;
  updatedAt: string; competencies: string[];
};
export type PortfolioPractice = {
  id: string; title: string; skill: string; href: string;
  status: "In progress" | "Concept checkpoint completed" | "Self-reported local checks" | "Rule checks completed";
  updatedAt: string;
};
export type PortfolioData = {
  primarySkill: string | null; activeSkills: string[];
  projects: PortfolioProject[]; practice: PortfolioPractice[];
  page: number; hasMore: boolean;
  counts: { submitted: number; changesRequested: number; accepted: number; drafts: number };
};
