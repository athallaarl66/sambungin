import assert from 'node:assert/strict';
import { defaults } from '../src/content.js';
import { validContent } from './app.js';

const content = structuredClone(defaults);
assert.equal(validContent(content), true, 'legacy content');
const block = { id: 'abc-123', idText: { title: 'Judul', body: 'Isi' }, enText: { title: 'Title', body: 'Body' }, align: 'center', width: 'normal', tone: 'dark', visible: true };
content.homeSections = [block];
assert.equal(validContent(content), true, 'bilingual block');
for (const invalid of [null, [{ ...block, align: 'url(javascript:alert(1))' }], [{ ...block, visible: 'true' }], [{ ...block, extra: 1 }], [block, block], Array(31).fill(block), [{ ...block, enText: { title: 'x'.repeat(201), body: '' } }]]) {
  content.homeSections = invalid;
  assert.equal(validContent(content), false, 'reject invalid block');
}
content.homeSections = [block];
content.homeLayout = [
  { id: 'text:abc-123', visible: true }, { id: 'faq', visible: false },
  { id: 'hero', visible: true }, { id: 'guide', visible: true },
  { id: 'showcase', visible: true }, { id: 'services', visible: true },
];
assert.equal(validContent(content), true, 'reordered mixed layout');
for (const invalid of [content.homeLayout.slice(1), [...content.homeLayout, content.homeLayout[0]], content.homeLayout.map((item) => item.id === 'hero' ? { ...item, visible: 'false' } : item), content.homeLayout.map((item) => item.id === 'faq' ? { ...item, id: 'other' } : item)]) {
  assert.equal(validContent({ ...content, homeLayout: invalid }), false, 'reject invalid layout');
}
content.homeVisual = { 'hero-title': { desktop: { x: 10, y: -20, width: 80 }, mobile: { x: 0, y: 30, width: 90 } } };
assert.equal(validContent(content), true, 'visual layout');
for (const value of [null, { evil: { desktop: { x: 0, y: 0, width: 100 } } }, { 'hero-title': { desktop: { x: '0', y: 0, width: 100 } } }, { 'hero-title': { desktop: { x: 101, y: 0, width: 100 } } }, { 'hero-title': { desktop: { x: 0, y: 0, width: 101 } } }, { 'hero-title': { desktop: { x: 0, y: 0, width: 50, extra: 1 } } }]) {
  assert.equal(validContent({ ...content, homeVisual: value }), false, 'reject invalid visual layout');
}
console.log('home sections validation: PASS');
