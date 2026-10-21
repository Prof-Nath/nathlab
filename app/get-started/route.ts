import { chatGPTSignInPath } from '@/app/chatgpt-auth';
import { database, identity, unavailable } from '@/lib/server';
import { skillById } from '@/lib/learning/catalog';

export const dynamic = 'force-dynamic';

function goTo(path: string) {
  return new Response(null, {
    status: 303,
    headers: { Location: path, 'Cache-Control': 'private, no-store' },
  });
}

// A normal document navigation works without the client router. Authentication
// remains dispatch-owned; this route only reads the current user's saved state.
export async function GET() {
  try {
    const user = await identity();
    if (!user) return goTo(chatGPTSignInPath('/get-started'));

    const db = database();
    const [state, profile] = await Promise.all([
      db.prepare('SELECT primary_skill FROM learning_state WHERE user_id = ?')
        .bind(user.userId).first<{ primary_skill: string | null }>(),
      db.prepare('SELECT name FROM profiles WHERE user_id = ?')
        .bind(user.userId).first<{ name: string }>(),
    ]);

    if (skillById(state?.primary_skill)) return goTo('/dashboard');
    return goTo(profile?.name?.trim() ? '/explore' : '/welcome');
  } catch (error) {
    return unavailable(error);
  }
}
