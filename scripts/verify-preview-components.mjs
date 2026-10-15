import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { curriculum, sourceModule } from './load-course-source.mjs';
function load(source, modules) {
  const exports = {};
  const code = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('exports', 'require', code)(exports, path => {
    if (path === 'react/jsx-runtime') return jsx;
    if (Object.hasOwn(modules, path)) return modules[path];
    throw Error('Unexpected dependency: ' + path);
  }); return exports;
}
const jsx = await import('react/jsx-runtime');
const element = (tag = 'div') => function Stub({ children, ...props }) {
  const keep = Object.fromEntries(Object.entries(props).filter(([k]) => ['id','htmlFor','role','title','preload','src','srcLang','label','kind','className','controls','disabled','allow','loading'].includes(k) || k.startsWith('aria-')));
  return React.createElement(tag, keep, children);
};
const ui = { Button: element('button') };
let requests = 0, opened;
const hookReact = { ...React, useState: initial => [typeof initial === 'function' ? initial() : initial, () => {}] };
const dialogs = Object.fromEntries(['DialogContent','DialogHeader','DialogTitle','DialogDescription','DialogTrigger'].map(k => [k, element()]));
dialogs.Dialog = ({ children, onOpenChange }) => { opened = onOpenChange; return React.createElement('div', null, children); };
const { NathTutor } = load(await readFile('app/nath-tutor.tsx', 'utf8'), {
  react: hookReact, '@/lib/site-config': { brand: { assistant: 'Nath AI' } }, '@/lib/ai/contract': { tutorModes: ['Teacher','Coach','Assessment'] }, '@/lib/ai/policy': { actions: ['hint','debug'] }, '@/components/ui/button': ui, '@/components/ui/checkbox': { Checkbox: element('input') }, '@/components/ui/dialog': dialogs, '@/components/ui/select': Object.fromEntries(['Select','SelectTrigger','SelectValue','SelectContent','SelectItem'].map(k => [k, element()])),
});
const originalFetch = globalThis.fetch; globalThis.fetch = async () => { requests++; throw Error('Preview must not request tutor data'); };
try {
  const markup = renderToStaticMarkup(React.createElement(NathTutor, { readOnly: true, context: { skill: 'python', lessonId: 'arena-python-roster', title: 'Preview', hints: ['First conceptual hint','Second hint'] } }));
  opened(true); await Promise.resolve();
  assert.equal(requests, 0); assert.ok(markup.includes('First conceptual hint')); assert.ok(!markup.includes('Second hint'));
  assert.ok(!markup.includes('Load guidance and save question')); assert.ok(!markup.includes('Delete this conversation'));
  assert.ok(markup.includes('no questions, usage or conversations are saved'));
} finally { globalThis.fetch = originalFetch; }
const tutorProps = [];
const { Drill } = load(await readFile('app/learn/drill.tsx', 'utf8'), {
  '@/lib/learning/error-guidance':await sourceModule('lib/learning/error-guidance.ts'),
  '@/lib/learning/practice-guidance': await sourceModule('lib/learning/practice-guidance.ts'), react: React, '@/app/nath-tutor': { NathTutor: p => { tutorProps.push(p); return null; } }, '@/lib/learning/arena': { arena: [] }, 'lucide-react': Object.fromEntries(['Play','Square','CheckCheck','Download','Lightbulb'].map(k => [k, element('svg')])), '@/components/ui/button': ui, '@/components/ui/alert-dialog': Object.fromEntries(['AlertDialog','AlertDialogTrigger','AlertDialogContent','AlertDialogHeader','AlertDialogTitle','AlertDialogDescription','AlertDialogFooter','AlertDialogCancel','AlertDialogAction'].map(k => [k, element()])), '@/lib/learning/curriculum': curriculum, '@/lib/learning/python-literal': { pythonLiteral: v => JSON.stringify(v) },
});
const drillProps = { readOnly: true, index: 0, customDrill: curriculum.courseLessons[0].drill, onDirty() {}, onPassed() {}, onSave() { throw Error('No save'); } };
const drillsMarkup = renderToStaticMarkup(React.createElement('div', null, React.createElement(Drill, drillProps), React.createElement(Drill, drillProps)));
const ids = [...drillsMarkup.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length);
for (const label of drillsMarkup.matchAll(/\bfor="([^"]+)"/g)) assert.ok(ids.includes(label[1]));
assert.ok(!drillsMarkup.includes('Save draft')); assert.ok(tutorProps.every(p => p.readOnly && p.context.lessonId === curriculum.courseLessons[0].id));
const { validPublishedMetadata } = load(await readFile('lib/learning/media-validation.ts', 'utf8'), {});
const sample = { id: 'validation-only', title: 'Validation fixture, not a published lesson', placement: { kind: 'module', id: 'web-workshop-1' }, status: 'published', src: '/media/fixture.mp4', captions: [{ src: '/media/fixture.en.vtt', language: 'en', label: 'English' }], transcript: 'Original fixture narration. '.repeat(5), durationSeconds: 300, reviewedOn: '2020-01-01' };
assert.equal(validPublishedMetadata(sample), true);
assert.equal(validPublishedMetadata({ ...sample, src: undefined, youtubeId: 'abcdefghijk' }), true);
for (const patch of [{ status: 'planned' }, { src: '//evil.test/video.mp4' }, { src: '/media/../video.mp4' }, { youtubeId: 'abcdefghijk' }, { transcript: 'placeholder' }, { captions: [] }, { durationSeconds: 0 }, { durationSeconds: NaN }, { reviewedOn: '2026-02-31' }, { reviewedOn: '2099-01-01' }]) assert.equal(validPublishedMetadata({ ...sample, ...patch }), false, JSON.stringify(patch));
const { LessonVideo } = load(await readFile('app/lesson-video.tsx', 'utf8'), { react: React, '@/components/ui/button': ui });
const local = renderToStaticMarkup(React.createElement(LessonVideo, { video: sample })); assert.ok(local.includes('preload="none"')); assert.ok(local.includes('Read the full transcript')); assert.ok(local.includes('kind="captions"')); assert.ok(!local.includes('autoplay'));
const youtube = renderToStaticMarkup(React.createElement(LessonVideo, { video: { ...sample, src: undefined, youtubeId: 'abcdefghijk' } })); assert.ok(!youtube.includes('<iframe')); assert.ok(youtube.includes('Load video'));
console.log('Preview components passed: local-only hint-first tutor, correct drill context, unique editor/label IDs, no preview Save, strict hosted/YouTube metadata, captions/transcript and no initial external video load. These are component checks, not browser acceptance.');
