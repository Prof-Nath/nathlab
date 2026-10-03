export type ProjectContent = {
  code: string;
  repository: string;
  readme: string;
  tests: string;
  reflection: string;
};
export const emptyProject: ProjectContent = {
  code: "",
  repository: "",
  readme: "",
  tests: "",
  reflection: "",
};
export const projectStatuses = {
  submitted: "Awaiting review",
  changes_requested: "Changes requested",
  approved: "Approved",
} as const;
export type ProjectSubmission = {
  id: string;
  module_id: string;
  content: ProjectContent;
  rubric: string[];
  status: keyof typeof projectStatuses;
  feedback: string;
  review_checks: boolean[];
  reviewed_at: string | null;
  created_at: string;
  name?: string;
};
export type ProjectWorkspace = {
  moduleId: string;
  skillId?: string;
  artifactLabel?: string;
  title: string;
  brief: string;
  briefHref: string;
  rubric: string[];
  beginner: boolean;
  canEdit: boolean;
  canSubmit: boolean;
  draft: { content: ProjectContent; revision: number };
  submissions: ProjectSubmission[];
  hasMore: boolean;
  pending: boolean;
};
export function validProjectContent(value: unknown): ProjectContent | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  const limits = {
    code: 16000,
    repository: 2000,
    readme: 6000,
    tests: 6000,
    reflection: 3000,
  };
  for (const [key, limit] of Object.entries(limits))
    if (typeof v[key] !== "string" || (v[key] as string).length > limit)
      return null;
  if (v.repository) {
    try {
      const u = new URL(v.repository as string);
      if (u.protocol !== "https:" || u.username || u.password) return null;
    } catch {
      return null;
    }
  }
  return {
    code: v.code as string,
    repository: (v.repository as string).trim(),
    readme: v.readme as string,
    tests: v.tests as string,
    reflection: v.reflection as string,
  };
}
