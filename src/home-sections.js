// Selectors are fixed in code; persisted content never becomes CSS selectors.
export const visualTargets = {
  'hero-title': '.hero-content h1', 'hero-lead': '.hero-content .lead', 'hero-actions': '.hero-cta', 'hero-note': '.hero-note',
  'showcase-heading': '.showcase-head', 'showcase-content': '.showcase-stage, .showcase-list, .showcase-empty', 'showcase-detail': '.showcase-detail',
  'services-intro': '.services-grid > div', 'services-list': '.service-list',
  'guide-intro': '.demo-intro', 'guide-content': '.needs-guide',
  'faq-heading': '.faq-grid > div:first-child', 'faq-content': '.faq-list',
  'footer-content': '.footer-main', 'footer-rail': '.footer-rail', 'navigation': '.site-nav',
};
export function validHomeVisual(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every((id) => {
    const devices = value[id];
    return Object.hasOwn(visualTargets, id) && devices && typeof devices === 'object' && !Array.isArray(devices) && Object.keys(devices).every((device) => {
      const box = devices[device];
      return ['desktop', 'mobile'].includes(device) && exact(box, ['x', 'y', 'width']) && Number.isInteger(box.x) && box.x >= -100 && box.x <= 100 && Number.isInteger(box.y) && box.y >= -1000 && box.y <= 1000 && Number.isInteger(box.width) && box.width >= 20 && box.width <= 100;
    });
  });
}
export function visualCss(value) {
  if (!validHomeVisual(value)) return '';
  return ['desktop', 'mobile'].map((device) => {
    const rules = Object.entries(value).flatMap(([id, devices]) => {
      const box = devices[device];
      return box ? [`${visualTargets[id]} { position: relative; left: ${box.x}%; top: ${box.y}px; width: ${box.width}%; max-width: ${box.width}%; }`] : [];
    }).join('\n');
    return `@media (${device === 'mobile' ? 'max' : 'min'}-width: ${device === 'mobile' ? '48rem' : '48.001rem'}) { ${rules} }`;
  }).join('\n');
}

// Optional additive homepage blocks. Legacy content stays untouched when absent.
export const sectionDefaults = () => ({ id: crypto.randomUUID(), idText: { title: '', body: '' }, enText: { title: '', body: '' }, align: 'left', width: 'normal', tone: 'light', visible: true });

export const builtInSections = ['hero', 'showcase', 'services', 'guide', 'faq'];

export function defaultHomeLayout(sections = []) {
  return [...builtInSections.map((id) => ({ id, visible: true })), ...sections.map((section) => ({ id: `text:${section.id}`, visible: section.visible }))];
}

export function validHomeLayout(layout, sections = []) {
  const expected = defaultHomeLayout(sections).map((item) => item.id);
  return Array.isArray(layout) && layout.length === expected.length && layout.every((item) =>
    exact(item, ['id', 'visible']) && expected.includes(item.id) && typeof item.visible === 'boolean'
  ) && new Set(layout.map((item) => item.id)).size === expected.length;
}

const exact = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
export function validHomeSections(sections) {
  if (!Array.isArray(sections) || sections.length > 30) return false;
  const ids = new Set();
  return sections.every((section) => {
    if (!exact(section, ['id', 'idText', 'enText', 'align', 'width', 'tone', 'visible']) || typeof section.id !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(section.id) || ids.has(section.id)) return false;
    ids.add(section.id);
    return ['idText', 'enText'].every((key) => exact(section[key], ['title', 'body']) && typeof section[key].title === 'string' && section[key].title.length <= 200 && typeof section[key].body === 'string' && section[key].body.length <= 2000)
      && ['left', 'center', 'right'].includes(section.align) && ['narrow', 'normal', 'wide'].includes(section.width)
      && ['light', 'dark'].includes(section.tone) && typeof section.visible === 'boolean';
  });
}
