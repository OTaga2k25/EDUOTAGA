import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = fileURLToPath(new URL('../apps/web/', import.meta.url));
const pub = resolve(web, 'public');
const labRoot = resolve(pub, 'experiments');
const read = name => JSON.parse(readFileSync(resolve(web, 'data', name + '.json'), 'utf8'));
const experiments = read('experiments'), categories = read('categories'), subjects = read('subjects'), videos = read('videos');
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
function unique(items, field) {
  assert.equal(new Set(items.map(item => item[field])).size, items.length, 'duplicate ' + field);
  assert.ok(items.every(item => nonempty(item[field])), 'empty ' + field);
}
function inside(root, file) {
  const rel = relative(root, file);
  return rel !== '..' && !rel.startsWith('../') && !rel.startsWith('..\\') && !isAbsolute(rel);
}
function fileExists(root, file) {
  assert.ok(inside(root, file), 'unsafe path: ' + file);
  assert.ok(statSync(file).isFile(), 'not a file: ' + file);
}
test('catalog IDs, category and subject relationships', () => {
  assert.ok(experiments.length > 0);
  unique(experiments, 'id'); unique(experiments, 'slug'); unique(categories, 'id'); unique(subjects, 'id'); unique(subjects, 'slug'); unique(videos, 'id');
  for (const subject of subjects) assert.ok(categories.some(c => c.id === subject.categoryId), subject.id);
  for (const video of videos) assert.ok(experiments.some(e => e.id === video.experimentId), video.id);
});
for (const e of experiments) {
  test('catalog and quiz: ' + e.slug, () => {
    const subject = subjects.find(s => s.id === e.subjectId);
    assert.ok(subject && subject.categoryId === e.categoryId, 'subject/category mismatch');
    for (const key of ['title', 'summary', 'theory', 'observation', 'simulationEntry']) assert.ok(nonempty(e[key]), key);
    assert.ok(['beginner', 'intermediate', 'advanced'].includes(e.difficulty));
    assert.ok(Array.isArray(e.procedure) && e.procedure.length > 0);
    for (const [i, p] of e.procedure.entries()) {
      assert.equal(p.order, i + 1); assert.ok(nonempty(p.title) && nonempty(p.description));
    }
    assert.ok(Array.isArray(e.quiz) && e.quiz.length > 0, 'missing quiz');
    unique(e.quiz, 'id');
    for (const q of e.quiz) {
      assert.ok(nonempty(q.question) && nonempty(q.explanation), q.id);
      assert.ok(Array.isArray(q.options) && q.options.length >= 2);
      unique(q.options, 'id');
      assert.ok(q.options.every(o => nonempty(o.text)));
      assert.ok(q.options.some(o => o.id === q.correctOptionId), 'invalid correct option: ' + q.id);
    }
    for (const id of e.videoIds) assert.ok(videos.some(v => v.id === id && v.experimentId === e.id), id);
  });
  test('simulation and local entry assets: ' + e.slug, () => {
    const folder = resolve(labRoot, e.categoryId, e.slug);
    assert.ok(inside(labRoot, folder));
    const entry = resolve(folder, e.simulationEntry);
    fileExists(folder, entry);
    const html = readFileSync(entry, 'utf8');
    assert.ok(/<html\b/i.test(html) && /<body\b/i.test(html), 'missing HTML document');
    assert.ok(/href=["']https:\/\/otaga\.in\/?["']/i.test(html), 'missing OTAGA company link');
    // Check directly referenced local scripts, styles and images, not remote
    // CDN availability, dynamic JS imports or CSS url() dependencies.
    for (const match of html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
      const url = match[1];
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url)) continue;
      const asset = decodeURIComponent(url.split(/[?#]/)[0]);
      if (!asset) continue;
      fileExists(pub, asset.startsWith('/') ? resolve(pub, '.' + asset) : resolve(dirname(entry), asset));
    }
    for (const download of e.downloads) fileExists(folder, resolve(folder, download.path));
    if (e.thumbnailPath) fileExists(folder, resolve(folder, e.thumbnailPath));
  });
}
