import assert from 'node:assert/strict';
import { visualCss, visualSelector } from '../src/home-sections.js';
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
const navCss = visualCss({ navigation: { desktop: { x: -10, y: 12, width: 80 } } });
assert.ok(navCss.includes('position: sticky; top: 0; translate: -10vw 12px;'), 'offset navigation without moving its sticky anchor');
for (const value of [null, { evil: { desktop: { x: 0, y: 0, width: 100 } } }, { 'hero-title': { desktop: { x: '0', y: 0, width: 100 } } }, { 'hero-title': { desktop: { x: 101, y: 0, width: 100 } } }, { 'hero-title': { desktop: { x: 0, y: 0, width: 101 } } }, { 'hero-title': { desktop: { x: 0, y: 0, width: 50, extra: 1 } } }]) {
  assert.equal(validContent({ ...content, homeVisual: value }), false, 'reject invalid visual layout');
}
content.homeVisual = { 'text:abc-123:title': { mobile: { x: 10, y: 5, width: 80 } } };
assert.equal(validContent(content), true, 'visual layout of custom text');
content.homeVisual = { 'text:abc-123"] body:title': { mobile: { x: 10, y: 5, width: 80 } } };
assert.equal(validContent(content), false, 'reject injected selectors');
assert.equal(validContent({ ...content, homeVisual: { 'services-title': { desktop: { x: 10, y: 0, width: 80 } } } }), true, 'individual existing element');
assert.equal(validContent({ ...content, homeVisual: { 'services-title': { desktop: { x: 0, y: 0, width: 80, minHeight: 120 } } } }), true, 'minimum height');
assert.equal(validContent({ ...content, homeVisual: { 'services-title': { desktop: { x: 0, y: 0, width: 80, minHeight: 1001 } } } }), false, 'reject excessive height');
const element = { id: 'element-1', type: 'button', idText: 'Tombol', enText: 'Button', url: '#faq' };
content.homeVisual = { 'element:element-1': { desktop: { x: 0, y: 0, width: 80 } } };
content.homeSections = [{ ...block, elements: [element] }];
assert.equal(validContent(content), true, 'custom element accepted');
for (const bad of [{...element, url: 'javascript:alert(1)'}, {...element, type: 'image', url: 'https://evil.test/a.png'}, {...element, id: 'x"] body'}]) {
  assert.equal(validContent({ ...content, homeSections: [{...block, elements: [bad]}] }), false);
}
assert.equal(validContent({ ...content, homeSections: [{...block, elements: [{...element, type: 'image', url: '/uploads/' + 'a'.repeat(64) + '.png'}]}] }), true);
// An editable block body must not style or select its child text widgets.
assert.ok(visualSelector('text:abc-123:body').includes(':not([data-home-element])'));
assert.ok(validContent({ ...defaults, id: { ...defaults.id, needsTitle: 'Panduan', contactTitle: 'Kontak', projects: 'Proyek' } }));
assert.ok(!validContent({ ...defaults, en: { ...defaults.en, projects: ' ' } }));
console.log('home sections validation: PASS');
