import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { animate } from 'motion';
import { motion, useScroll, useTransform } from 'motion/react';
import BlurText from './components/BlurText.jsx';
import symbol from '../web-assets/sambung-symbol-dark.png';
import study from '../web-assets/signal-study.webp';
import { defaults, labels } from './content.js';
import './editorial.css';
import './experience.css';

const CONTACT_EMAIL = 'athallaarli@gmail.com';
const contactHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Proyek baru bersama Sambung')}`;

const LanguageContext = React.createContext(null);
const ContentContext = React.createContext(null);
function useLanguage() { return React.useContext(LanguageContext); }
function useContent() { return React.useContext(ContentContext); }

function Arrow({ down = false }) {
  return <svg className="arrow" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d={down ? 'M10 3v13m-5-5 5 5 5-5' : 'M4 16 16 4M7 4h9v9'} />
  </svg>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const sections = [['showcase', t.work], ['layanan', t.services], ['kontak', t.contact]];
  const toggle = useRef(null);
  return <header className="header shell" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      toggle.current.focus();
    }
  }}>
    <a className="brand" href="#awal" aria-label="Sambung, ke awal" onClick={() => setOpen(false)}>
      <img src={symbol} alt="" width="46" height="46" /> <span>SAMBUNG</span>
    </a>
    <button className="menu-toggle" type="button" ref={toggle} aria-expanded={open} aria-controls="navigasi" onClick={() => setOpen(!open)}>
      {open ? t.close : t.menu} <span className="menu-mark" aria-hidden="true" />
    </button>
    <nav id="navigasi" aria-label="Navigasi utama" data-open={open}>
      {sections.map(([id, text]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{text}</a>)}
      <div className="language" role="group" aria-label="Language / Bahasa">
        <button type="button" lang="id" aria-pressed={language === 'id'} onClick={() => setLanguage('id')}>ID</button><span aria-hidden="true">/</span><button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
      </div>
      <a className="nav-cta" href={contactHref} onClick={() => setOpen(false)}>{t.contactCta}</a>
    </nav>
  </header>;
}

function Hero({ featured }) {
  const { t, language } = useLanguage();
  const content = useContent();
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const identity = useRef(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (event) => setReducedMotion(event.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return undefined;
    const animation = animate(identity.current, { opacity: [0.65, 1], filter: ['blur(6px)', 'blur(0px)'] }, { duration: 1, ease: [0.16, 1, 0.3, 1] });
    const stop = (event) => {
      if (event.matches) {
        animation.cancel();
        identity.current.style.opacity = '1';
        identity.current.style.filter = 'none';
      }
    };
    preference.addEventListener('change', stop);
    return () => {
      preference.removeEventListener('change', stop);
      animation.cancel();
    };
  }, []);
  return <section className="hero" aria-labelledby="judul">
    <div className="hero-content shell">
      <div className="hero-copy">
        <h1 id="judul">{content.heroTitle}</h1>
        {reducedMotion ? <p className="lead">{content.heroLead}</p> : <BlurText key={content.heroLead} className="lead" text={content.heroLead} trigger="load" delay={18} blur={3} distance={8} stepDuration={0.3} /> }
        <div className="hero-cta">
          <a className="button-primary" href={contactHref}>{t.cta} <Arrow /></a>
          <a className="line-link hero-action" href="#showcase">{t.explore} <Arrow down /></a>
        </div>
        <p className="hero-note">{t.ctaNote} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </div>
      <div className="hero-identity" ref={identity}>
        {featured?.image ? (
          <figure className="hero-work">
            <img src={featured.image} alt={featured[`${language}Text`]?.title || t.projectImage} />
            <figcaption><span>{featured.year}</span><strong>{featured[`${language}Text`]?.title}</strong></figcaption>
          </figure>
        ) : (
          <img src={study} alt={t.studyAlt} width="640" height="640" />
        )}
      </div>
    </div>
  </section>;
}

function StockDemo() {
  const [sold, setSold] = useState(false);
  const { t } = useLanguage();
  const stage = useRef(null);
  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches).current;
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] });
  const parallax = useTransform(scrollYProgress, [0, 1], [46, -46]);
  const flow = useTransform(scrollYProgress, [0.15, 0.7], ['0%', '100%'], { clamp: true });
  return <section className="section demo shell" id="demo" tabIndex={-1} aria-labelledby="demo-title" ref={stage}>
    <div className="demo-intro">
      <h2 id="demo-title">{t.demo}</h2><p>{t.demoText}</p>
      <button className="demo-button" type="button" onClick={() => setSold(!sold)}>{sold ? t.reset : t.simulate} <Arrow /></button>
    </div>
    <motion.div className="stock-parallax" style={reduced ? undefined : { y: parallax }}>
    <figure className="stock" data-sold={sold}>
      <figcaption><span className="label">{t.stock}</span><span>{t.connected}</span></figcaption>
      <ol className="pipeline" aria-label={t.stock}>
        <li><span className="label">{t.cashier}</span><strong className="stat">{sold ? 11 : 12}</strong><span className="unit">{t.unit}</span></li>
        <li className="relay"><span className="label">{t.api}</span>
          <span className="wire" aria-hidden="true"><motion.span className="wire-flow" style={{ width: sold ? '100%' : reduced ? '100%' : flow }} /></span>
          <span className="relay-status">{sold ? t.sent : t.ready}</span></li>
        <li><span className="label">{t.web}</span><strong className="stat">{sold ? 11 : 12}</strong><span className="unit">{t.unit}</span></li>
      </ol>
      <dl className="comparison">
        <div><dt>{t.connected}</dt><dd>{sold ? 11 : 12} {t.unit}</dd></div>
        <div><dt>{t.disconnected}</dt><dd>12 {t.unit} <small>{sold ? t.stale : t.manual}</small></dd></div>
      </dl>
      <p className="sr-only" role="status">{sold ? t.liveSold : t.liveReady}</p>
    </figure>
    </motion.div>
  </section>;
}

function Services() {
  const content = useContent();
  return <section className="services" id="layanan" tabIndex={-1} aria-labelledby="services-title">
    <div className="section shell services-grid">
      <div><h2 id="services-title">{content.servicesTitle}</h2><p className="editorial">{content.servicesIntro}</p></div>
      <ul className="service-list">
        {content.services.map((service, index) => <li key={index}><h3>{service.title}</h3><p>{service.description}</p></li>)}
      </ul>
    </div>
  </section>;
}

function Showcase({ projects }) {
  const { language, t } = useLanguage();
  return <section className="showcase shell section" id="showcase" tabIndex={-1} aria-labelledby="showcase-title">
    <div className="showcase-head"><h2 id="showcase-title">{t.projects}</h2><span className="showcase-count">{String(projects.length).padStart(2, '0')}</span></div>
    {projects.length === 0 ? <p className="showcase-empty">{t.empty}</p> : <div className="showcase-list">
      {projects.map((item) => <article className="showcase-item" key={item.id}>
        {item.image ? <img src={item.image} alt={item[`${language}Text`]?.title || t.projectImage} loading="lazy" /> : <div className="showcase-placeholder">{t.noImage}</div>}
        <div className="showcase-meta"><p>{item.year}</p><h3>{item[`${language}Text`]?.title}</h3><p>{item[`${language}Text`]?.caption}</p></div>
      </article>)}
    </div>}
  </section>;
}

function App() {
  const [language, changeLanguage] = useState(() => {
    try { return localStorage.getItem('sambung-language') === 'en' ? 'en' : 'id'; } catch { return 'id'; }
  });
  const [data, setData] = useState(defaults);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const t = labels[language];
  const setLanguage = (value) => { changeLanguage(value); try { localStorage.setItem('sambung-language', value); } catch { /* Preference is optional. */ } };
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/content', { signal: controller.signal }).then(response => {
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Content unavailable');
      return response.json();
    }).then(result => {
      if (!result || !['id', 'en'].every(locale => result[locale] && ['heroTitle', 'heroLead', 'servicesTitle', 'servicesIntro'].every(key => typeof result[locale][key] === 'string') && Array.isArray(result[locale].services) && result[locale].services.every(item => item && typeof item.title === 'string' && typeof item.description === 'string')) || !Array.isArray(result.showcase)) throw new Error('Invalid content');
      setData(result); setFailed(false);
    }).catch(error => { if (error.name !== 'AbortError') setFailed(true); });
    return () => controller.abort();
  }, [attempt]);
  const featured = (data.showcase ?? []).find((item) => item.image);
  return <LanguageContext.Provider value={{ language, setLanguage, t }}><ContentContext.Provider value={data[language] ?? defaults[language]}>
    {failed && <div className="content-warning" role="status">{t.unavailable} <button type="button" onClick={() => retry(attempt + 1)}>{t.retry}</button></div>}
    <a href="#isi" className="skip-link">{t.skip}</a>
    <div id="awal"><Header /></div>
    <main id="isi" tabIndex={-1}><Hero featured={featured} /><Showcase projects={data.showcase ?? []} /><Services /><StockDemo /></main>
    <footer className="footer shell" id="kontak" tabIndex={-1} aria-labelledby="contact-title">
      <div className="footer-main">
        <h2 id="contact-title">{t.contactTitle}</h2>
        <p>{t.contactText}</p>
        <a className="button-primary footer-cta" href={contactHref}>{t.cta} <Arrow /></a>
        <p className="footer-mail">{t.ctaNote} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </div>
      <div className="footer-rail"><a className="line-link" href="#awal">{t.back} <Arrow down /></a><span className="label">Sambung</span></div>
    </footer>
  </ContentContext.Provider></LanguageContext.Provider>;
}

if (window.location.pathname === '/admin') {
  import('./admin.jsx').then(({ default: Admin }) => createRoot(document.getElementById('root')).render(<Admin />));
} else {
  createRoot(document.getElementById('root')).render(<App />);
}
