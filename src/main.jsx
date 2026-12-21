import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import BlurText from "./components/BlurText.jsx";
import MicroSlats from "./components/MicroSlats.jsx";
import DepthCarousel from "./components/DepthCarousel.jsx";
import CardNav from "./components/CardNav.jsx";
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

function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches,
  );
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

function SiteNav() {
  const { language, setLanguage, t } = useLanguage();
  const content = useContent();
  const isProject = window.location.pathname.startsWith("/showcase/");
  const route = isProject ? "/#" : "#";
  const homeHref = "/";
  const contactEmail = content.contactEmail || DEFAULT_CONTACT_EMAIL;
  const contactHref = contactHrefFor(contactEmail);
  const visible = (id) => content.homeLayout?.find((item) => item.id === id)?.visible !== false;
  const items = React.useMemo(
    () => [
      ...(visible('showcase') || visible('guide') ? [{
        label: t.work,
        description: t.navWorkDesc,
        links: [
          ...(visible('showcase') ? [{ label: t.navShowcase, href: `${route}showcase` }] : []),
          ...(visible('guide') ? [{ label: t.navDemo, href: `${route}demo` }] : []),
        ],
      }] : []),
      ...(visible('services') ? [{
        label: t.services,
        description: t.navServicesDesc,
        links: content.services.map((service) => ({
          label: service.title,
          href: `${route}layanan`,
        })),
      }] : []),
      {
        label: t.contact,
        description: t.navContactDesc,
        links: [{ label: contactEmail, href: contactHref }],
      },
      {
        label: t.navLangLabel,
        description: t.navLangDesc,
        links: [
          {
            label: `Indonesia${language === "id" ? ` · ${t.langCurrent}` : ""}`,
            ariaLabel: "Ganti bahasa ke Indonesia",
          },
          {
            label: `English${language === "en" ? ` · ${t.langCurrent}` : ""}`,
            ariaLabel: "Switch language to English",
          },
        ],
      },
    ],
    [content, language, t, route, contactEmail, contactHref],
  );
  const links = [
    ...(visible('showcase') ? [[`${route}showcase`, t.work]] : []),
    ...(visible('services') ? [[`${route}layanan`, t.services]] : []),
    [`${route}kontak`, t.contact],
  ];
  const mainLabel = language === "id" ? "Navigasi utama" : "Main navigation";
  return (
    <header className="site-nav" id="awal">
      <div className="site-nav-desktop">
        <a
          className="nav-brand"
          href={homeHref}
          aria-label={
            language === "id" ? "Sambung, ke awal" : "Sambung, back to top"
          }
        >
          <img src={symbol} alt="" width="36" height="36" />
        </a>
        <nav className="site-links" aria-label={mainLabel}>
          {links.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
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
      </div>
      <CardNav
        className="site-nav-mobile"
        logo={
          <span className="nav-brand">
            <img src={symbol} alt="" width="30" height="30" />
          </span>
        }
        logoAlt={
          language === "id" ? "Sambung, ke awal" : "Sambung, back to top"
        }
        logoHref={homeHref}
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
        style={{ "--cn-max": "none" }}
        onLinkClick={(link) => {
          if (link.label.startsWith("Indonesia")) setLanguage("id");
          else if (link.label.startsWith("English")) setLanguage("en");
        }}
      />
    </header>
  );
}

function Hero() {
  const { t } = useLanguage();
  const content = useContent();
  const contactEmail = content.contactEmail || DEFAULT_CONTACT_EMAIL;
  const contactHref = contactHrefFor(contactEmail);
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const reducedMotion = reduce || content.preview;
  return (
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
          cursorStrength={0.8}
          cursorSize={46}
          swirl={0.6}
          trail={1.6}
          intro
          introDuration={1.8}
        />
      </div>
      <div className="hero-content shell">
        {reducedMotion || /\S{18}/.test(content.heroTitle) ? (
          <h1 id="judul">{content.heroTitle}</h1>
        ) : (
          <BlurText
            as="h1"
            id="judul"
            key={content.heroTitle}
            text={content.heroTitle}
            trigger="load"
            effect="blur"
            delay={35}
            blur={5}
            distance={16}
            stepDuration={0.4}
          />
        )}
        {reducedMotion || /\S{26}/.test(content.heroLead) ? (
          <p className="lead">{content.heroLead}</p>
        ) : (
          <BlurText
            key={content.heroLead}
            effect="focus"
            className="lead"
            text={content.heroLead}
            trigger="load"
            delay={40}
            blur={4}
            distance={0}
            stepDuration={0.35}
          />
        )}
        <div className="hero-cta">
          <a className="button-primary" href={contactHref}>
            {t.cta} <Arrow />
          </a>
          {content.homeLayout?.find((item) => item.id === 'showcase')?.visible !== false && <a className="line-link hero-action" href="#showcase">
            {t.explore} <Arrow down />
          </a>}
        </div>
        <p className="hero-note">
          {t.ctaNote} <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </p>
      </div>
    </section>
  );
}

function NeedsGuide() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(0);
  const choice = t.needsOptions[selected];
  return (
    <section className="section demo shell" id="demo" tabIndex={-1} aria-labelledby="demo-title">
      <div className="demo-intro">
        <h2 id="demo-title">{t.needsTitle}</h2>
        <p>{t.needsIntro}</p>
      </div>
      <div className="needs-guide">
        <fieldset>
          <legend>{t.needsQuestion}</legend>
          {t.needsOptions.map((option, index) => (
            <label className="needs-option" key={index}>
              <input type="radio" name="need" checked={selected === index} onChange={() => setSelected(index)} />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="needs-result" aria-live="polite" aria-atomic="true">
          <p className="needs-result-label">{t.needsSuggestion}</p>
          <h3>{choice.service}</h3>
          <p>{choice.description}</p>
          <p className="needs-note">{t.needsNote}</p>
        </div>
        <a className="line-link" href="#kontak">{t.needsContact} <Arrow /></a>
      </div>
    </section>
  );
}

function Services() {
  const content = useContent();
  return (
    <section
      className="services"
      id="layanan"
      tabIndex={-1}
      aria-labelledby="services-title"
    >
      <div className="section shell services-grid">
        <div>
          <h2 id="services-title">{content.servicesTitle}</h2>
          <p className="editorial">{content.servicesIntro}</p>
        </div>
        <ul className="service-list">
          {content.services.map((service, index) => (
            <li key={index}>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Showcase({ projects }) {
  const { language, t } = useLanguage();
  const compact = useMediaQuery("(max-width: 48rem)");
  const laptop = useMediaQuery("(max-width: 70rem)");
  const visual = React.useMemo(
    () => projects.filter((item) => item.image),
    [projects],
  );
  const withoutCover = projects.filter((item) => !item.image);
  const slides = React.useMemo(
    () =>
      visual.map((item) => ({
        image: item.image,
        alt:
          item[`${language}Text`]?.title ||
          item.enText?.title ||
          t.projectImage,
      })),
    [visual, language, t.projectImage],
  );
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const index = Math.min(active, Math.max(0, visual.length - 1));
  const current = visual[index];
  const currentText = current?.[`${language}Text`] || {};
  const summary = currentText.caption || currentText.description || "";
  useEffect(() => {
    if (active >= visual.length) setActive(0);
  }, [active, visual.length]);
  const slideKey = visual.map((item) => item.image).join("|");

  return (
    <section
      className="showcase shell section"
      id="showcase"
      tabIndex={-1}
      aria-labelledby="showcase-title"
    >
      <div className="showcase-head">
        <h2 id="showcase-title">{t.projects}</h2>
        <span className="showcase-count">
          {String(projects.length).padStart(2, "0")}
        </span>
      </div>
      {projects.length === 0 ? (
        <p className="showcase-empty">{t.empty}</p>
      ) : null}
      {visual.length > 0 && (
        <>
          <div className="showcase-stage">
            <DepthCarousel
              key={slideKey}
              className="showcase-depth"
              items={slides}
              cardWidth={compact ? 600 : laptop ? 640 : 820}
              cardHeight={compact ? 360 : laptop ? 400 : 480}
              radius={compact ? 12 : 14}
              tint="#05060a"
              depth={compact ? 150 : laptop ? 220 : 280}
              spread={compact ? 16 : laptop ? 100 : 140}
              tilt={compact ? 20 : 24}
              tiltDirection="right"
              perspective={compact ? 1300 : 1500}
              visibleCards={compact ? 3 : 4}
              falloff={0.14}
              blur={3.5}
              duration={700}
              ease="power3.out"
              autoplay={slides.length > 1 && !paused}
              autoplayDelay={6000}
              loop
              showControls={slides.length > 1}
              showIndicators={slides.length > 1}
              onChange={(nextIndex) => setActive(nextIndex)}
              labels={{
                carousel: t.carouselLabel,
                previous: t.previous,
                next: t.next,
                dots: t.carouselDots,
                card: (n, total) => `${t.carouselGoTo} ${n} / ${total}`,
                dot: (n) => `${t.carouselGoTo} ${n}`,
              }}
            />
          </div>
          <div className="showcase-detail">
            <p className="showcase-detail-meta">
              <span>{current?.year}</span>
              <span>
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(visual.length).padStart(2, "0")}
              </span>
            </p>
            <h3>{currentText.title}</h3>
            <p className="showcase-caption">{summary}</p>
            {current?.stack?.length > 0 && (
              <div className="showcase-stack">
                <span className="label">{t.stackLabel}</span>
                <ul>
                  {current.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="showcase-actions">
              <a
                className="button-primary"
                href={`/showcase/${encodeURIComponent(current.id)}`}
              >
                {t.viewDetail} <Arrow />
              </a>
              {slides.length > 1 && (
                <button
                  className="showcase-pause"
                  type="button"
                  onClick={() => setPaused((value) => !value)}
                  aria-pressed={paused}
                >
                  {paused ? t.playSlides : t.pauseSlides}
                </button>
              )}
            </div>
          </div>
        </>
      )}
      {withoutCover.length > 0 && (
        <ul className="showcase-list">
          {withoutCover.map((item) => (
            <li key={item.id}>
              <a href={`/showcase/${encodeURIComponent(item.id)}`}>
                <span>{item.year}</span>
                <div><h3>{item[`${language}Text`].title}</h3><p>{item[`${language}Text`].caption}</p></div>
                <span>{t.viewDetail} <Arrow /></span>
              </a>
            </li>
          ))}
        </ul>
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
      <header className="project-head">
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
        <figure className="project-cover">
          <img src={item.image} alt={`${title} — ${t.projectImage}`} />
        </figure>
      )}
      {description && (
        <div className="project-body">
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
              <li key={`${src}-${i}`}>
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

function Faq() {
  const { t } = useLanguage();
  const content = useContent();
  const title = content.faqTitle || t.faqTitle;
  const items =
    Array.isArray(content.faq) && content.faq.length > 0 ? content.faq : t.faq;
  return (
    <section className="faq shell section" id="faq" aria-labelledby="faq-title">
      <div className="faq-grid">
        <div>
          <h2 id="faq-title">{title}</h2>
        </div>
        <div className="faq-list">
          {items.map((entry) => (
            <details className="faq-item" key={entry.q}>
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
  const [data, setData] = useState(defaults);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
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
  const contactHref = contactHrefFor(contactEmail);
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
            layout.filter((item) => item.visible).map((item) => {
              const section = sections.find((entry) => `text:${entry.id}` === item.id);
              const builtIn = { hero: <Hero />, showcase: <Showcase projects={showcase} />, services: <Services />, guide: <NeedsGuide />, faq: <Faq /> };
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
          <div className="footer-main">
            <h2 id="contact-title">{t.contactTitle}</h2>
            <p>{t.contactText}</p>
            <a className="button-primary footer-cta" href={contactHref}>
              {t.cta} <Arrow />
            </a>
            <p className="footer-mail">
              {t.ctaNote}{" "}
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </p>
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
