import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
// The configuration produced by setup-local-db is local-only; never use --remote.
await readFile('.sites-runtime/local-db.json','utf8');
const query="SELECT 'profiles' AS table_name,COUNT(*) AS records FROM profiles UNION ALL SELECT 'lesson_progress',COUNT(*) FROM lesson_progress UNION ALL SELECT 'feedback_tickets',COUNT(*) FROM feedback_tickets UNION ALL SELECT 'feedback_messages',COUNT(*) FROM feedback_messages UNION ALL SELECT 'notices',COUNT(*) FROM notices;";
const r=spawnSync(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','execute','DB','--local','--config','.sites-runtime/local-db.json','--persist-to','.wrangler/state','--command',query],{stdio:'inherit'});
if(r.error)throw r.error;process.exit(r.status??1);
