import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Lenis from "lenis";
import MicroSlats from "./components/MicroSlats.jsx";
import symbol from "../web-assets/sambung-symbol-dark.png";
import { defaults, labels } from "./content.js";
import { extraCopy, defaultHomeLayout, validHomeLayout, validHomeSections, visualCss } from "./home-sections.js";
import { projectLinks, validLink } from "./project-links.js";
import HomeTextSection from "./HomeTextSection.jsx";
import "./editorial.css";
import "./experience.css";

const DEFAULT_CONTACT_EMAIL = defaults.contactEmail;
const contactHrefFor = (email) =>
  `mailto:${email}?subject=${encodeURIComponent("Proyek baru bersama Sambung")}`;
const WHATSAPP_NUMBER = "6289696100068";
const WHATSAPP_DISPLAY = "+62 896-9610-0068";
const whatsappHref = (language, context = "") => {
  const base =
    language === "en"
      ? "Hi Sambung, I'd like to discuss a project."
      : "Halo Sambung, saya ingin berdiskusi tentang proyek.";
  const detail = context
    ? language === "en"
      ? ` My situation: ${context}.`
      : ` Kondisi kami: ${context}.`
    : "";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(base + detail)}`;
};
const LanguageContext = React.createContext(null);
const ContentContext = React.createContext(null);
function useLanguage() {
  return React.useContext(LanguageContext);
}
function useContent() {
  return React.useContext(ContentContext);
}

function Arrow({ down = false }) {
  return (
    <svg
      className="arrow"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d={down ? "M10 3v13m-5-5 5 5 5-5" : "M4 16 16 4M7 4h9v9"} />
    </svg>
  );
}

function SiteNav() {
  const { language, setLanguage, t } = useLanguage();
  const content = useContent();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isProject = window.location.pathname.startsWith("/showcase/");
  const route = isProject ? "/#" : "#";
  const homeHref = "/";
  const contactEmail = content.contactEmail || DEFAULT_CONTACT_EMAIL;
  const contactHref = contactHrefFor(contactEmail);
  const visible = (id) => content.homeLayout?.find((item) => item.id === id)?.visible !== false;
  const links = [
    ...(visible("showcase") ? [[`${route}showcase`, t.work]] : []),
    ...(visible("services") ? [[`${route}layanan`, t.services]] : []),
    ...(visible("guide") ? [[`${route}demo`, t.guide]] : []),
    [`${route}kontak`, t.contact],
  ];
  const mainLabel = language === "id" ? "Navigasi utama" : "Main navigation";
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const lenis = window.__sambungLenis;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop?.();
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start?.();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <>
      <header
        className={`site-nav${scrolled ? " is-scrolled" : ""}`}
        id="awal"
        data-open={open ? "true" : undefined}
      >
        <div className="site-nav-inner">
          <a
            className="nav-brand"
            href={homeHref}
            aria-label={
              language === "id" ? "Sambung, ke awal" : "Sambung, back to top"
            }
          >
            <img src={symbol} alt="" width="32" height="32" />
            <span className="nav-wordmark">Sambung</span>
          </a>
          <button
            className="site-menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? t.close : t.menu}
            onClick={() => setOpen((value) => !value)}
          >
            <span
              className={`site-menu-icon${open ? " is-open" : ""}`}
              aria-hidden="true"
            >
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>
      <div
        id="site-menu"
        className="site-menu"
        hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label={mainLabel}
      >
        <div className="site-menu-inner shell">
          <nav className="site-menu-links" aria-label={mainLabel}>
            {links.map(([href, label], index) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>
                <span className="site-menu-index mono" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{label}</span>
                <span className="site-menu-arrow" aria-hidden="true">
                  <Arrow />
                </span>
              </a>
            ))}
          </nav>
          <div className="site-menu-foot">
            <div className="lang-switch" role="group" aria-label={t.navLangLabel}>
              <button
                type="button"
                lang="id"
                aria-pressed={language === "id"}
                onClick={() => setLanguage("id")}
              >
                ID
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                lang="en"
                aria-pressed={language === "en"}
                onClick={() => setLanguage("en")}
              >
                EN
              </button>
            </div>
            <div className="site-menu-contacts">
              <a
                className="site-menu-mail"
                href={whatsappHref(language)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="mono">WA</span> {WHATSAPP_DISPLAY}
              </a>
              <a className="site-menu-mail" href={contactHref}>
                <span className="mono">{t.emailLabel}</span> {contactEmail}
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ServiceTicker() {
  const { t } = useLanguage();
  const content = useContent();
  const items = [
    ...(content.services || []).map((service) => service.title),
    t.heroLabel,
    t.tagline,
  ].filter(Boolean);
  const repeated = [...items, ...items, ...items];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[0, 1].map((group) => (
          <div className="ticker-group" key={group}>
            {repeated.map((label, index) => (
              <span className="ticker-item" key={`${group}-${index}`}>
                {label}
                <span className="ticker-dot" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  const { t } = useLanguage();
  const content = useContent();
  const preview = content.preview;
  const showShowcase = content.homeLayout?.find((item) => item.id === "showcase")?.visible !== false;
  const words = (content.heroTitle || "").trim().split(/\s+/).filter(Boolean);
  const titleTail = words.length > 1 ? words.pop() : "";
  const titleHead = words.join(" ");
  const nextAnchor = showShowcase ? "#showcase" : "#layanan";
  return (
    <>
      <section className="hero" aria-labelledby="judul">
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
            interactive={!preview}
            cursorStrength={0.8}
            cursorSize={46}
            swirl={0.6}
            trail={1.6}
            intro={false}
          />
        </div>
        <div className="hero-content shell">
          <h1 id="judul">
            {titleHead}
            {titleHead && titleTail ? " " : ""}
            {titleTail ? <em>{titleTail}</em> : null}
          </h1>
          <a className="hero-scroll mono" href={nextAnchor}>
            <span>{t.scroll}</span>
            <span className="hero-scroll-mark" aria-hidden="true">
              <Arrow down />
            </span>
          </a>
        </div>
      </section>
      <ServiceTicker />
    </>
  );
}

function NeedsGuide({ chapter }) {
  const { language, t } = useLanguage();
  return (
    <section className="section demo shell" id="demo" tabIndex={-1} aria-labelledby="demo-title">
      <div className="demo-intro" data-reveal>
        <div className="chapter-label">
          <span className="chapter-index">{chapter}</span>
          <span className="chapter-rule" aria-hidden="true" />
          <span>{t.guide}</span>
        </div>
        <h2 id="demo-title">{t.needsTitle}</h2>
        <p>{t.needsIntro}</p>
      </div>
      <div className="needs-guide" data-reveal style={{ "--reveal-delay": "100ms" }}>
        <div className="guide-head mono" aria-hidden="true">
          <span>{t.guideConditionLabel}</span>
          <span>{t.guideApproachLabel}</span>
        </div>
        <ol className="guide-list">
          {t.needsOptions.map((option, index) => {
            const conversation = `${option.service} — ${option.label}`;
            const link = whatsappHref(language, conversation);
            return (
              <li className="guide-row" key={index}>
                <span className="guide-row-index mono" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="guide-condition">
                  <h3>{option.label}</h3>
                </div>
                <span className="guide-connector" aria-hidden="true">
                  <svg viewBox="0 0 32 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M2 12h26M20 5l8 7-8 7" />
                  </svg>
                </span>
                <div className="guide-approach">
                  <span className="guide-service mono">
                    <span className="signal" aria-hidden="true" />
                    {option.service}
                  </span>
                  <p>{option.description}</p>
                </div>
                <a
                  className="guide-wa"
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.whatsappCta}: ${option.label}`}
                >
                  {t.whatsappCta} <Arrow />
                </a>
              </li>
            );
          })}
        </ol>
        <p className="guide-note">{t.needsNote}</p>
      </div>
    </section>
  );
}

function Services({ chapter }) {
  const { t } = useLanguage();
  const content = useContent();
  const services = content.services || [];
  const listRef = React.useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const list = listRef.current;
    if (!list || !services.length || !("IntersectionObserver" in window)) return undefined;
    const items = [...list.querySelectorAll("li")];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const next = Number(entry.target.dataset.index);
            if (!Number.isNaN(next)) setActive(next);
          }
        }
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: 0 },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [services]);
  useEffect(() => {
    if (active >= services.length) setActive(0);
  }, [active, services.length]);
  return (
    <section
      className="services"
      id="layanan"
      tabIndex={-1}
      aria-labelledby="services-title"
    >
      <div className="section shell services-grid">
        <div className="services-intro">
          <div className="chapter-label">
            <span className="chapter-index">{chapter}</span>
            <span className="chapter-rule" aria-hidden="true" />
            <span>{t.services}</span>
          </div>
          <h2 id="services-title">{content.servicesTitle}</h2>
          <p className="editorial">{content.servicesIntro}</p>
          <div className="services-counter" aria-hidden="true">
            <span className="services-counter-current">
              {String(active + 1).padStart(2, "0")}
            </span>
            <span className="services-counter-total">
              / {String(services.length).padStart(2, "0")}
            </span>
          </div>
        </div>
        <ol className="service-list" ref={listRef}>
          {services.map((service, index) => (
            <li
              key={index}
              data-index={index}
              className={active === index ? "is-active" : ""}
            >
              <span className="service-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="service-body">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Showcase({ projects, chapter }) {
  const { language, t } = useLanguage();
  const total = String(projects.length).padStart(2, "0");
  return (
    <section
      className="showcase shell section"
      id="showcase"
      tabIndex={-1}
      aria-labelledby="showcase-title"
    >
      <div className="showcase-head" data-reveal>
        <div>
          <div className="chapter-label">
            <span className="chapter-index">{chapter}</span>
            <span className="chapter-rule" aria-hidden="true" />
            <span>{t.projects}</span>
          </div>
          <h2 id="showcase-title">{t.projects}</h2>
        </div>
        <span className="showcase-count" aria-hidden="true">
          {total}
        </span>
      </div>
      {projects.length === 0 ? (
        <p className="showcase-empty">{t.empty}</p>
      ) : (
        <div className="showcase-list">
          {projects.map((item, index) => {
            const text = item[`${language}Text`] || item.enText || {};
            const title = text.title || item.enText?.title || "";
            const summary = text.caption || text.description || "";
            const number = String(index + 1).padStart(2, "0");
            const href = `/showcase/${encodeURIComponent(item.id)}`;
            return (
              <article
                className={`showcase-project${index % 2 === 1 ? " is-flipped" : ""}`}
                key={item.id}
              >
                {item.image ? (
                  <a
                    className="showcase-stage"
                    href={href}
                    aria-label={`${t.viewDetail}: ${title}`}
                    data-reveal
                  >
                    <img src={item.image} alt={title || t.projectImage} loading="lazy" />
                    <span className="showcase-stage-caption mono">
                      FIG. {number} — {title}
                    </span>
                  </a>
                ) : (
                  <div className="showcase-stage showcase-stage--empty" data-reveal>
                    <span className="mono">{t.noImage}</span>
                  </div>
                )}
                <div
                  className="showcase-detail"
                  data-reveal
                  style={{ "--reveal-delay": "120ms" }}
                >
                  <p className="showcase-detail-meta">
                    <span>{item.year}</span>
                    <span>{number} / {total}</span>
                  </p>
                  <h3>{title}</h3>
                  {summary && <p className="showcase-caption">{summary}</p>}
                  {item.stack?.length > 0 && (
                    <div className="showcase-stack">
                      <span className="label">{t.stackLabel}</span>
                      <ul>
                        {item.stack.map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <a className="button-primary showcase-link" href={href}>
                    {t.viewDetail} <Arrow />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ProjectPage({ id, loaded, projects }) {
  const { language, t } = useLanguage();
  const showWork = useContent().homeLayout.some((section) => section.id === 'showcase' && section.visible);
  const item = projects.find((entry) => entry.id === id);
  const text = item?.[`${language}Text`] || {};
  const title = text.title || item?.enText?.title || "";

  if (!loaded)
    return (
      <section className="project-page shell section" aria-busy="true">
        <p role="status">{t.projectLoading}</p>
      </section>
    );
  if (!item)
    return (
      <section className="project-page shell section">
        <a className="project-back" href={showWork ? "/#showcase" : "/"}>
          <span aria-hidden="true">←</span> {showWork ? t.backToShowcase : (language === "id" ? "Beranda" : "Home")}
        </a>
        <h1>{t.projectNotFound}</h1>
        <p className="project-long">{t.projectNotFoundText}</p>
      </section>
    );

  const links = projectLinks(item, t.visitSite).filter(validLink);
  const description = (text.description || "").trim() || text.caption || "";
  const gallery = Array.isArray(item.gallery)
    ? item.gallery.filter(Boolean)
    : [];
  return (
    <article
      className="project-page shell section"
      aria-labelledby="project-title"
    >
      <a className="project-back" href={showWork ? "/#showcase" : "/"}>
        <span aria-hidden="true">←</span> {showWork ? t.backToShowcase : (language === "id" ? "Beranda" : "Home")}
      </a>
      <header className="project-head" data-reveal>
        <div className="project-meta">
          <span>{item.year}</span>
          {item.stack?.length > 0 && (
            <div className="showcase-stack">
              <span className="label">{t.stackLabel}</span>
              <ul>
                {item.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <h1 id="project-title">{title}</h1>
        {links.length > 0 && (
          <div className="project-actions">
            {links.map((link, index) => (
              <a key={link.id} className={index ? "line-link" : "button-primary"}
                href={link.url} target="_blank" rel="noopener noreferrer">
                <span>{link.label}</span> <Arrow />
              </a>
            ))}
          </div>
        )}
      </header>
      {item.image && (
        <figure className="project-cover" data-reveal>
          <img src={item.image} alt={`${title} — ${t.projectImage}`} />
        </figure>
      )}
      {description && (
        <div className="project-body" data-reveal>
          <p className="project-long">{description}</p>
        </div>
      )}
      {gallery.length > 0 && (
        <section
          className="project-gallery"
          aria-labelledby="project-gallery-title"
        >
          <h2 id="project-gallery-title">{t.projectGallery}</h2>
          <ul>
            {gallery.map((src, i) => (
              <li key={`${src}-${i}`} data-reveal>
                <img
                  src={src}
                  alt={`${title} — ${t.projectImage} ${i + 1}`}
                  loading="lazy"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function Faq({ chapter }) {
  const { t } = useLanguage();
  const content = useContent();
  const title = content.faqTitle || t.faqTitle;
  const items =
    Array.isArray(content.faq) && content.faq.length > 0 ? content.faq : t.faq;
  return (
    <section className="faq shell section" id="faq" aria-labelledby="faq-title">
      <div className="faq-grid">
        <div data-reveal>
          <div className="chapter-label">
            <span className="chapter-index">{chapter}</span>
            <span className="chapter-rule" aria-hidden="true" />
            <span>FAQ</span>
          </div>
          <h2 id="faq-title">{title}</h2>
        </div>
        <div className="faq-list">
          {items.map((entry, index) => (
            <details
              className="faq-item"
              key={entry.q}
              data-reveal
              style={{ "--reveal-delay": `${Math.min(index, 5) * 55}ms` }}
            >
              <summary>{entry.q}</summary>
              <p>{entry.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function App() {
  const projectMatch = /^\/showcase\/([^/]+)\/?$/.exec(
    window.location.pathname,
  );
  let projectId = null;
  if (projectMatch) {
    try {
      projectId = decodeURIComponent(projectMatch[1]);
    } catch {
      projectId = projectMatch[1];
    }
  }
  const [language, changeLanguage] = useState(() => {
    try {
      return localStorage.getItem("sambung-language") === "en" ? "en" : "id";
    } catch {
      return "id";
    }
  });
  const preview = new URLSearchParams(window.location.search).get('cms-preview') === '1' && window.parent !== window;
  const structuredData = React.useRef(document.querySelector('script[type="application/ld+json"]')?.textContent);
  useEffect(() => {
    if (preview) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true });
    let frame;
    const loop = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    window.__sambungLenis = lenis;
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      delete window.__sambungLenis;
    };
  }, [preview]);
  const [data, setData] = useState(defaults);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (preview) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (!("IntersectionObserver" in window)) return undefined;
    const root = document.documentElement;
    root.classList.add("scroll-anim");
    const nodes = Array.from(document.querySelectorAll("[data-reveal]:not(.is-visible)"));
    if (!nodes.length) return () => root.classList.remove("scroll-anim");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      root.classList.remove("scroll-anim");
    };
  }, [preview, loaded, data, language, projectId]);
  const t = React.useMemo(() => {
    const copy = { ...labels[language] };
    for (const key of extraCopy) copy[key] = data[language]?.[key] || copy[key];
    return copy;
  }, [language, data]);
  const setLanguage = (value) => {
    changeLanguage(value);
    try {
      localStorage.setItem("sambung-language", value);
    } catch {
      /* Preference is optional. */
    }
  };
  useEffect(() => {
    const copy = labels[language] ?? labels.id;
    const content = data[language] ?? defaults[language];
    const baseTitle = content.metaTitle || copy.metaTitle;
    const baseDescription = content.metaDescription || copy.metaDescription;
    document.documentElement.lang = language;
    const setMeta = (selector, value) =>
      document.querySelector(selector)?.setAttribute("content", value);
    setMeta(
      'meta[property="og:locale"]',
      language === "en" ? "en_US" : "id_ID",
    );
    setMeta(
      'meta[property="og:locale:alternate"]',
      language === "en" ? "id_ID" : "en_US",
    );
    const project = projectId
      ? (data.showcase || []).find((entry) => entry.id === projectId)
      : null;
    const canonical = document.querySelector('link[rel="canonical"]');
    let effectiveTitle = baseTitle;
    let effectiveDescription = baseDescription;
    if (project) {
      const projectText = project[`${language}Text`] || {};
      effectiveTitle = `${projectText.title || project.enText?.title || "Proyek"} — Sambung`;
      effectiveDescription = (
        projectText.description ||
        projectText.caption ||
        baseDescription
      ).slice(0, 300);
      if (canonical)
        canonical.href = `${window.location.origin}/showcase/${encodeURIComponent(project.id)}`;
    } else {
      if (canonical) canonical.href = `${window.location.origin}/`;
      if (projectId) effectiveTitle = `${copy.projectNotFound} — Sambung`;
    }
    document.title = effectiveTitle;
    setMeta('meta[name="description"]', effectiveDescription);
    setMeta('meta[property="og:title"]', effectiveTitle);
    setMeta('meta[property="og:description"]', effectiveDescription);
    setMeta('meta[name="twitter:title"]', effectiveTitle);
    setMeta('meta[name="twitter:description"]', effectiveDescription);
    const ld = document.querySelector('script[type="application/ld+json"]');
    if (ld) {
      try {
        const graph = JSON.parse(structuredData.current);
        const nodes = Array.isArray(graph["@graph"]) ? graph["@graph"] : [];
        const page = nodes.find((node) => node["@type"] === "WebPage");
        if (page) {
          page.name = effectiveTitle;
          page.description = effectiveDescription;
        }
        const faqNode = nodes.find((node) => node["@type"] === "FAQPage");
        const faqSections = validHomeSections(data.homeSections || []) ? (data.homeSections || []) : [];
        const faqLayout = validHomeLayout(data.homeLayout, faqSections) ? data.homeLayout : defaultHomeLayout(faqSections);
        if (projectId || faqLayout.find((item) => item.id === 'faq')?.visible === false) {
          graph["@graph"] = nodes.filter((node) => node["@type"] !== "FAQPage");
        } else if (faqNode) {
          faqNode.inLanguage = language;
          const entries =
            Array.isArray(content.faq) && content.faq.length > 0
              ? content.faq
              : copy.faq;
          faqNode.mainEntity = entries.map((entry) => ({
            "@type": "Question",
            name: entry.q,
            acceptedAnswer: { "@type": "Answer", text: entry.a },
          }));
        }
        ld.textContent = JSON.stringify(graph);
      } catch {
        /* Keep the static structured data if parsing fails. */
      }
    }
  }, [language, data, loaded, projectId]);
  useEffect(() => {
    if (!preview) return;
    const receive = (event) => {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'sambung-preview') return;
      setData(event.data.data);
      changeLanguage(event.data.language === 'en' ? 'en' : 'id');
      setLoaded(true);
    };
    window.addEventListener('message', receive);
    window.parent.postMessage({ type: 'sambung-ready' }, window.location.origin);
    return () => window.removeEventListener('message', receive);
  }, [preview]);
  useEffect(() => {
    if (preview) return;
    const controller = new AbortController();
    setLoaded(false);
    fetch("/api/content", { signal: controller.signal })
      .then((response) => {
        if (
          !response.ok ||
          !response.headers.get("content-type")?.includes("application/json")
        )
          throw new Error("Content unavailable");
        return response.json();
      })
      .then((result) => {
        if (
          !result ||
          !["id", "en"].every(
            (locale) =>
              result[locale] &&
              ["heroTitle", "heroLead", "servicesTitle", "servicesIntro"].every(
                (key) => typeof result[locale][key] === "string",
              ) &&
              Array.isArray(result[locale].services) &&
              result[locale].services.every(
                (item) =>
                  item &&
                  typeof item.title === "string" &&
                  typeof item.description === "string",
              ),
          ) ||
          !Array.isArray(result.showcase)
        )
          throw new Error("Invalid content");
        setData(result);
        setFailed(false);
        setLoaded(true);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setFailed(true);
          setLoaded(true);
        }
      });
    return () => controller.abort();
  }, [attempt]);
  const sections = validHomeSections(data.homeSections || []) ? (data.homeSections || []) : [];
  const layout = validHomeLayout(data.homeLayout, sections) ? data.homeLayout : defaultHomeLayout(sections);
  const showcase = data.showcase ?? defaults.showcase ?? [];
  const contactEmail = data.contactEmail || defaults.contactEmail;
  const visibleLayout = layout.filter((item) => item.visible);
  let chapterTotal = 0;
  const chapterFor = visibleLayout.map((item) => {
    if (item.id === "hero") return null;
    chapterTotal += 1;
    return String(chapterTotal).padStart(2, "0");
  });
  const footerChapter = String(chapterTotal + 1).padStart(2, "0");
  const homeRoute = projectId ? "/#" : "#";
  const footerNavMap = {
    showcase: [`${homeRoute}showcase`, t.work],
    services: [`${homeRoute}layanan`, t.services],
    guide: [`${homeRoute}demo`, t.guide],
    faq: [`${homeRoute}faq`, "FAQ"],
  };
  const footerLinks = visibleLayout.map((item) => footerNavMap[item.id]).filter(Boolean);
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <ContentContext.Provider
        value={{ ...(data[language] ?? defaults[language]), contactEmail, preview, homeLayout: layout }}
      >
        {!projectId && <style>{visualCss(data.homeVisual || {})}</style>}
        {failed && (
          <div className="content-warning" role="status">
            {t.unavailable}{" "}
            <button type="button" onClick={() => retry(attempt + 1)}>
              {t.retry}
            </button>
          </div>
        )}
        <a href="#isi" className="skip-link">
          {t.skip}
        </a>
        <SiteNav />
        <main id="isi" tabIndex={-1}>
          {projectId ? (
            <ProjectPage id={projectId} loaded={loaded} projects={showcase} />
          ) : (
            visibleLayout.map((item, position) => {
              const chapter = chapterFor[position];
              const section = sections.find((entry) => `text:${entry.id}` === item.id);
              const builtIn = {
                hero: <Hero />,
                showcase: <Showcase projects={showcase} chapter={chapter} />,
                services: <Services chapter={chapter} />,
                guide: <NeedsGuide chapter={chapter} />,
                faq: <Faq chapter={chapter} />,
              };
              return <React.Fragment key={item.id}>{section ? <HomeTextSection section={section} language={language} /> : builtIn[item.id]}</React.Fragment>;
            })
          )}
        </main>
        <footer
          className="footer shell"
          id="kontak"
          tabIndex={-1}
          aria-labelledby="contact-title"
        >
          <div className="footer-main" data-reveal>
            <div className="chapter-label">
              <span className="chapter-index">{footerChapter}</span>
              <span className="chapter-rule" aria-hidden="true" />
              <span>{t.contact}</span>
            </div>
            <h2 id="contact-title">{t.contactTitle}</h2>
            <p>{t.contactText}</p>
            <a
              className="button-primary footer-cta"
              href={whatsappHref(language)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.cta} <Arrow />
            </a>
            <div className="footer-contacts">
              <p className="footer-mail">{t.ctaNote}</p>
              <a
                className="footer-contact-link"
                href={whatsappHref(language)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="footer-contact-label mono">{t.whatsappLabel}</span>
                <span className="footer-contact-value">{WHATSAPP_DISPLAY}</span>
                <Arrow />
              </a>
              <a className="footer-contact-link" href={`mailto:${contactEmail}`}>
                <span className="footer-contact-label mono">{t.emailLabel}</span>
                <span className="footer-contact-value">{contactEmail}</span>
              </a>
            </div>
          </div>
          <nav className="footer-nav" aria-label={t.footerNavLabel} data-reveal>
            <div className="footer-nav-links">
              {footerLinks.map(([href, label], index) => (
                <a key={href} href={href}>
                  <span className="footer-nav-index mono" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {label}
                </a>
              ))}
            </div>
            <a className="footer-top-link mono" href="#awal">
              {t.backToTop} <span aria-hidden="true">↑</span>
            </a>
          </nav>
          <div className="footer-wordmark" aria-hidden="true" data-reveal style={{ "--reveal-delay": "120ms" }}>
            Sambung<span>.</span>
          </div>
          <div className="footer-rail">
            <div className="footer-brand">
              <img src={symbol} alt="Sambung" width="36" height="36" />
              <span className="footer-tagline">{t.tagline}</span>
            </div>
            <span className="footer-copy">
              © {new Date().getFullYear()} Sambungin
            </span>
          </div>
        </footer>
      </ContentContext.Provider>
    </LanguageContext.Provider>
  );
}

if (window.location.pathname === "/admin") {
  import("./admin.jsx").then(({ default: Admin }) =>
    createRoot(document.getElementById("root")).render(<Admin />),
  );
} else {
  createRoot(document.getElementById("root")).render(<App />);
}
