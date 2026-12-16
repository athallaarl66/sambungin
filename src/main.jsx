import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useScroll, useTransform } from 'motion/react';
import BlurText from './components/BlurText.jsx';
import MicroSlats from './components/MicroSlats.jsx';
import MorphSlider from './components/MorphSlider.jsx';
import CardNav from './components/CardNav.jsx';
import symbol from '../web-assets/sambung-symbol-dark.png';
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

function SiteNav() {
  const { language, setLanguage, t } = useLanguage();
  const content = useContent();
  const items = React.useMemo(() => [
    {
      label: t.work,
      description: t.navWorkDesc,
      links: [
        { label: t.navShowcase, href: '#showcase' },
        { label: t.navDemo, href: '#demo' },
      ],
    },
    {
      label: t.services,
      description: t.navServicesDesc,
      links: content.services.map((service) => ({ label: service.title, href: '#layanan' })),
    },
    {
      label: t.contact,
      description: t.navContactDesc,
      links: [{ label: CONTACT_EMAIL, href: contactHref }],
    },
    {
      label: t.navLangLabel,
      description: t.navLangDesc,
      links: [
        { label: `Indonesia${language === 'id' ? ` · ${t.langCurrent}` : ''}`, ariaLabel: 'Ganti bahasa ke Indonesia' },
        { label: `English${language === 'en' ? ` · ${t.langCurrent}` : ''}`, ariaLabel: 'Switch language to English' },
      ],
    },
  ], [content, language, t]);
  const links = [
    ['#showcase', t.work],
    ['#layanan', t.services],
    ['#kontak', t.contact],
  ];
  const mainLabel = language === 'id' ? 'Navigasi utama' : 'Main navigation';
  return <header className="site-nav" id="awal">
    <div className="site-nav-desktop">
      <a className="nav-brand" href="#awal" aria-label={language === 'id' ? 'Sambung, ke awal' : 'Sambung, back to top'}>
        <img src={symbol} alt="" width="36" height="36" />
      </a>
      <nav className="site-links" aria-label={mainLabel}>
        {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <div className="lang-switch" role="group" aria-label={t.navLangLabel}>
        <button type="button" lang="id" aria-pressed={language === 'id'} onClick={() => setLanguage('id')}>ID</button>
        <span aria-hidden="true">/</span>
        <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
      </div>
    </div>
    <CardNav
      className="site-nav-mobile"
      logo={<span className="nav-brand"><img src={symbol} alt="" width="30" height="30" /></span>}
      logoAlt={language === 'id' ? 'Sambung, ke awal' : 'Sambung, back to top'}
      logoHref="#awal"
      items={items}
      theme="dark"
      surface="glass"
      openOn="click"
      cardEffect="rise"
      stagger={0.1}
      bounce={0.16}
      speed={0.9}
      cardHeight={188}
      ariaLabel={mainLabel}
      menuOpenLabel={t.menu}
      menuCloseLabel={t.close}
      style={{ '--cn-max': 'none' }}
      onLinkClick={(link) => {
        if (link.label.startsWith('Indonesia')) setLanguage('id');
        else if (link.label.startsWith('English')) setLanguage('en');
      }}
    />
  </header>;
}

function Hero() {
  const { t } = useLanguage();
  const content = useContent();
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (event) => setReducedMotion(event.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  return <section className="hero" aria-labelledby="judul">
    <div className="hero-field" aria-hidden="true">
      <MicroSlats
        preset="tide"
        color="#43b0a8"
        glintColor="#9be7e0"
        backgroundColor="transparent"
        slatWidth={9}
        slatHeight={28}
        gap={5}
        roundness={0.65}
        speed={0.35}
        scale={1.2}
        glint={0.45}
        contrast={1.2}
        perspective={0.55}
        fog={0.6}
        cursorStrength={0.8}
        cursorSize={46}
        swirl={0.6}
        trail={1.6}
        intro
        introDuration={1.8}
      />
    </div>
    <div className="hero-content shell">
      {reducedMotion ? <h1 id="judul">{content.heroTitle}</h1> : <BlurText as="h1" id="judul" key={content.heroTitle} text={content.heroTitle} trigger="load" effect="blur" delay={35} blur={5} distance={16} stepDuration={0.4} />}
      {reducedMotion ? <p className="lead">{content.heroLead}</p> : <BlurText key={content.heroLead} effect="focus" className="lead" text={content.heroLead} trigger="load" delay={40} blur={4} distance={0} stepDuration={0.35} /> }
      <div className="hero-cta">
        <a className="button-primary" href={contactHref}>{t.cta} <Arrow /></a>
        <a className="line-link hero-action" href="#showcase">{t.explore} <Arrow down /></a>
      </div>
      <p className="hero-note">{t.ctaNote} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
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
  const visual = React.useMemo(() => projects.filter((item) => item.image), [projects]);
  const slides = React.useMemo(
    () => visual.map((item) => ({ image: item.image, caption: item[`${language}Text`]?.title || '' })),
    [visual, language],
  );
  const [active, setActive] = useState(0);
  const index = Math.min(active, Math.max(0, visual.length - 1));
  const current = visual[index];
  useEffect(() => { if (active >= visual.length) setActive(0); }, [active, visual.length]);
  const slideKey = visual.map((item) => item.image).join('|');

  return <section className="showcase shell section" id="showcase" tabIndex={-1} aria-labelledby="showcase-title">
    <div className="showcase-head"><h2 id="showcase-title">{t.projects}</h2><span className="showcase-count">{String(projects.length).padStart(2, '0')}</span></div>
    {projects.length === 0 ? <p className="showcase-empty">{t.empty}</p>
      : visual.length === 0 ? <div className="showcase-list">
        {projects.map((item) => <article className="showcase-item" key={item.id}>
          <div className="showcase-placeholder">{t.noImage}</div>
          <div className="showcase-meta"><p>{item.year}</p><h3>{item[`${language}Text`]?.title}</h3><p>{item[`${language}Text`]?.caption}</p></div>
        </article>)}
      </div>
      : <>
        <div className="showcase-slider">
          <MorphSlider
            key={slideKey}
            className="showcase-morph"
            items={slides}
            transition="melt"
            duration={0.8}
            intensity={0.25}
            aberration={0.08}
            drift={0.12}
            autoplay={slides.length > 1}
            autoplayDelay={6}
            loop
            showCaptions={false}
            showControls={slides.length > 1}
            radius={4}
            overlayColor="#0c1012"
            onIndexChange={setActive}
          />
        </div>
        <div className="showcase-detail">
          <p className="showcase-detail-meta"><span>{current?.year}</span><span>{String(index + 1).padStart(2, '0')} / {String(visual.length).padStart(2, '0')}</span></p>
          <h3>{current?.[`${language}Text`]?.title}</h3>
          <p className="showcase-caption">{current?.[`${language}Text`]?.caption}</p>
          {current?.stack?.length > 0 && <div className="showcase-stack">
            <span className="label">{t.stackLabel}</span>
            <ul>{current.stack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
          </div>}
        </div>
      </>}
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
  const showcase = data.showcase ?? defaults.showcase ?? [];
  return <LanguageContext.Provider value={{ language, setLanguage, t }}><ContentContext.Provider value={data[language] ?? defaults[language]}>
    {failed && <div className="content-warning" role="status">{t.unavailable} <button type="button" onClick={() => retry(attempt + 1)}>{t.retry}</button></div>}
    <a href="#isi" className="skip-link">{t.skip}</a>
    <SiteNav />
    <main id="isi" tabIndex={-1}><Hero /><Showcase projects={showcase} /><Services /><StockDemo /></main>
    <footer className="footer shell" id="kontak" tabIndex={-1} aria-labelledby="contact-title">
      <div className="footer-main">
        <h2 id="contact-title">{t.contactTitle}</h2>
        <p>{t.contactText}</p>
        <a className="button-primary footer-cta" href={contactHref}>{t.cta} <Arrow /></a>
        <p className="footer-mail">{t.ctaNote} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </div>
      <div className="footer-rail">
        <div className="footer-brand"><img src={symbol} alt="Sambung" width="36" height="36" /><span className="footer-tagline">{t.tagline}</span></div>
        <span className="footer-copy">© {new Date().getFullYear()} Sambung</span>
      </div>
    </footer>
  </ContentContext.Provider></LanguageContext.Provider>;
}

if (window.location.pathname === '/admin') {
  import('./admin.jsx').then(({ default: Admin }) => createRoot(document.getElementById('root')).render(<Admin />));
} else {
  createRoot(document.getElementById('root')).render(<App />);
}
