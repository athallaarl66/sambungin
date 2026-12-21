import React, { useEffect, useRef, useState } from 'react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import './admin.css';
import { maxLinks, projectLinks, validDestination, validLink } from './project-links.js';
import HomeSectionsEditor from './HomeSectionsEditor.jsx';
import { extraCopy, validHomeSections } from './home-sections.js';
import { defaults, labels as defaultLabels } from './content.js';

const limits = { heroTitle: 200, heroLead: 2000, servicesTitle: 200, servicesIntro: 2000 };

const panels = {
  hero: { title: 'Hero', desc: 'Judul dan paragraf pembuka di halaman depan.' },
  services: { title: 'Layanan', desc: 'Daftar layanan yang tampil di bagian Layanan.' },
  showcase: { title: 'Showcase', desc: 'Proyek yang tampil di slider showcase beserta deskripsi lengkap, foto, dan stack teknologinya.' },
  faq: { title: 'SEO & FAQ', desc: 'Meta title, meta description, dan pertanyaan yang sering diajukan di halaman depan.' },
  blocks: { title: 'Editor visual', desc: 'Pilih elemen di pratinjau untuk mengeditnya.' },
  accounts: { title: 'Akun CMS', desc: 'Kelola akses ke content studio.' },
};

function normalizeContent(data) {
  const next = structuredClone(data);
  next.contactEmail = typeof next.contactEmail === 'string' && next.contactEmail.trim() ? next.contactEmail : defaults.contactEmail;
  for (const locale of ['id', 'en']) {
    const target = next[locale];
    const fallback = defaultLabels[locale];
    target.metaTitle = typeof target.metaTitle === 'string' ? target.metaTitle : fallback.metaTitle;
    target.metaDescription = typeof target.metaDescription === 'string' ? target.metaDescription : fallback.metaDescription;
    target.faqTitle = typeof target.faqTitle === 'string' ? target.faqTitle : fallback.faqTitle;
    target.faq = Array.isArray(target.faq) ? target.faq : structuredClone(fallback.faq);
  }
  next.showcase = (next.showcase || []).map((item) => ({
    ...item,
    stack: Array.isArray(item.stack) ? item.stack : [],
    gallery: Array.isArray(item.gallery) ? item.gallery : [],
    idText: { title: '', caption: '', description: '', ...(item.idText || {}) },
    enText: { title: '', caption: '', description: '', ...(item.enText || {}) },
  }));
  return next;
}

function splitStack(text) {
  return text
    .split(',')
    .map((part) => part.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 20);
}

async function request(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
  const body = await response.json();
  if (!response.ok) {
    const error = new Error(body.error || 'SERVER_ERROR');
    error.status = response.status;
    throw error;
  }
  return options.returnVersion ? { body, version: response.headers.get('etag') } : body;
}

function errorMessage(error, operation = '') {
  if (operation === 'save' && error?.status === 413) return 'Konten terlalu besar untuk disimpan.';
  if (operation === 'save' && error?.status === 422) return 'Konten tidak valid. Periksa semua kolom lalu coba lagi.';
  if (error?.status === 401) return 'Sesi habis atau kredensial salah. Masuk lagi.';
  if (error?.status === 403) return operation === 'user' ? 'Hanya super admin yang bisa mengelola akun.' : 'Sesi tidak valid. Muat ulang halaman sebelum mencoba lagi.';
  if (error?.status === 409) return 'Username sudah dipakai.';
  if (error?.status === 422 && operation === 'user') return 'Username 3–32 karakter (huruf, angka, . _ -), password minimal 12 karakter.';
  if (error?.status === 413) return 'File terlalu besar. Maksimal 5 MB.';
  if (error?.status === 422 || error?.status === 415) return 'Data atau format gambar tidak valid. Gunakan PNG, JPEG, atau WebP.';
  if (error?.status === 429) return 'Terlalu banyak percobaan. Tunggu sebelum mencoba lagi.';
  return 'Tidak bisa terhubung atau menyimpan. Pastikan server CMS berjalan, lalu coba lagi.';
}

function Field({ label, value, onChange, maxLength = 2000, multiline = false, required = true }) {
  const Tag = multiline ? Textarea : Input;
  return <label className="cms-field"><span>{label}</span><Tag value={value} onChange={(e) => onChange(e.target.value)} maxLength={maxLength} required={required} /></label>;
}

function ProjectLinks({ item, onChange }) {
  const links = projectLinks(item);
  const move = (index, to) => {
    const next = [...links];
    next.splice(to, 0, ...next.splice(index, 1));
    onChange(next);
  };
  return <section className="cms-links" aria-label="Tautan proyek">
    <div className="cms-section-heading">
      <div><h3>Tautan proyek</h3><p>Hanya di halaman detail. Tautan pertama jadi tombol utama.</p></div>
      <Button type="button" disabled={links.length >= maxLinks} onClick={() => onChange([...links, { id: crypto.randomUUID(), label: '', url: '' }])}>Tambah tautan</Button>
    </div>
    {links.map((link, index) => {
      const edit = (fields) => onChange(links.map((entry) => entry.id === link.id ? { ...entry, ...fields } : entry));
      const valid = validDestination(link.url);
      return <div className="cms-link-row" key={link.id}>
        <label className="cms-field"><span>Label {index + 1}</span>
          <Input value={link.label} maxLength={60} placeholder="Demo" aria-invalid={!link.label.trim()} onChange={(e) => edit({ label: e.target.value })} />
          {!link.label.trim() && <small>Isi nama tautan.</small>}
        </label>
        <label className="cms-field"><span>URL {index + 1}</span>
          <Input value={link.url} type="url" maxLength={500} placeholder="https://contoh.com" aria-invalid={!valid} onChange={(e) => edit({ url: e.target.value.trim() })} />
          {!valid && <small>Gunakan URL lengkap http:// atau https:// tanpa kredensial.</small>}
        </label>
        <div className="cms-tools">
          <Button type="button" disabled={!index} aria-label={`Naikkan tautan ${index + 1}`} onClick={() => move(index, index - 1)}>Naik</Button>
          <Button type="button" disabled={index === links.length - 1} aria-label={`Turunkan tautan ${index + 1}`} onClick={() => move(index, index + 1)}>Turun</Button>
          <Button type="button" aria-label={`Hapus tautan ${index + 1}`} onClick={() => {
            if (!link.url || window.confirm(`Hapus tautan ${link.label || link.url}?`)) onChange(links.filter((entry) => entry.id !== link.id));
          }}>Hapus</Button>
        </div>
      </div>;
    })}
  </section>;
}

function StackInput({ value, onChange }) {
  const [text, setText] = useState(() => (value || []).join(', '));
  const list = value || [];
  function commit(nextText, normalize = false) {
    const tags = splitStack(nextText);
    setText(normalize ? tags.join(', ') : nextText);
    onChange(tags);
  }
  return <div className="cms-field">
    <span>Stack / teknologi</span>
    <Input value={text} maxLength={600} placeholder="Laravel, MySQL, Vite" onChange={(e) => commit(e.target.value)} onBlur={() => commit(text, true)} />
    <span className="cms-hint">Pisahkan dengan koma. Maksimal 20 item, 40 karakter per item. Tampil sebagai chip di bawah deskripsi showcase.</span>
    {list.length > 0 && <ul className="cms-chips" aria-label="Preview stack">{list.map((tag, i) => <li key={`${tag}-${i}`}>{tag}</li>)}</ul>}
  </div>;
}

const CROP_W = 800;
const CROP_H = 500;

function clampOffset(img, zoom, offset) {
  const scale = Math.max(CROP_W / img.naturalWidth, CROP_H / img.naturalHeight) * zoom;
  const maxX = Math.max(0, (img.naturalWidth * scale - CROP_W) / 2);
  const maxY = Math.max(0, (img.naturalHeight * scale - CROP_H) / 2);
  return { x: Math.max(-maxX, Math.min(maxX, offset.x)), y: Math.max(-maxY, Math.min(maxY, offset.y)) };
}

function paintCrop(canvas, img, zoom, offset, factor = 1) {
  const width = CROP_W * factor;
  const height = CROP_H * factor;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight) * zoom;
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const maxX = Math.max(0, (dw - width) / 2);
  const maxY = Math.max(0, (dh - height) / 2);
  const ox = Math.max(-maxX, Math.min(maxX, offset.x * factor));
  const oy = Math.max(-maxY, Math.min(maxY, offset.y * factor));
  ctx.fillStyle = '#0c1012';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, (width - dw) / 2 + ox, (height - dh) / 2 + oy, dw, dh);
}

function ImageCropDialog({ url, busy, onCancel, onApply }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const img = new Image();
    img.onload = () => { imgRef.current = img; setReady(true); };
    img.onerror = () => { onCancel(); };
    img.src = url;
    return () => { imgRef.current = null; };
  }, [url]);

  useEffect(() => {
    if (ready && canvasRef.current && imgRef.current) paintCrop(canvasRef.current, imgRef.current, zoom, offset);
  }, [ready, zoom, offset]);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape' && !busy) onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  function setZoomClamped(next) {
    setZoom(next);
    if (imgRef.current) setOffset((prev) => clampOffset(imgRef.current, next, prev));
  }

  function onPointerDown(event) {
    if (!ready) return;
    dragRef.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }
  function onPointerMove(event) {
    if (!dragRef.current || !imgRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const factor = CROP_W / Math.max(rect.width, 1);
    const next = { x: dragRef.current.ox + (event.clientX - dragRef.current.x) * factor, y: dragRef.current.oy + (event.clientY - dragRef.current.y) * factor };
    setOffset(clampOffset(imgRef.current, zoom, next));
  }
  function onPointerUp() { dragRef.current = null; }

  function apply() {
    if (!imgRef.current) return;
    const out = document.createElement('canvas');
    paintCrop(out, imgRef.current, zoom, offset, 2);
    out.toBlob((blob) => { if (blob) onApply(blob); }, 'image/jpeg', 0.9);
  }

  return <div className="cms-crop-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget && !busy) onCancel(); }}>
    <div className="cms-crop-dialog" role="dialog" aria-modal="true" aria-label="Crop gambar proyek">
      <h2>Crop gambar</h2>
      <p className="cms-hint">Seret gambar untuk mengatur posisi, geser zoom untuk memperbesar. Rasio 16:10 mengikuti kartu showcase.</p>
      <div className="cms-crop-frame">
        <canvas ref={canvasRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} aria-label="Pratinjau crop" />
      </div>
      <div className="cms-crop-controls">
        <label><span>Zoom</span><input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => setZoomClamped(Number(event.target.value))} /></label>
      </div>
      <div className="cms-crop-actions">
        <Button type="button" onClick={onCancel} disabled={busy}>Batal</Button>
        <Button type="button" className="cms-primary" onClick={apply} disabled={!ready || busy}>{busy ? 'Mengunggah…' : 'Gunakan gambar'}</Button>
      </div>
    </div>
  </div>;
}

export default function Admin() {
  useEffect(() => {
    const previousTitle = document.title;
    const robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex,nofollow';
    document.head.appendChild(robots);
    document.title = 'Content studio — Sambung';
    return () => { robots.remove(); document.title = previousTitle; };
  }, []);
  const [session, setSession] = useState(null);
  const [data, setData] = useState(null);
  const [version, setVersion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [language, setLanguage] = useState('id');
  const [panel, setPanel] = useState('hero');
  const [dirty, setDirty] = useState(false);
  const [users, setUsers] = useState([]);
  const [account, setAccount] = useState({ username: '', password: '', role: 'editor' });
  const [crop, setCrop] = useState(null);

  async function boot() {
    setLoading(true); setError('');
    try {
      const [currentSession, currentData] = await Promise.all([request('/api/session'), request('/api/content', { returnVersion: true })]);
      setSession(currentSession); setData(normalizeContent(currentData.body)); setVersion(currentData.version);
      if (currentSession.authenticated && currentSession.role === 'super_admin') {
        setUsers((await request('/api/users')).users);
      }
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { boot(); }, []);
  useEffect(() => {
    const warn = (event) => { if (dirty) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function login(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const next = await request('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrfToken }, body: JSON.stringify(credentials) });
      setSession(next); setCredentials({ username: '', password: '' });
      if (next.role === 'super_admin') setUsers((await request('/api/users')).users);
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }
  async function logout() {
    if (dirty && !window.confirm('Perubahan belum disimpan. Keluar tanpa menyimpan?')) return;
    setBusy(true); setError('');
    try { await request('/api/logout', { method: 'POST', headers: { 'X-CSRF-Token': session.csrfToken } }); setDirty(false); setSession(null); await boot(); }
    catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }
  const update = (callback) => { setData((old) => { const next = structuredClone(old); callback(next); return next; }); setDirty(true); setNotice(''); };
  async function recoverSession() {
    try {
      const current = await request('/api/session');
      if (!current.authenticated) { setSession(current); setError('Sesi berakhir. Masuk lagi; perubahan belum disimpan tetap tersedia.'); return true; }
      setSession(current);
    } catch { /* Keep draft available when the server cannot be reached. */ }
    return false;
  }
  async function save(event) {
    event.preventDefault(); setError(''); setNotice('');
    const contactEmail = data.contactEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || contactEmail.length > 254) {
      setPanel('hero'); setError('Email kontak tidak valid. Gunakan format nama@domain.com.'); return;
    }
    const payload = structuredClone(data);
    for (const locale of ['id', 'en']) {
      const content = payload[locale];
      for (const key of extraCopy) {
        if (!content[key]?.trim()) delete content[key];
      }
      if (Object.keys(limits).some((key) => !content[key].trim()) || content.services.some((item) => !item.title.trim() || !item.description.trim())) {
        setPanel(!content.heroTitle.trim() || !content.heroLead.trim() ? 'hero' : 'services'); setLanguage(locale); setError(`Lengkapi judul, deskripsi, dan layanan pada bahasa ${locale === 'id' ? 'Indonesia' : 'English'}.`); return;
      }
      if (!content.metaTitle.trim() || !content.metaDescription.trim() || !content.faqTitle.trim()) {
        setPanel('faq'); setLanguage(locale); setError(`Lengkapi meta title, meta description, dan judul FAQ pada bahasa ${locale === 'id' ? 'Indonesia' : 'English'}.`); return;
      }
      if (content.faq.some((entry) => !entry.q.trim() || !entry.a.trim())) {
        setPanel('faq'); setLanguage(locale); setError(`Lengkapi pertanyaan dan jawaban FAQ pada bahasa ${locale === 'id' ? 'Indonesia' : 'English'}.`); return;
      }
    }
    for (const [index, project] of data.showcase.entries()) {
      const link = projectLinks(project).findIndex((entry) => !validLink(entry));
      const locale = ['id', 'en'].find((key) => !project[`${key}Text`].title.trim() || !project[`${key}Text`].caption.trim());
      if (link !== -1 || locale) {
        setPanel('showcase');
        setError(`Proyek ${index + 1}: ` + (link !== -1 ? `periksa label dan URL tautan ${link + 1}.` : `lengkapi judul dan deskripsi singkat (${locale.toUpperCase()}).`));
        requestAnimationFrame(() => document.querySelectorAll('.cms-project')[index]?.querySelector('[aria-invalid="true"], :invalid')?.focus());
        return;
      }
    }
    if (data.showcase.some((item) => item.stack.some((tag) => !tag.trim() || tag.length > 40))) {
      setError('Stack tidak valid: maksimal 20 item, 40 karakter per item.'); return;
    }
    if (!validHomeSections(data.homeSections || [])) {
      setPanel('blocks'); setError('Periksa elemen: URL gambar harus berasal dari unggahan, URL tombol harus http(s) atau #bagian, dan teks maksimal 2.000 karakter.'); return;
    }
    setBusy(true);
    try {
      const saved = await request('/api/content', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrfToken, 'If-Match': version }, body: JSON.stringify({ ...payload, contactEmail }), returnVersion: true });
      setData(normalizeContent(saved.body)); setVersion(saved.version); setDirty(false); setNotice('Konten disimpan. Muat ulang website untuk melihat perubahan.');
    } catch (e) {
      if (e.status === 412) setError('Konten sudah diubah di tempat lain. Salin perubahan ini sebelum memuat ulang halaman.');
      else if (!([401, 403].includes(e.status) && await recoverSession())) setError(errorMessage(e, 'save'));
    } finally { setBusy(false); }
  }

  async function uploadFile(file, id, target = 'cover') {
    setBusy(true); setError(''); setNotice('');
    try {
      const form = new FormData(); form.append('image', file);
      const result = await request('/api/upload', { method: 'POST', headers: { 'X-CSRF-Token': session.csrfToken }, body: form });
      update((next) => {
        if (target === 'home-element') {
          const element = (next.homeSections || []).flatMap((section) => section.elements || []).find((entry) => entry.id === id);
          if (element) element.url = result.url;
          return;
        }
        const item = next.showcase.find((entry) => entry.id === id);
        if (!item) return;
        if (target === 'gallery') item.gallery = [...(Array.isArray(item.gallery) ? item.gallery : []), result.url];
        else item.image = result.url;
      });
      setNotice(target === 'gallery' ? 'Foto galeri diunggah. Simpan perubahan untuk menampilkannya.' : 'Gambar diunggah. Simpan perubahan untuk menampilkannya.');
      return true;
    } catch (e) { if (!([401, 403].includes(e.status) && await recoverSession())) setError(errorMessage(e)); return false; }
    finally { setBusy(false); }
  }

  function chooseImage(event, id, target = 'cover') {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setError('Pilih PNG, JPEG, atau WebP maksimal 5 MB.'); return; }
    if (target === 'gallery') {
      const item = data?.showcase.find((entry) => entry.id === id);
      if ((item?.gallery?.length || 0) >= 12) { setError('Maksimal 12 foto galeri per proyek.'); return; }
    }
    setError(''); setNotice('');
    setCrop({ id, url: URL.createObjectURL(file), target });
  }

  async function chooseExistingImage(item) {
    setError(''); setNotice('');
    try {
      const response = await fetch(item.image, { credentials: 'same-origin' });
      if (!response.ok) throw new Error('fetch');
      const blob = await response.blob();
      const file = new File([blob], 'existing', { type: blob.type || 'image/png' });
      setCrop({ id: item.id, url: URL.createObjectURL(file), target: 'cover' });
    } catch { setError('Gambar tidak bisa dimuat untuk di-crop.'); }
  }

  function closeCrop() {
    if (crop?.url) URL.revokeObjectURL(crop.url);
    setCrop(null);
  }

  async function applyCrop(blob) {
    if (!crop) return;
    if (blob.size > 5 * 1024 * 1024) { setError('Hasil crop lebih dari 5 MB. Coba zoom lebih kecil.'); return; }
    const file = new File([blob], `crop-${Date.now()}.jpg`, { type: 'image/jpeg' });
    const ok = await uploadFile(file, crop.id, crop.target);
    if (ok) closeCrop();
  }

  async function createAccount(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrfToken }, body: JSON.stringify(account) });
      setUsers((await request('/api/users')).users);
      setAccount({ username: '', password: '', role: 'editor' });
      setNotice('Akun dibuat. Kirim password ke pemilik akun lewat kanal aman.');
    } catch (e) { if (!([401, 403].includes(e.status) && await recoverSession())) setError(errorMessage(e, 'user')); }
    finally { setBusy(false); }
  }

  const brandHeader = <header className="cms-header"><a href="/">SAMBUNG</a><span>Content studio</span></header>;

  if (loading) return <main className="cms shell">{brandHeader}<p>Memuat CMS…</p></main>;
  if (!session) return <main className="cms shell">{brandHeader}<div><p role="alert" className="cms-error">{error}</p><Button type="button" onClick={boot}>Coba lagi</Button></div></main>;
  if (!session.authenticated) return <main className="cms shell">
    {brandHeader}
    <section className="cms-login">
      <h1>Masuk ke CMS.</h1><p>Kelola konten website Sambung.</p>
      <form onSubmit={login}>
        <label className="cms-field"><span>Username</span><Input name="username" autoComplete="username" value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} required /></label>
        <label className="cms-field"><span>Password</span><Input name="password" type="password" autoComplete="current-password" value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} required /></label>
        {error && <p role="alert" className="cms-error">{error}</p>}
        <Button className="cms-primary" type="submit" disabled={busy}>{busy ? 'Memproses…' : 'Masuk'}</Button>
      </form>
    </section>
  </main>;

  const activePanel = panel === 'accounts' && session.role !== 'super_admin' ? 'hero' : panel;
  const meta = panels[activePanel];
  const localeServices = data[language].services;
  const nav = [['hero', 'Hero'], ['services', 'Layanan', localeServices.length], ['showcase', 'Showcase', data.showcase.length], ['faq', 'SEO & FAQ', data[language].faq.length]];
  nav.push(['blocks', 'Editor visual']);
  if (session.role === 'super_admin') nav.push(['accounts', 'Akun CMS', users.length]);

  return <main className={`cms cms-app${activePanel === 'blocks' ? ' cms-building' : ''}`}>
    <div className="cms-shell">
      <aside className="cms-sidebar">
        <div className="cms-brand"><a href="/" aria-label="Buka website Sambung">SAMBUNG</a><span>Content studio</span></div>
        <nav className="cms-nav" aria-label="Bagian konten">
          {nav.map(([id, label, count]) => <button key={id} type="button" aria-current={activePanel === id ? 'page' : undefined} onClick={() => { setPanel(id); setNotice(''); setError(''); }}>{label}{count !== undefined && <span className="cms-nav-count">{count}</span>}</button>)}
        </nav>
        <div className="cms-side-account">
          <p><strong>{session.username}</strong><span>{session.role === 'super_admin' ? 'Super admin' : 'Editor'}</span></p>
          <a className="cms-site-link" href="/">Lihat website ↗</a>
          <Button type="button" onClick={logout} disabled={busy}>Keluar</Button>
        </div>
      </aside>

      <div className="cms-main">
        <header className="cms-topbar">
          <div className="cms-topbar-title"><h1>{meta.title}</h1><p>{meta.desc}</p></div>
          <div className="cms-topbar-actions">
            {activePanel !== 'accounts' && <>
              <div className="cms-tabs" role="group" aria-label="Bahasa konten">
                <Button type="button" aria-pressed={language === 'id'} onClick={() => setLanguage('id')}>Indonesia</Button>
                <Button type="button" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</Button>
              </div>
              <Button className="cms-primary" type="submit" form="cms-form" disabled={busy || !dirty}>{busy ? 'Menyimpan…' : 'Simpan perubahan'}</Button>
            </>}
          </div>
        </header>
        {error && <p role="alert" className="cms-error">{error}</p>}
        {notice && <p role="status" className="cms-notice">{notice}</p>}

        {activePanel === 'accounts' ? <section className="cms-panel" aria-labelledby="accounts-title">
          <h2 id="accounts-title">Daftar akun</h2>
          <p>Hanya super admin yang bisa membuat akun baru.</p>
          <ul className="cms-user-list">
            {users.map((user) => <li key={user.username}><strong>{user.username}</strong><span>{user.role === 'super_admin' ? 'Super admin' : 'Editor'}</span></li>)}
          </ul>
          <form className="cms-account-form" onSubmit={createAccount}>
            <h3>Buat akun baru</h3>
            <label className="cms-field"><span>Username</span><Input value={account.username} autoComplete="off" pattern="[A-Za-z0-9._-]{3,32}" onChange={(e) => setAccount({ ...account, username: e.target.value })} required /></label>
            <label className="cms-field"><span>Password (minimal 12 karakter)</span><Input type="password" value={account.password} autoComplete="new-password" minLength={12} onChange={(e) => setAccount({ ...account, password: e.target.value })} required /></label>
            <label className="cms-field"><span>Role</span>
              <select className="cms-select" value={account.role} onChange={(e) => setAccount({ ...account, role: e.target.value })}>
                <option value="editor">Editor</option>
                <option value="super_admin">Super admin</option>
              </select>
            </label>
            <Button className="cms-primary" type="submit" disabled={busy}>{busy ? 'Membuat…' : 'Buat akun'}</Button>
          </form>
        </section> : <form id="cms-form" onSubmit={save} className="cms-editor">
          <fieldset disabled={busy} className="cms-editor-fields">
            {activePanel === 'blocks' && <HomeSectionsEditor data={data} language={language} update={update} chooseImage={chooseImage} busy={busy} openPanel={setPanel} />}
            {activePanel === 'hero' && <section className="cms-panel" aria-label="Hero">
              <Field label="Judul utama" value={data[language].heroTitle} maxLength={limits.heroTitle} onChange={(value) => update((next) => { next[language].heroTitle = value; })} />
              <Field label="Deskripsi utama" value={data[language].heroLead} maxLength={limits.heroLead} multiline onChange={(value) => update((next) => { next[language].heroLead = value; })} />
              <Field label="Email kontak" value={data.contactEmail} maxLength={254} onChange={(value) => update((next) => { next.contactEmail = value; })} />
              <p className="cms-hint">Tampil di CTA hero, menu kontak, dan footer. Bahasa Indonesia dan English memakai email yang sama.</p>
              <p className="cms-hint">Bahasa aktif: {language === 'id' ? 'Indonesia' : 'English'}. Ganti tab bahasa di kanan atas untuk mengisi versi lainnya.</p>
            </section>}

            {activePanel === 'services' && <section className="cms-panel" aria-label="Layanan">
              <Field label="Judul layanan" value={data[language].servicesTitle} maxLength={limits.servicesTitle} onChange={(value) => update((next) => { next[language].servicesTitle = value; })} />
              <Field label="Pengantar layanan" value={data[language].servicesIntro} maxLength={limits.servicesIntro} multiline onChange={(value) => update((next) => { next[language].servicesIntro = value; })} />
              <div className="cms-section-heading">
                <div><h2>Daftar layanan ({localeServices.length})</h2><p>Urutan di sini sama dengan urutan di halaman.</p></div>
                <Button type="button" onClick={() => update((next) => { next[language].services.push({ title: '', description: '' }); })} disabled={busy || localeServices.length >= 30}>Tambah layanan</Button>
              </div>
              {localeServices.map((item, index) => <article className="cms-card" key={index}>
                <div className="cms-card-head">
                  <h3>{item.title || `Layanan ${index + 1}`}</h3>
                  <Button type="button" onClick={() => { if (window.confirm('Hapus layanan ini?')) update((next) => { next[language].services.splice(index, 1); }); }} disabled={busy || localeServices.length <= 1}>Hapus layanan</Button>
                </div>
                <Field label={`Nama layanan ${index + 1}`} value={item.title} maxLength={200} onChange={(value) => update((next) => { next[language].services[index].title = value; })} />
                <Field label="Deskripsi layanan" value={item.description} multiline onChange={(value) => update((next) => { next[language].services[index].description = value; })} />
              </article>)}
            </section>}

            {activePanel === 'faq' && <section className="cms-panel" aria-label="SEO dan FAQ">
              <Field label="Meta title" value={data[language].metaTitle} maxLength={120} onChange={(value) => update((next) => { next[language].metaTitle = value; })} />
              <Field label="Meta description" value={data[language].metaDescription} maxLength={320} multiline onChange={(value) => update((next) => { next[language].metaDescription = value; })} />
              <Field label="Judul FAQ" value={data[language].faqTitle} maxLength={120} onChange={(value) => update((next) => { next[language].faqTitle = value; })} />
              <div className="cms-section-heading">
                <div><h2>Daftar FAQ ({data[language].faq.length})</h2><p>Tampil di halaman depan dan schema FAQPage. Maksimal 12 item.</p></div>
                <Button type="button" onClick={() => update((next) => { next[language].faq.push({ q: '', a: '' }); })} disabled={busy || data[language].faq.length >= 12}>Tambah FAQ</Button>
              </div>
              {data[language].faq.map((entry, index) => <article className="cms-card" key={index}>
                <div className="cms-card-head">
                  <h3>{entry.q || `FAQ ${index + 1}`}</h3>
                  <Button type="button" onClick={() => update((next) => { next[language].faq.splice(index, 1); })} disabled={busy}>Hapus FAQ</Button>
                </div>
                <Field label="Pertanyaan" value={entry.q} maxLength={200} onChange={(value) => update((next) => { next[language].faq[index].q = value; })} />
                <Field label="Jawaban" value={entry.a} maxLength={1000} multiline onChange={(value) => update((next) => { next[language].faq[index].a = value; })} />
              </article>)}
            </section>}

            {activePanel === 'showcase' && <section className="cms-panel" aria-label="Showcase">
              <div className="cms-section-heading">
                <div><h2>Daftar proyek ({data.showcase.length})</h2><p>Isi judul dan deskripsi singkat dalam dua bahasa. Gambar dan tautan opsional.</p></div>
                <Button type="button" onClick={() => update((next) => next.showcase.push({ id: crypto.randomUUID(), image: '', year: '', idText: { title: '', caption: '', description: '' }, enText: { title: '', caption: '', description: '' }, stack: [], links: [], gallery: [] }))} disabled={busy || data.showcase.length >= 100}>Tambah proyek</Button>
              </div>
              {data.showcase.length === 0 && <p className="cms-empty">Belum ada proyek. Klik "Tambah proyek" untuk mulai.</p>}
              {data.showcase.map((item, index) => <article className="cms-project" key={item.id}>
                <div className="cms-card-head">
                  <div><span className="cms-kicker">Proyek {String(index + 1).padStart(2, '0')}</span><h3>{item[`${language}Text`].title || item.enText.title || 'Tanpa judul'}</h3></div>
                  <Button type="button" onClick={() => { if (window.confirm('Hapus proyek ini dari daftar?')) update((next) => { next.showcase = next.showcase.filter((entry) => entry.id !== item.id); }); }} disabled={busy}>Hapus proyek</Button>
                </div>
                <div className="cms-project-media">
                  {item.image ? <img src={item.image} alt="" className="cms-preview" /> : <div className="cms-preview cms-preview-empty">Belum ada gambar</div>}
                  <div>
                    <label className="cms-field"><span>Gambar proyek · PNG, JPEG, WebP maks 5 MB</span><Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => chooseImage(event, item.id)} /></label>
                    {item.image && <div className="cms-media-actions">
                      <Button type="button" onClick={() => chooseExistingImage(item)} disabled={busy}>Crop ulang</Button>
                      <Button type="button" onClick={() => update((next) => { next.showcase[index].image = ''; })} disabled={busy}>Hapus gambar</Button>
                    </div>}
                  </div>
                </div>
                <label className="cms-field"><span>Tahun / label singkat</span><Input value={item.year} maxLength={20} placeholder="2025" onChange={(e) => update((next) => { next.showcase[index].year = e.target.value; })} /></label>
                <ProjectLinks item={item} onChange={(links) => update((next) => {
                  next.showcase[index].links = links;
                  delete next.showcase[index].url;
                })} />
                <StackInput value={item.stack} onChange={(stack) => update((next) => { next.showcase[index].stack = stack; })} />
                <div className="cms-locale-grid">
                  {['id', 'en'].map((locale) => <fieldset key={locale}>
                    <legend>{locale === 'id' ? 'Indonesia' : 'English'}</legend>
                    <Field label="Judul" value={item[`${locale}Text`].title} maxLength={200} onChange={(value) => update((next) => { next.showcase[index][`${locale}Text`].title = value; })} />
                    <Field label="Deskripsi singkat / promo" value={item[`${locale}Text`].caption} multiline onChange={(value) => update((next) => { next.showcase[index][`${locale}Text`].caption = value; })} />
                    <Field label="Deskripsi lengkap (opsional)" required={false} value={item[`${locale}Text`].description || ''} maxLength={4000} multiline onChange={(value) => update((next) => { next.showcase[index][`${locale}Text`].description = value; })} />
                  </fieldset>)}
                </div>
                <div className="cms-gallery">
                  <div className="cms-section-heading">
                    <div><h3>Foto lengkap website</h3><p className="cms-hint">Tampil di halaman detail proyek. Maksimal 12 foto, crop 16:10.</p></div>
                  </div>
                  {(item.gallery || []).length > 0 && <ul className="cms-gallery-list">
                    {item.gallery.map((src, galleryIndex) => <li key={`${src}-${galleryIndex}`}>
                      <img src={src} alt="" className="cms-preview" />
                      <Button type="button" onClick={() => update((next) => { next.showcase[index].gallery.splice(galleryIndex, 1); })} disabled={busy}>Hapus</Button>
                    </li>)}
                  </ul>}
                  {(item.gallery?.length || 0) < 12 && <label className="cms-field"><span>Tambah foto galeri · PNG, JPEG, WebP maks 5 MB</span><Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => chooseImage(event, item.id, 'gallery')} /></label>}
                </div>
              </article>)}
            </section>}
          </fieldset>
        </form>}
      </div>
    </div>
    {crop && <ImageCropDialog url={crop.url} busy={busy} onCancel={closeCrop} onApply={applyCrop} />}
  </main>;
}
