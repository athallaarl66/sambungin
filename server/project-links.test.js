import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaults } from '../src/content.js';
import { validContent } from './app.js';

const text = { title: 'Demo', caption: 'Preview' };
const project = { id: 'sample', year: '', image: '', stack: [], idText: text, enText: text };
const accepts = (fields) => validContent({ ...defaults, showcase: [{ ...project, ...fields }] });
const link = { id: 'demo', label: 'Demo', url: 'https://example.org/work?q=1#try' };

test('accept legacy projects and ordered, removable detail links', () => {
  assert.ok(accepts({ url: link.url }));
  assert.ok(accepts({ links: [link, { id: 'docs', label: 'Docs', url: 'https://example.org/docs' }] }));
  assert.ok(accepts({ links: [] }));
  const links = Array.from({ length: 12 }, (_, i) => ({ ...link, id: `link-${i}` }));
  assert.ok(accepts({ links }));
  assert.ok(!accepts({ links: [...links, link] }));
});

test('reject unsafe destinations and malformed link lists', () => {
  for (const url of ['javascript:alert(1)', '//example.com', 'https://', 'http://[', 'https://user@example.org', 'https://example.org/a b', 'https://a/' + 'x'.repeat(500)]) {
    assert.ok(!accepts({ links: [{ ...link, url }] }), url);
    assert.ok(!accepts({ url }), url);
  }
  for (const links of [null, {}, [null], [link, link], ...[{label:'  '}, {label:'a'.repeat(61)}, {id:''}, {url:''}, {extra:1}].map(fields => [{...link, ...fields}])]) {
    assert.ok(!accepts({ links }));
  }
});
