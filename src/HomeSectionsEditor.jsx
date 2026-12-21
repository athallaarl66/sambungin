import React, { useEffect, useRef, useState } from 'react';
import { extraCopy, defaultHomeLayout, sectionDefaults, visualTargets, visualSelector } from './home-sections.js';

import { validDestination } from './project-links.js';
import { labels } from './content.js';

const names = { hero: 'Hero', showcase: 'Showcase', services: 'Layanan', guide: 'Panduan', faq: 'FAQ' };

const fields = {
  'hero-title': ['Judul utama', 'heroTitle', 200], 'hero-lead': ['Deskripsi utama', 'heroLead'],
  'hero-actions': ['Grup tombol'], 'hero-note': ['Catatan kontak', 'ctaNote'],
  'hero-primary': ['Tombol kontak', 'cta'], 'hero-secondary': ['Tautan showcase', 'explore'],
  'showcase-heading': ['Judul showcase', 'projects'], 'showcase-content': ['Daftar proyek'], 'showcase-detail': ['Ringkasan proyek'],
  'services-intro': ['Pengantar layanan'], 'services-title': ['Judul layanan', 'servicesTitle', 200],
  'services-description': ['Deskripsi layanan', 'servicesIntro'], 'services-list': ['Daftar layanan'],
  'guide-intro': ['Pengantar panduan'], 'guide-title': ['Judul panduan', 'needsTitle'],
  'guide-description': ['Deskripsi panduan', 'needsIntro'], 'guide-content': ['Pilihan kebutuhan'],
  'faq-heading': ['Pengantar FAQ'], 'faq-title': ['Judul FAQ', 'faqTitle', 120], 'faq-content': ['Daftar FAQ'],
  'contact-title': ['Judul kontak', 'contactTitle'], 'contact-description': ['Deskripsi kontak', 'contactText'],
  'contact-button': ['Tombol kontak bawah', 'cta'], 'footer-content': ['Kontak'], 'footer-rail': ['Identitas studio'], navigation: ['Navigasi'],
};
const widgets = { text: 'Teks', button: 'Tombol', image: 'Gambar' };
const first = { hero: 'hero-title', showcase: 'showcase-heading', services: 'services-title', guide: 'guide-title', faq: 'faq-title' };
const dimensions = [['x', 'Horizontal (%)', -100, 100], ['y', 'Vertikal (px)', -1000, 1000], ['width', 'Lebar (%)', 20, 100], ['minHeight', 'Tinggi min. (px)', 0, 1000]];
const emptyBox = { x: 0, y: 0, width: 100 };

function Dimension({ value, min, max, onChange }) {
  const [draft, setDraft] = useState(null);
  return <input type="number" min={min} max={max} value={draft ?? value}
    onChange={(event) => {
      const input = event.target;
      setDraft(input.value);
      if (input.value && input.validity.valid) onChange(input.valueAsNumber);
    }}
    onBlur={() => {
      if (draft) onChange(Math.max(min, Math.min(max, Math.round(Number(draft)))));
      setDraft(null);
    }} />;
}

export default function HomeSectionsEditor({ data, language, update, chooseImage, busy, openPanel }) {
  const frame = useRef(null);
  const dragged = useRef(null);
  const viewport = useRef(null);
  const inspector = useRef(null);
  const [panel, setPanel] = useState('layers');
  const [device, setDevice] = useState(() => window.innerWidth < 960 ? 'mobile' : 'desktop');
  useEffect(() => {
    const media = window.matchMedia('(max-width: 60rem)');
    const adapt = () => setDevice(media.matches ? 'mobile' : 'desktop');
    media.addEventListener('change', adapt);
    return () => media.removeEventListener('change', adapt);
  }, []);
  const [scale, setScale] = useState(1);
  const [warning, setWarning] = useState('');
  const frameWidth = device === 'desktop' ? 1200 : 375;
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / frameWidth) || 1));
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, [frameWidth]);
  function select(id, reveal = true) {
    setSelected(id);
    setPanel('edit');
    if (inspector.current) inspector.current.scrollTop = 0;
    if (reveal) requestAnimationFrame(() => requestAnimationFrame(() => {
      const doc = frame.current?.contentDocument;
      const node = doc?.querySelector(visualSelector(id)) || (id.startsWith('text:') && doc?.querySelector(`[data-home-block="${id.split(':')[1]}"]`));
      if (node) frame.current.contentWindow.scrollBy({ top: node.getBoundingClientRect().top - 100, behavior: 'instant' });
    }));
  }
  const [selected, setSelected] = useState('hero-title');
  const [frameVersion, setFrameVersion] = useState(0);
  const visualRef = useRef(data.homeVisual || {});
  visualRef.current = data.homeVisual || {};
  const setBox = (id, next) => update((draft) => {
    draft.homeVisual ||= {};
    draft.homeVisual[id] ||= {};
    if (next) draft.homeVisual[id][device] = next;
    else {
      delete draft.homeVisual[id][device];
      if (!Object.keys(draft.homeVisual[id]).length) delete draft.homeVisual[id];
    }
  });
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    let drag = null;
    const target = (node) => {
      const element = node.closest?.('[data-home-element]');
      if (element) return [`element:${element.dataset.homeElement}`, '[data-home-element]'];
      const text = node.closest?.('[data-home-block] h2, [data-home-block] p');
      if (text) return [`text:${text.closest('[data-home-block]').dataset.homeBlock}:${text.tagName === 'H2' ? 'title' : 'body'}`, text.tagName.toLowerCase()];
      const matches = Object.entries(visualTargets).map(([id, selector]) => [id, selector, node.closest?.(selector)]).filter(([, , element]) => element);
      return matches.sort((a, b) => a[2] === b[2] ? 0 : a[2].contains(b[2]) ? 1 : -1)[0];
    };
    const down = (event) => {
      const entry = target(event.target);
      if (busy || !entry || event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      const [id] = entry;
      const element = event.target.closest(entry[1]);
      select(id, false);
      if (event.isTrusted) element.setPointerCapture(event.pointerId);
      const parentWidth = element.parentElement.getBoundingClientRect().width || 1;
      const width = Math.round(100 * element.getBoundingClientRect().width / parentWidth);
      const box = visualRef.current[id]?.[device] || { x: 0, y: 0, width: Math.max(20, Math.min(100, width)) };
      drag = { id, pointer: event.pointerId, original: visualRef.current[id]?.[device], x: event.clientX, y: event.clientY, box, parentWidth };
    };
    const movePointer = (event) => {
      if (!drag || drag.pointer !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;
      drag.moved = true;
      const clamp = (n, min, max) => Math.max(min, Math.min(max, Math.round(n)));
      setBox(drag.id, { ...drag.box, x: clamp(drag.box.x + (event.clientX - drag.x) / drag.parentWidth * 100, -100, 100), y: clamp(drag.box.y + event.clientY - drag.y, -1000, 1000) });
    };
    const up = (event) => { if (drag?.pointer === event.pointerId) drag = null; };
    const cancel = (event) => {
      if (drag?.pointer !== event.pointerId) return;
      if (drag.moved) setBox(drag.id, drag.original);
      drag = null;
    };
    const click = (event) => { if (event.target.closest('a, button')) { event.preventDefault(); event.stopPropagation(); } };
    doc.addEventListener('pointerdown', down, true);
    doc.addEventListener('pointermove', movePointer, true);
    doc.addEventListener('pointerup', up, true);
    doc.addEventListener('pointercancel', cancel, true);
    doc.addEventListener('click', click, true);
    return () => { doc.removeEventListener('pointerdown', down, true); doc.removeEventListener('pointermove', movePointer, true); doc.removeEventListener('pointerup', up, true); doc.removeEventListener('pointercancel', cancel, true); doc.removeEventListener('click', click, true); };
  }, [device, frameVersion, busy]);
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    const style = doc.createElement('style');
    const selector = visualSelector(selected);
    style.textContent = selector ? `${selector} { outline: 3px solid var(--focus, var(--accent)) !important; outline-offset: 2px; cursor: move; touch-action: none; }` : '';
    doc.head.appendChild(style);
    return () => style.remove();
  }, [selected, frameVersion]);
  const sections = data.homeSections || [];
  const layout = data.homeLayout || defaultHomeLayout(sections);
  const locale = `${language}Text`;
  const section = sections.find((item) => selected.startsWith(`text:${item.id}:`) || item.elements?.some((e) => selected === `element:${e.id}`));
  const elements = section?.elements || [];
  const elementIndex = elements.findIndex((item) => `element:${item.id}` === selected);
  const element = elements[elementIndex];
  const [title, field, limit = 2000] = fields[selected] || [];
  const box = data.homeVisual?.[selected]?.[device] || emptyBox;
  const caption = (block) => block[locale].title || `Blok ${sections.indexOf(block) + 1}`;
  const sendPreview = () => {
    const draft = structuredClone(data);
    // A partially typed URL must not hide every block in the preview.
    for (const block of draft.homeSections || []) {
      for (const entry of block.elements || []) {
        if (entry.type === 'button' && !validDestination(entry.url) && !/^#[a-zA-Z0-9_-]+$/.test(entry.url)) entry.url = '';
      }
    }
    frame.current?.contentWindow?.postMessage({ type: 'sambung-preview', data: draft, language }, window.location.origin);
  };
  useEffect(() => {
    const ready = (event) => {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow && event.data?.type === 'sambung-ready') sendPreview();
    };
    window.addEventListener('message', ready);
    sendPreview();
    return () => window.removeEventListener('message', ready);
  }, [data, language, frameVersion]);
  useEffect(() => {
    const check = setTimeout(() => {
      const doc = frame.current?.contentDocument;
      const node = doc?.querySelector(visualSelector(selected));
      if (!node) return setWarning('Elemen belum tampil. Periksa isi dan visibilitas bagian.');
      const rect = node.getBoundingClientRect();
      const overlaps = [...node.parentElement.children].some((sibling) => {
        if (sibling === node) return false;
        const other = sibling.getBoundingClientRect();
        return Math.min(rect.right, other.right) > Math.max(rect.left, other.left) + 1 && Math.min(rect.bottom, other.bottom) > Math.max(rect.top, other.top) + 1;
      });
      setWarning(rect.left < -1 || rect.right > doc.documentElement.clientWidth + 1 ? 'Elemen keluar dari layar. Kurangi posisi atau lebarnya.' : overlaps ? 'Elemen bertumpuk. Sesuaikan posisi atau ukuran.' : '');
    }, 180);
    return () => clearTimeout(check);
  }, [data, selected, frameVersion, device, language, scale]);
  const change = (fn) => update((next) => {
    next.homeSections ||= [];
    next.homeLayout ||= defaultHomeLayout(next.homeSections);
    fn(next);
  });
  const editBlock = (fn) => change((next) => fn(next.homeSections.find((entry) => entry.id === section.id), next));
  const move = (from, to) => change((next) => { next.homeLayout.splice(to, 0, next.homeLayout.splice(from, 1)[0]); });
  function addSection() {
    const block = sectionDefaults();
    change((next) => {
      next.homeSections.push(block);
      next.homeLayout.push({ id: `text:${block.id}`, visible: true });
    });
    select(`text:${block.id}:title`);
  }
  function removeBlock(block) {
    if (!window.confirm('Hapus blok beserta semua elemennya?')) return;
    change((next) => {
      next.homeSections = next.homeSections.filter((entry) => entry.id !== block.id);
      next.homeLayout = next.homeLayout.filter((entry) => entry.id !== `text:${block.id}`);
      for (const key of [`text:${block.id}:title`, `text:${block.id}:body`, ...(block.elements || []).map((entry) => `element:${entry.id}`)]) delete next.homeVisual?.[key];
    });
    if (section === block) setSelected('hero-title');
  }
  function addElement(type) {
    const id = crypto.randomUUID();
    editBlock((block) => {
      block.elements ||= [];
      block.elements.push({ id, type, idText: type === 'image' ? '' : 'Teks baru', enText: type === 'image' ? '' : 'New text', url: '' });
    });
    select(`element:${id}`);
  }
  const editElement = (key, value) => editBlock((block) => { block.elements[elementIndex][key] = value; });
  function shiftElement(delta) {
    editBlock((block) => block.elements.splice(elementIndex + delta, 0, ...block.elements.splice(elementIndex, 1)));
  }
  return <section className="builder" aria-label="Editor halaman depan">
    <div className="builder-side" ref={inspector}>
      <div className="cms-tools builder-tabs">
        <button type="button" aria-pressed={panel === 'layers'} onClick={() => setPanel('layers')}>Susunan</button>
        <button type="button" aria-pressed={panel === 'edit'} onClick={() => setPanel('edit')}>Properti</button>
      </div>
      {panel === 'layers' ? <>
        <p className="cms-hint">Seret nama bagian atau gunakan Naik dan Turun. Urutan berlaku untuk kedua bahasa.</p>
        {layout.map((item, index) => {
          const block = sections.find((entry) => `text:${entry.id}` === item.id);
          const label = block ? caption(block) : names[item.id];
          return <div className="builder-layer" key={item.id}
            onDragOver={(event) => { if (dragged.current !== null) event.preventDefault(); }}
            onDrop={(event) => { event.preventDefault(); if (dragged.current !== null && dragged.current !== index) move(dragged.current, index); dragged.current = null; }}>
            <button type="button" draggable={!busy} className="layer-name"
              onDragStart={(event) => { dragged.current = index; event.dataTransfer.setData('text/plain', item.id); }} onDragEnd={() => { dragged.current = null; }}
              onClick={() => select(block ? `${item.id}:title` : first[item.id])}>{label}</button>
            <label><input type="checkbox" checked={item.visible} aria-label={`Tampilkan ${label}`} onChange={(event) => {
              const visible = event.target.checked;
              change((next) => {
                next.homeLayout[index].visible = visible;
                if (block) next.homeSections.find((entry) => entry.id === block.id).visible = visible;
              });
            }} />{item.visible ? 'Tampil' : 'Tersembunyi'}</label>
            <div className="cms-tools">
              <button type="button" disabled={!index} aria-label={`Naikkan ${label}`} onClick={() => move(index, index - 1)}>Naik</button>
              <button type="button" disabled={index === layout.length - 1} aria-label={`Turunkan ${label}`} onClick={() => move(index, index + 1)}>Turun</button>
              {block && <button type="button" onClick={() => removeBlock(block)}>Hapus blok</button>}
            </div>
          </div>;
        })}
        <button type="button" className="builder-add" disabled={sections.length >= 30} onClick={addSection}>Tambah blok teks</button>
      </> : <>
        <label className="cms-field"><span>Elemen terpilih</span>
          <select className="cms-select" value={selected} onChange={(event) => select(event.target.value)}>
            {Object.keys(visualTargets).map((id) => <option key={id} value={id}>{fields[id][0]}</option>)}
            {sections.map((block) => <optgroup label={caption(block)} key={block.id}>
              <option value={`text:${block.id}:title`}>Judul blok</option><option value={`text:${block.id}:body`}>Isi blok</option>
              {block.elements?.map((entry, index) => <option value={`element:${entry.id}`} key={entry.id}>{widgets[entry.type]} {index + 1} · {entry[locale].slice(0, 25)}</option>)}
            </optgroup>)}
          </select>
        </label>
        {field && <label className="cms-field"><span>{title} ({language.toUpperCase()})</span>
          <textarea maxLength={limit} value={data[language][field] ?? labels[language][field] ?? ''} onBlur={() => {
            if (extraCopy.includes(field) && data[language][field]?.trim() === '') update((next) => { delete next[language][field]; });
          }} onChange={(event) => {
            const value = event.target.value;
            update((next) => { next[language][field] = value; });
          }} />
          {extraCopy.includes(field) && <small className="cms-hint">Kosongkan untuk memakai teks awal.</small>}
        </label>}
        {['showcase', 'services', 'faq'].map((key) => selected.startsWith(`${key}-`) && <button key={key} type="button" onClick={() => openPanel(key)}>Kelola {names[key]}</button>)}
        {section && <>
          {element ? <>
            <label className="cms-field"><span>{element.type === 'image' ? 'Teks alternatif' : 'Teks'} ({language.toUpperCase()})</span>
              <textarea value={element[locale]} maxLength={2000} onChange={(event) => editElement(locale, event.target.value)} />
            </label>
            {element.type === 'button' && <label className="cms-field"><span>URL tujuan</span><input value={element.url} placeholder="https:// atau #bagian" maxLength={500} onChange={(event) => editElement('url', event.target.value)} /></label>}
            {element.type === 'image' && <label className="cms-field"><span>Unggah gambar (maks. 5 MB)</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => chooseImage(event, element.id, 'home-element')} /></label>}
            <div className="cms-tools">
              <button type="button" disabled={!elementIndex} onClick={() => shiftElement(-1)}>Naik</button>
              <button type="button" disabled={elementIndex === elements.length - 1} onClick={() => shiftElement(1)}>Turun</button>
              <button type="button" onClick={() => {
                if (!window.confirm('Hapus elemen ini?')) return;
                editBlock((block, next) => { block.elements.splice(elementIndex, 1); delete next.homeVisual?.[selected]; });
                select(`text:${section.id}:title`);
              }}>Hapus elemen</button>
            </div>
          </> : <>
            {['title', 'body'].map((key) => <label className="cms-field" key={key}><span>{key === 'title' ? 'Judul' : 'Isi'} ({language.toUpperCase()})</span>
              <textarea value={section[locale][key]} maxLength={key === 'title' ? 200 : 2000} onChange={(event) => {
                const value = event.target.value;
                editBlock((block) => { block[locale][key] = value; });
              }} />
            </label>)}
            {[["align", 'Perataan', ['left', 'center', 'right']], ['width', 'Lebar blok', ['narrow', 'normal', 'wide']], ['tone', 'Warna', ['light', 'dark']]].map(([key, label, options]) => <label className="cms-field" key={key}><span>{label}</span><select className="cms-select" value={section[key]} onChange={(event) => {
              const value = event.target.value;
              editBlock((block) => { block[key] = value; });
            }}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>)}
          </>}
          <div className="cms-tools">{Object.entries(widgets).map(([type, name]) => <button type="button" key={type} disabled={elements.length >= 30} onClick={() => addElement(type)}>Tambah {name.toLowerCase()}</button>)}</div>
        </>}
        <div className="builder-size">
          {dimensions.map(([key, label, min, max]) => <label className="cms-field" key={`${selected}-${device}-${key}`}><span>{label}</span>
            <Dimension value={box[key] ?? 0} min={min} max={max} onChange={(value) => setBox(selected, { ...box, [key]: value })} />
          </label>)}
        </div>
        <button type="button" disabled={!data.homeVisual?.[selected]?.[device]} onClick={() => setBox(selected, null)}>Reset posisi dan ukuran</button>
        <p className="cms-hint">Posisi dan ukuran khusus layar terpilih. Tinggi 0 mengikuti isi.</p>
      </>}
    </div>
    <div className="builder-stage">
      <div className="cms-tools">
        <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>Desktop</button>
        <button type="button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}>Mobile</button>
        <span>{frameWidth} px · {Math.round(scale * 100)}%</span>
      </div>
      <div className="builder-viewport" ref={viewport}>
        <iframe ref={frame} title="Pratinjau halaman depan" src="/?cms-preview=1" onLoad={() => setFrameVersion((n) => n + 1)}
          style={{ width: frameWidth, height: `${100 / scale}%`, transform: `scale(${scale})`, pointerEvents: busy ? 'none' : 'auto' }} />
      </div>
      <p role="status" className={warning && panel === 'edit' ? 'builder-warning' : 'cms-hint'}>{panel === 'edit' && warning || 'Pilih atau seret elemen. Periksa kedua ukuran sebelum menyimpan.'}</p>
    </div>
  </section>;
}
