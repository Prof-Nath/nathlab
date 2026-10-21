import { database, json } from '@/lib/server';
/** Atomic account/resource burst protection shared by Worker instances. */
export async function writeThrottle(userId: string, scope: string, limit = 60, windowSeconds = 60) {
  const now = Math.floor(Date.now() / 1000), bucket = Math.floor(now / windowSeconds) * windowSeconds;
  const db = database();
  const result = await db.prepare(`INSERT INTO request_limits(user_id,scope,bucket,requests) VALUES(?,?,?,1)
    ON CONFLICT(user_id,scope,bucket) DO UPDATE SET requests=requests+1 WHERE requests<? RETURNING requests`)
    .bind(userId, scope, bucket, limit).first();
  await db.prepare('DELETE FROM request_limits WHERE bucket<?').bind(now - 86400).run();
  if (result) return null;
  const response = json({ error: 'Too many attempts in a short time. Your saved work is unchanged; wait briefly and try again.' }, 429);
  response.headers.set('Retry-After', String(Math.max(1, bucket + windowSeconds - now)));
  return response;
}
