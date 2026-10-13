import { PageFrame } from '@/app/site-shell';
import { identity, owner } from '@/lib/server';
import { OwnerPreview } from './owner-preview';
import type { PreviewSelection } from '@/lib/owner/preview-types';
export const dynamic = 'force-dynamic';

export default async function OwnerPreviewPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await identity();
  if (!owner(user)) return <PageFrame>
    <h1 className="text-3xl font-bold">Owner access required</h1>
    <p className="mt-4">Sign in with the authorized owner account to inspect curriculum and answer keys.</p>
    <a className="mt-4 inline-block text-primary underline" target="_top" href="/signin-with-chatgpt?return_to=%2Fadmin%2Fpreview">Sign in</a>
  </PageFrame>;
  const params = await searchParams;
  const initial: PreviewSelection = {};
  for (const key of ['skill', 'module', 'lesson', 'lab', 'introduction', 'media'] as const) {
    if (typeof params[key] === 'string') initial[key] = params[key];
  }
  return <OwnerPreview initial={initial} />;
}
