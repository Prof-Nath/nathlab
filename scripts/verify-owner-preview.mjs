import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { curriculum } from './load-course-source.mjs';
const require = createRequire(import.meta.url);
const { Miniflare } = createRequire(require.resolve('wrangler/package.json'))('miniflare');
const files = (await readdir('dist/server', { recursive: true })).filter(p => /\.m?js$/.test(p) && p !== 'index.js');
const mf = new Miniflare({ modulesRoot: resolve('dist/server'), modules: ['index.js', ...files].map(p => ({ type: 'ESModule', path: resolve('dist/server', p) })), compatibilityDate: '2026-05-15', compatibilityFlags: ['nodejs_compat'], d1Databases: ['DB'], cf: false });
const root = 'https://preview.test', endpoint = '/api/v1/owner/preview';
const owner = { 'oai-authenticated-user-id': 'isolated-owner', 'oai-authenticated-user-email': 'ajibolaseyi.62@gmail.com' };
const learner = { 'oai-authenticated-user-id': 'isolated-learner', 'oai-authenticated-user-email': 'learner@example.test' };
async function request(query = '', headers = owner, method = 'GET', body, origin = root) {
  const r = await mf.dispatchFetch(root + endpoint + query, { method, headers: { ...headers, ...(method === 'POST' ? { Origin: origin, 'Content-Type': 'application/json' } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: r.status, data: await r.json(), cache: r.headers.get('cache-control') };
}
try {
  const db = await mf.getD1Database('DB');
  for (const file of (await readdir('drizzle')).filter(f => f.endsWith('.sql')).sort()) for (const sql of (await readFile('drizzle/' + file, 'utf8')).split('--> statement-breakpoint').map(s => s.trim()).filter(Boolean)) await db.prepare(sql).run();
  // Seed independent learner/owner records, then compare every table's actual rows.
  await db.prepare('INSERT INTO profiles(user_id,email,name,created_at,updated_at) VALUES(?,?,?,?,?)').bind('isolated-learner', 'learner@example.test', 'Ada', '2026-10-13', '2026-10-13').run();
  await db.prepare('INSERT INTO learning_state(user_id,primary_skill,updated_at) VALUES(?,?,?)').bind('isolated-owner', 'python', '2026-10-13').run();
  await db.prepare('INSERT INTO lesson_progress(user_id,lesson_id,draft,revision,updated_at) VALUES(?,?,?,?,?)').bind('isolated-learner', 'python-start-hello', 'private draft', 3, '2026-10-13').run();
  await db.prepare('INSERT INTO learning_rewards(user_id,activity_id,points,created_at) VALUES(?,?,?,?)').bind('isolated-owner', 'preserved-earned-reward', 25, '2026-10-13').run();
  const tables = (await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").all()).results.map(r => r.name);
  async function snapshot() {
    const out = {};
    for (const table of tables) out[table] = (await db.prepare(`SELECT * FROM "${table}"`).all()).results.map(r => JSON.stringify(r)).sort();
    return out;
  }
  const before = await snapshot();
  for (const identity of [{}, learner, { ...learner, isOwner: 'true', role: 'owner' }]) {
    const denied = await request('', identity); assert.equal(denied.status, 403); assert.deepEqual(Object.keys(denied.data), ['error']);
    assert.equal((await request('', identity, 'POST', { lab: 'lab-cyber-auth', artifact: {} })).status, 403);
  }
  const { data: inventory, cache } = await request();
  assert.match(cache, /private, no-store/);
  assert.deepEqual(inventory.tracks.map(t => t.id), ['python', 'cybersecurity', 'ai', 'web', 'design']);
  assert.deepEqual(inventory.tracks.map(t => t.moduleCount), [26, 16, 17, 16, 16]);
  assert.equal(inventory.labs.length, 9); assert.equal(inventory.introductions.length, 10);
  assert.deepEqual(inventory.media, { published: 0, planned: 30 });
  let inspectedLessons = 0, inspectedWorkshops = 0;
  for (const track of inventory.tracks) for (const module of track.modules) {
    const query = '?skill=' + track.id + '&module=' + module.id;
    const { status, data } = await request(query); assert.equal(status, 200, module.id);
    if (track.id === 'python') {
      const actual = curriculum.modules.find(m => m.id === module.id);
      assert.equal(module.lessonCount, actual.lessons.length);
      assert.equal(data.module.project.brief, actual.lessons.find(l => l.id === actual.projectLessonId)?.content.assignment || '');
      for (const lesson of data.module.lessons) {
        const preview = await request(query + '&lesson=' + lesson.id);
        assert.equal(preview.status, 200); assert.equal(preview.data.lesson.id, lesson.id);
        assert.ok(preview.data.lesson.drill.cases.length); inspectedLessons++;
      }
    } else {
      assert.equal(data.module.skillId, track.id); assert.equal(module.lessonCount, 1);
      assert.equal(module.sectionCount, data.module.sections.length);
      assert.ok(data.module.guided.length && data.module.project.rubric.length);
      assert.ok(data.module.checks.every(c => Number.isInteger(c.correct) && c.explanation)); inspectedWorkshops++;
    }
  }
  assert.equal(inspectedLessons, 83); assert.equal(inspectedWorkshops, 65);
  for (const intro of inventory.introductions) {
    const { data } = await request('?introduction=' + intro.id);
    assert.equal(data.kind, 'introduction'); assert.equal(data.pathAvailable, ['python', 'cybersecurity', 'ai', 'web', 'design'].includes(intro.id));
    assert.ok(data.introduction.question && data.introduction.answer);
  }
  for (const lab of inventory.labs) {
    const { data } = await request('?lab=' + lab.id); assert.equal(data.lab.id, lab.id);
    const result = await request('', owner, 'POST', { lab: lab.id, artifact: { kind: 'lab-artifact', version: 1, artifact: '', analysis: '', nextStep: '', sampleOutput: '', selections: [] } });
    assert.equal(result.status, 200); assert.equal(result.data.saved, false); assert.equal(result.data.passed, false); assert.ok(result.data.checks.some(c => !c.passed));
  }
  const valid = { kind: 'lab-artifact', version: 1, artifact: 'A'.repeat(130), analysis: 'B'.repeat(90), nextStep: 'C'.repeat(90), sampleOutput: '', selections: ['e2', 'e3', 'e4'] };
  assert.equal((await request('', owner, 'POST', { lab: 'lab-cyber-auth', artifact: valid })).data.passed, true);
  assert.equal((await request('', owner, 'POST', { lab: 'lab-cyber-auth', artifact: valid }, 'https://evil.test')).status, 403);
  assert.equal((await request('', owner, 'POST', { lab: 'unknown', artifact: valid })).status, 404);
  assert.equal((await request('', owner, 'POST', { lab: 'lab-cyber-auth', artifact: { ...valid, artifact: 'A'.repeat(6001) } })).status, 400);
  assert.equal((await request('', owner, 'POST', { lab: 'lab-cyber-auth', artifact: { ...valid, artifact: 'A'.repeat(30001) } })).status, 400);
  assert.equal((await request('', owner, 'POST', null)).status, 400);
  assert.equal((await request('?skill=web&module=ai-workshop-1')).status, 404);
  assert.equal((await request('?skill=python&module=python-start&lesson=python-text-3-slices')).status, 404);
  assert.equal((await request('?skill=sql&module=sql-1')).status, 404);
  assert.equal((await request('?lab=lab-cyber-auth&skill=python')).status, 400);
  const media = await request('?media=1'); assert.equal(media.data.media.length, 30); assert.ok(media.data.media.every(v => v.status === 'planned'));
  const publicMedia = await mf.dispatchFetch(root + '/api/v1/media'); assert.deepEqual((await publicMedia.json()).videos, []);
  for (const identity of [{}, learner]) {
    const r = await mf.dispatchFetch(root + '/admin/preview?skill=ai', { headers: identity });
    assert.equal(r.status, 200); const html = await r.text(); assert.ok(html.includes('Owner access required')); assert.ok(!html.includes('Inspect every learning path'));
  }
  const ownerPage = await mf.dispatchFetch(root + '/admin/preview?skill=ai', { headers: owner }); assert.equal(ownerPage.status, 200); assert.ok((await ownerPage.text()).includes('Inspect every learning path'));
  assert.deepEqual(await snapshot(), before, 'Preview reads, rule checks and page renders must not change any account/learning/evidence/tutor/billing rows');
  console.log(`Owner Preview passed: server owner checks, 83 lessons, 65 workshops, nine labs, ten introductions, honest media status, cross-path/forged-selection rejection and unchanged rows in ${tables.length} isolated tables.`);
} finally { await mf.dispose(); }
