import React, { useEffect, useState } from 'react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import './admin.css';

const limits = { heroTitle: 200, heroLead: 2000, servicesTitle: 200, servicesIntro: 2000 };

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

function Field({ label, value, onChange, maxLength = 2000, multiline = false }) {
  const Tag = multiline ? Textarea : Input;
  return <label className="cms-field"><span>{label}</span><Tag value={value} onChange={(e) => onChange(e.target.value)} maxLength={maxLength} required /></label>;
}

export default function Admin() {
  const [session, setSession] = useState(null);
  const [data, setData] = useState(null);
  const [version, setVersion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [language, setLanguage] = useState('id');
  const [dirty, setDirty] = useState(false);
  const [users, setUsers] = useState([]);
  const [account, setAccount] = useState({ username: '', password: '', role: 'editor' });

  async function boot() {
    setLoading(true); setError('');
    try {
      const [currentSession, currentData] = await Promise.all([request('/api/session'), request('/api/content', { returnVersion: true })]);
      setSession(currentSession); setData(currentData.body); setVersion(currentData.version);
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
    for (const locale of ['id', 'en']) {
      const content = data[locale];
      if (Object.keys(limits).some((key) => !content[key].trim()) || content.services.some((item) => !item.title.trim() || !item.description.trim())) {
        setLanguage(locale); setError(`Lengkapi judul, deskripsi, dan layanan pada bahasa ${locale === 'id' ? 'Indonesia' : 'English'}.`); return;
      }
    }
    setBusy(true);
    try {
      const saved = await request('/api/content', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrfToken, 'If-Match': version }, body: JSON.stringify(data), returnVersion: true });
      setData(saved.body); setVersion(saved.version); setDirty(false); setNotice('Konten disimpan. Muat ulang website untuk melihat perubahan.');
    } catch (e) {
      if (e.status === 412) setError('Konten sudah diubah di tempat lain. Salin perubahan ini sebelum memuat ulang halaman.');
      else if (!([401, 403].includes(e.status) && await recoverSession())) setError(errorMessage(e, 'save'));
    } finally { setBusy(false); }
  }

  async function upload(event, id) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setError('Pilih PNG, JPEG, atau WebP maksimal 5 MB.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const form = new FormData(); form.append('image', file);
      const result = await request('/api/upload', { method: 'POST', headers: { 'X-CSRF-Token': session.csrfToken }, body: form });
      update((next) => { const item = next.showcase.find((entry) => entry.id === id); if (item) item.image = result.url; });
      setNotice('Gambar diunggah. Simpan perubahan untuk menampilkannya.');
    } catch (e) { if (!([401, 403].includes(e.status) && await recoverSession())) setError(errorMessage(e)); }
    finally { setBusy(false); }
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

  return <main className="cms shell">
    <header className="cms-header"><a href="/">SAMBUNG</a><span>Content studio</span>{session?.authenticated && <><span className="cms-who">{session.username} · {session.role === 'super_admin' ? 'super admin' : 'editor'}</span><Button type="button" className="cms-link" onClick={logout} disabled={busy}>Keluar</Button></>}</header>
    {loading ? <p>Memuat CMS…</p> : !session ? <div><p role="alert">{error}</p><Button type="button" onClick={boot}>Coba lagi</Button></div> : !session.authenticated ? <section className="cms-login">
      <h1>Masuk ke CMS.</h1><p>Kelola konten website dari komputer ini.</p>
      <form onSubmit={login}>
        <label className="cms-field"><span>Username</span><Input name="username" autoComplete="username" value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} required /></label>
        <label className="cms-field"><span>Password</span><Input name="password" type="password" autoComplete="current-password" value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} required /></label>
        {error && <p role="alert" className="cms-error">{error}</p>}
        <Button className="cms-primary" type="submit" disabled={busy}>{busy ? 'Memproses…' : 'Masuk'}</Button>
      </form>
    </section> : <><form onSubmit={save} className="cms-editor">
      <fieldset disabled={busy} className="cms-editor-fields">
      <div className="cms-title"><div><h1>Konten website.</h1><p>Ubah bahasa Indonesia dan Inggris sebelum menyimpan.</p></div><Button className="cms-primary" type="submit" disabled={busy || !dirty}>{busy ? 'Menyimpan…' : 'Simpan perubahan'}</Button></div>
      {error && <p role="alert" className="cms-error">{error}</p>}{notice && <p role="status" className="cms-notice">{notice}</p>}
      <div className="cms-tabs" role="group" aria-label="Bahasa konten"><Button type="button" aria-pressed={language === 'id'} onClick={() => setLanguage('id')}>Indonesia</Button><Button type="button" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</Button></div>
      <section className="cms-section"><h2>Homepage · {language.toUpperCase()}</h2>
        {Object.entries({ heroTitle: 'Judul utama', heroLead: 'Deskripsi utama', servicesTitle: 'Judul layanan', servicesIntro: 'Pengantar layanan' }).map(([key, title]) => <Field key={key} label={title} value={data[language][key]} maxLength={limits[key]} multiline={key.endsWith('Lead') || key.endsWith('Intro')} onChange={(value) => update((next) => { next[language][key] = value; })} />)}
        <h3>Layanan</h3>{data[language].services.map((item, index) => <div className="cms-service" key={index}>
          <Field label={`Nama layanan ${index + 1}`} value={item.title} maxLength={200} onChange={(value) => update((next) => { next[language].services[index].title = value; })} />
          <Field label="Deskripsi" value={item.description} multiline onChange={(value) => update((next) => { next[language].services[index].description = value; })} />
        </div>)}
      </section>
      <section className="cms-section"><div className="cms-section-heading"><div><h2>Showcase</h2><p>Proyek ditampilkan setelah konten disimpan. Isi judul dan caption dalam kedua bahasa.</p></div><Button type="button" onClick={() => update((next) => next.showcase.push({ id: crypto.randomUUID(), image: '', year: '', idText: { title: '', caption: '' }, enText: { title: '', caption: '' } }))} disabled={busy || data.showcase.length >= 100}>Tambah proyek</Button></div>
        {data.showcase.length === 0 && <p>Belum ada proyek.</p>}
        {data.showcase.map((item, index) => <article className="cms-project" key={item.id}>
          <div className="cms-project-heading"><h3>{item[`${language}Text`].title || `Proyek ${index + 1}`}</h3><Button type="button" onClick={() => { if (window.confirm('Hapus proyek ini dari daftar?')) update((next) => { next.showcase = next.showcase.filter((entry) => entry.id !== item.id); }); }}>Hapus proyek</Button></div>
          {item.image && <img src={item.image} alt="" className="cms-preview" />}
          <label className="cms-field"><span>Gambar proyek · PNG, JPEG, WebP maksimal 5 MB</span><Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => upload(event, item.id)} /></label>
          <label className="cms-field"><span>Tahun / keterangan singkat</span><Input value={item.year} maxLength={20} onChange={(e) => update((next) => { next.showcase[index].year = e.target.value; })} /></label>
          {['id', 'en'].map((locale) => <fieldset key={locale}><legend>{locale === 'id' ? 'Indonesia' : 'English'}</legend>
            <Field label="Judul" value={item[`${locale}Text`].title} maxLength={200} onChange={(value) => update((next) => { next.showcase[index][`${locale}Text`].title = value; })} />
            <Field label="Caption" value={item[`${locale}Text`].caption} multiline onChange={(value) => update((next) => { next.showcase[index][`${locale}Text`].caption = value; })} />
          </fieldset>)}
        </article>)}
      </section>
      <Button className="cms-primary" type="submit" disabled={busy || !dirty}>{busy ? 'Menyimpan…' : 'Simpan perubahan'}</Button>
      </fieldset>
    </form>
    {session.role === 'super_admin' && <section className="cms-section cms-accounts" aria-labelledby="accounts-title">
      <h2 id="accounts-title">Akun CMS</h2>
      <p>Hanya super admin yang bisa membuat akun baru.</p>
      <ul className="cms-user-list">
        {users.map((user) => <li key={user.username}><strong>{user.username}</strong><span>{user.role === 'super_admin' ? 'super admin' : 'editor'}</span></li>)}
      </ul>
      <form className="cms-account-form" onSubmit={createAccount}>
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
    </section>}
    </>}
  </main>;
}
