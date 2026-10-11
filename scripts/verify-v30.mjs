import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dailyMotivation } from '../lib/learning/daily-motivation.ts';
import { relatedApps } from '../lib/site-config.ts';

const baseline = { today: '2026-10-11', todayXP: 0, currentStreak: 0, lastDay: null };
const first = dailyMotivation(baseline);
assert.equal(first, dailyMotivation(baseline), 'Daily text must remain stable on the same day');
assert.notEqual(first, dailyMotivation({ ...baseline, today: '2026-10-12' }));
assert.match(dailyMotivation({ ...baseline, lastDay: '2026-10-08' }), /return|pause|Welcome/i);
assert.match(dailyMotivation({ ...baseline, todayXP: 50, currentStreak: 8 }), /practice|Progress|habit/i);
assert.doesNotMatch(first, /streak|project completed|certificate/i);

const url = new URL(relatedApps.opportunityChecker);
assert.equal(url.origin, 'https://opportunity-checker.prof-nath.chatgpt.site');
assert.equal(url.search, '');
assert.equal(url.hash, '');
const roadmap = JSON.parse(await readFile('lib/learning/python-roadmap.json', 'utf8'));
const phases = new Set(roadmap.phases.map(p => p.id));
assert.equal(roadmap.modules.length, 26);
assert.equal(new Set(roadmap.modules.map(m => m.id)).size, 26);
assert.ok(roadmap.modules.every(m => phases.has(m.phase)));
console.log('V30 checks passed: stable and honest daily messages, verified data-free referral, 26 modules grouped into known stages.');
