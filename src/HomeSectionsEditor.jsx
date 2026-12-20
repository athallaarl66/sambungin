import React, { useEffect, useRef, useState } from 'react';
import { defaultHomeLayout, sectionDefaults, visualTargets, visualSelector } from './home-sections.js';

const names = { hero: 'Hero', showcase: 'Showcase', services: 'Layanan', guide: 'Panduan', faq: 'FAQ' };

export default function HomeSectionsEditor({ data, language, update, chooseImage }) {
  const frame = useRef(null);
  const dragged = useRef(null);
  const [device, setDevice] = useState('desktop');
  const [selected, setSelected] = useState('hero-title');
  const [frameVersion, setFrameVersion] = useState(0);
  const visualRef = useRef(data.homeVisual || {});
  visualRef.current = data.homeVisual || {};
  const setBox = (id, next) => update((draft) => {
    draft.homeVisual ||= {};
    draft.homeVisual[id] ||= {};
    draft.homeVisual[id][device] = next;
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
      if (!entry || event.button !== 0) return;
      event.preventDefault();
      const [id] = entry;
      const element = event.target.closest(entry[1]);
      setSelected(id);
      const box = visualRef.current[id]?.[device] || { x: 0, y: 0, width: 100 };
      drag = { id, x: event.clientX, y: event.clientY, box, parentWidth: element.parentElement.getBoundingClientRect().width || 1 };
    };
    const movePointer = (event) => {
      if (!drag) return;
      const clamp = (n, min, max) => Math.max(min, Math.min(max, Math.round(n)));
      setBox(drag.id, { ...drag.box, x: clamp(drag.box.x + (event.clientX - drag.x) / drag.parentWidth * 100, -100, 100), y: clamp(drag.box.y + event.clientY - drag.y, -1000, 1000) });
    };
    const up = () => { drag = null; };
    const cancel = () => { if (drag) setBox(drag.id, drag.box); drag = null; };
    const click = (event) => { if (target(event.target)) event.preventDefault(); };
    doc.addEventListener('pointerdown', down, true);
    doc.addEventListener('pointermove', movePointer, true);
    doc.addEventListener('pointerup', up, true);
    doc.addEventListener('pointercancel', cancel, true);
    doc.addEventListener('click', click, true);
    return () => { doc.removeEventListener('pointerdown', down, true); doc.removeEventListener('pointermove', movePointer, true); doc.removeEventListener('pointerup', up, true); doc.removeEventListener('pointercancel', cancel, true); doc.removeEventListener('click', click, true); };
  }, [device, frameVersion]);
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    const style = doc.createElement('style');
    const selector = visualSelector(selected);
    style.textContent = selector ? `${selector} { outline: 2px solid #81d8d0 !important; outline-offset: 3px; }` : '';
    doc.head.appendChild(style);
    return () => style.remove();
  }, [selected, frameVersion]);
  const sections = data.homeSections || [];
  const visualOptions = [...Object.keys(visualTargets), ...sections.flatMap((section) => [`text:${section.id}:title`, `text:${section.id}:body`, ...(section.elements || []).map((element) => `element:${element.id}`)])];
  const layout = data.homeLayout || defaultHomeLayout(sections);
  const sendPreview = () => frame.current?.contentWindow?.postMessage({ type: 'sambung-preview', data, language }, window.location.origin);
  useEffect(sendPreview, [data, language]);
  const change = (fn) => update((next) => {
    next.homeSections ||= [];
    next.homeLayout ||= defaultHomeLayout(next.homeSections);
    fn(next);
  });
  const move = (from, to) => change((next) => { next.homeLayout.splice(to, 0, next.homeLayout.splice(from, 1)[0]); });
  return <section className="cms-panel" aria-label="Susunan halaman depan">
    <h2>Susunan halaman depan</h2>
    <p>Seret bagian atau gunakan tombol Naik dan Turun untuk mengubah urutan. Pengaturan berlaku untuk kedua bahasa; teks diedit sesuai bahasa terpilih.</p>
    <button type="button" disabled={sections.length >= 30} onClick={() => change((next) => { const section = sectionDefaults(); next.homeSections.push(section); next.homeLayout.push({ id: `text:${section.id}`, visible: true }); })}>Tambah blok teks</button>
    {layout.map((item, index) => {
      const section = item.id.startsWith('text:') ? sections.find((entry) => `text:${entry.id}` === item.id) : null;
      return <article className="cms-card" key={item.id} onDragOver={(event) => { if (dragged.current !== null) event.preventDefault(); }} onDrop={(event) => { event.preventDefault(); if (dragged.current !== null && dragged.current !== index) move(dragged.current, index); dragged.current = null; }}>
        <span draggable="true" onDragStart={(event) => { dragged.current = index; event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.id); }} onDragEnd={() => { dragged.current = null; }} style={{ cursor: 'grab' }} aria-hidden="true">Seret bagian</span>
        <h3>{section ? `Blok teks: ${section[`${language}Text`].title || index + 1}` : names[item.id]}</h3>
        <button type="button" disabled={index === 0} onClick={() => move(index, index - 1)}>Naik</button>{' '}
        <button type="button" disabled={index === layout.length - 1} onClick={() => move(index, index + 1)}>Turun</button>{' '}
        {section && <button type="button" onClick={() => { if (window.confirm('Hapus blok ini?')) change((next) => { next.homeSections = next.homeSections.filter((entry) => entry.id !== section.id); next.homeLayout = next.homeLayout.filter((entry) => entry.id !== item.id); }); }}>Hapus blok</button>}
        <label className="cms-field"><span><input type="checkbox" checked={item.visible} onChange={(event) => { const visible = event.target.checked; change((next) => { next.homeLayout[index].visible = visible; if (section) next.homeSections.find((entry) => entry.id === section.id).visible = visible; }); }} /> Tampilkan bagian</span></label>
        {section && <>
          {['title', 'body'].map((field) => <label className="cms-field" key={field}><span>{field === 'title' ? 'Judul' : 'Isi'} ({language.toUpperCase()})</span><textarea value={section[`${language}Text`][field]} maxLength={field === 'title' ? 200 : 2000} onChange={(event) => { const value = event.target.value; change((next) => { next.homeSections.find((entry) => entry.id === section.id)[`${language}Text`][field] = value; }); }} /></label>)}
          <div>{['text', 'image', 'button'].map((type) => <button type="button" key={type} disabled={(section.elements || []).length >= 30} onClick={() => change((next) => { const target = next.homeSections.find((entry) => entry.id === section.id); target.elements ||= []; target.elements.push({ id: crypto.randomUUID(), type, idText: type === 'image' ? '' : 'Teks baru', enText: type === 'image' ? '' : 'New text', url: '' }); })}>Tambah {type}</button>)}</div>
          {(section.elements || []).map((element, elementIndex) => <div className="cms-card" key={element.id}>
            <strong>{element.type}</strong>
            <label className="cms-field"><span>{element.type === 'image' ? 'Teks alternatif' : 'Teks'} ({language.toUpperCase()})</span><input value={element[`${language}Text`]} maxLength={2000} onChange={(event) => { const value = event.target.value; change((next) => { next.homeSections.find((entry) => entry.id === section.id).elements[elementIndex][`${language}Text`] = value; }); }} /></label>
            {element.type !== 'text' && <label className="cms-field"><span>{element.type === 'image' ? 'URL gambar unggahan (/uploads/...)' : 'URL tujuan (https:// atau #bagian)'}</span><input value={element.url} maxLength={500} onChange={(event) => { const value = event.target.value; change((next) => { next.homeSections.find((entry) => entry.id === section.id).elements[elementIndex].url = value; }); }} /></label>}
            {element.type === 'image' && <label className="cms-field"><span>Unggah gambar (PNG, JPEG, WebP; maks. 5 MB)</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => chooseImage(event, element.id, 'home-element')} /></label>}
            <button type="button" disabled={elementIndex === 0} onClick={() => change((next) => { const items = next.homeSections.find((entry) => entry.id === section.id).elements; [items[elementIndex - 1], items[elementIndex]] = [items[elementIndex], items[elementIndex - 1]]; })}>Naikkan elemen</button>
            <button type="button" disabled={elementIndex === section.elements.length - 1} onClick={() => change((next) => { const items = next.homeSections.find((entry) => entry.id === section.id).elements; [items[elementIndex], items[elementIndex + 1]] = [items[elementIndex + 1], items[elementIndex]]; })}>Turunkan elemen</button>
            <button type="button" onClick={() => setSelected(`element:${element.id}`)}>Pilih di canvas</button>
            <button type="button" onClick={() => change((next) => { next.homeSections.find((entry) => entry.id === section.id).elements.splice(elementIndex, 1); if (next.homeVisual) delete next.homeVisual[`element:${element.id}`]; })}>Hapus elemen</button>
          </div>)}
          {[["align", 'Perataan', ['left', 'center', 'right']], ['width', 'Lebar', ['narrow', 'normal', 'wide']], ['tone', 'Warna', ['light', 'dark']]].map(([key, label, options]) => <label className="cms-field" key={key}><span>{label}</span><select value={section[key]} onChange={(event) => { const value = event.target.value; change((next) => { next.homeSections.find((entry) => entry.id === section.id)[key] = value; }); }}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>)}
        </>}
      </article>;
    })}
    <h3>Canvas visual ({language.toUpperCase()})</h3>
    <p>Pilih atau seret elemen pada halaman. Gunakan kolom posisi dan lebar untuk kontrol keyboard. Posisi dapat bertumpuk; periksa kedua ukuran layar.</p>
    <label className="cms-field"><span>Ukuran layar</span><select value={device} onChange={(e) => setDevice(e.target.value)}><option value="desktop">Desktop</option><option value="mobile">Mobile</option></select></label>
    <label className="cms-field"><span>Elemen terpilih</span><select value={selected} onChange={(e) => setSelected(e.target.value)}>{visualOptions.map((id) => <option key={id} value={id}>{id}</option>)}</select></label>
    {['x', 'y', 'width'].map((key) => <label className="cms-field" key={key}><span>{key === 'x' ? 'Posisi horizontal (%)' : key === 'y' ? 'Posisi vertikal (px)' : 'Lebar (%)'}</span><input type="number" min={key === 'x' ? -100 : key === 'y' ? -1000 : 20} max={key === 'y' ? 1000 : 100} value={data.homeVisual?.[selected]?.[device]?.[key] ?? (key === 'width' ? 100 : 0)} onChange={(e) => { if (e.target.value === '') return; const n = Number(e.target.value); const min = key === 'x' ? -100 : key === 'y' ? -1000 : 20; const max = key === 'y' ? 1000 : 100; setBox(selected, { ...(data.homeVisual?.[selected]?.[device] || { x: 0, y: 0, width: 100 }), [key]: Math.max(min, Math.min(max, Math.round(n))) }); }} /></label>)}
    <label className="cms-field"><span>Tinggi minimum (px, 0 = otomatis)</span><input type="number" min="0" max="1000" value={data.homeVisual?.[selected]?.[device]?.minHeight ?? 0} onChange={(event) => { const value = event.target.value; if (value === '') return; setBox(selected, { ...(data.homeVisual?.[selected]?.[device] || { x: 0, y: 0, width: 100 }), minHeight: Math.max(0, Math.min(1000, Math.round(Number(value)))) }); }} /></label>
    {({'hero-title': 'heroTitle', 'hero-lead': 'heroLead'}[selected]) && <label className="cms-field"><span>Teks ({language.toUpperCase()})</span><textarea value={data[language][({'hero-title': 'heroTitle', 'hero-lead': 'heroLead'})[selected]]} onChange={(e) => { const value = e.target.value; update((next) => { next[language][({'hero-title': 'heroTitle', 'hero-lead': 'heroLead'})[selected]] = value; }); }} /></label>}
    <button type="button" onClick={() => update((next) => { if (next.homeVisual?.[selected]) { delete next.homeVisual[selected][device]; if (!Object.keys(next.homeVisual[selected]).length) delete next.homeVisual[selected]; } })}>Reset posisi elemen</button>
    <p>Pratinjau memakai renderer halaman publik dan draft yang belum disimpan. Teks bagian lain tersedia di panel masing-masing.</p>
    <div style={{ overflow: 'auto', maxWidth: '100%' }}><iframe ref={frame} title="Pratinjau halaman depan" src="/?cms-preview=1" onLoad={() => { sendPreview(); setFrameVersion((n) => n + 1); }} style={{ width: device === 'desktop' ? '1024px' : '375px', maxWidth: 'none', height: '600px', border: '1px solid #777' }} /></div>
  </section>;
}