import {
  brand,
  appCopy,
  caseFiles,
  labExperiments,
  rooms,
  sectionContent,
  worksBridge,
} from "./content";
import { useEffect, useState } from "react";
import ContentFactory from "./components/ContentFactory";

const read = (value, locale) =>
  typeof value === "string" ? value : value[locale] ?? value.en;

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {description && <p className="section-copy">{description}</p>}
    </div>
  );
}

function App() {
  const [locale, setLocale] = useState(() => {
    try {
      const saved = window.localStorage.getItem("mercuryLabLocale");
      return saved === "zh" || saved === "en" ? saved : "en";
    } catch {
      return "en";
    }
  });
  const [activeCaseIndex, setActiveCaseIndex] = useState(null);
  const [activeAssetIndex, setActiveAssetIndex] = useState(0);
  const [emailCopied, setEmailCopied] = useState(false);
  const isZh = locale === "zh";

  useEffect(() => {
    try {
      window.localStorage.setItem("mercuryLabLocale", locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  useEffect(() => {
    const nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) {
      return undefined;
    }

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const contactEmail = "merrcuy5096@gmail.com";
  const t = appCopy;
  const activeCase = activeCaseIndex === null ? null : caseFiles[activeCaseIndex];
  const activeRoom = activeCaseIndex === null ? null : rooms[activeCaseIndex];
  const activeProof = activeRoom?.proof;
  const activeAssets = activeProof?.assets ?? [];
  const activeAsset = activeAssets[activeAssetIndex] ?? activeAssets[0] ?? null;
  const activeVideos = activeProof?.videos ?? [];

  useEffect(() => {
    if (activeCaseIndex === null) {
      return undefined;
    }

    function handleLightboxKey(event) {
      if (event.key === "Escape") {
        setActiveCaseIndex(null);
      } else if (event.key === "ArrowRight" && activeAssets.length > 1) {
        event.preventDefault();
        setActiveAssetIndex((prev) => (prev + 1) % activeAssets.length);
      } else if (event.key === "ArrowLeft" && activeAssets.length > 1) {
        event.preventDefault();
        setActiveAssetIndex((prev) => (prev - 1 + activeAssets.length) % activeAssets.length);
      }
    }

    window.addEventListener("keydown", handleLightboxKey);
    return () => window.removeEventListener("keydown", handleLightboxKey);
  }, [activeCaseIndex, activeAssets.length]);

  function openCaseGallery(index, assetIndex = 0) {
    setActiveCaseIndex(index);
    setActiveAssetIndex(assetIndex);
  }

  return (
    <div className="page">
      <header className="site-header">
        <a className="brand" href="#top" aria-label={t.header.brandAria}>
          <span className="brand-mark">Hg</span>
          <span>{brand.name}</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#factory">{read(t.nav.factory, locale)}</a>
          <a href="#experiments">{read(t.nav.experiments, locale)}</a>
          <a href="#protocol">{read(t.nav.protocol, locale)}</a>
        </nav>
        <div className="header-tools">
          <button
            className="locale-toggle"
            type="button"
            aria-label={read(t.header.switchAria, locale)}
            onClick={() => setLocale(isZh ? "en" : "zh")}
          >
            {read(t.header.switchLabel, locale)}
          </button>
          <span className="edition">{read(t.header.edition, locale)}</span>
        </div>
      </header>

      <main id="top">
        <ContentFactory
          heroEyebrow={read(sectionContent.hero.eyebrow, locale)}
          subtitle={read(brand.subtitle, locale)}
          positioning={read(brand.positioning, locale)}
          eyebrow={read(sectionContent.factory.eyebrow, locale)}
          title={read(sectionContent.factory.title, locale)}
          description={read(sectionContent.factory.description, locale)}
          locale={locale}
          onOpenEvidence={openCaseGallery}
        />

        {/* Slimmed-down Lab Experiments Showcase (Non-overlapping with Mercury Works) */}
        <section className="experiments section-shell reveal-section" id="experiments" data-reveal>
          <SectionHeading
            eyebrow={read(labExperiments.eyebrow, locale)}
            title={read(labExperiments.title, locale)}
            description={read(labExperiments.description, locale)}
          />
          <div className="experiments-grid">
            {labExperiments.items.map((item) => (
              <article className="experiment-card" key={item.id}>
                <a
                  className="experiment-card__media"
                  href={item.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img src={item.image} alt={read(item.title, locale)} loading="lazy" decoding="async" />
                  <span className="experiment-card__badge">{read(item.badge, locale)}</span>
                </a>
                <div className="experiment-card__body">
                  <h3>{read(item.title, locale)}</h3>
                  <p>{read(item.summary, locale)}</p>
                  <small className="experiment-card__role">{read(item.role, locale)}</small>
                  <div className="experiment-card__actions">
                    <a
                      className="experiment-btn experiment-btn--primary"
                      href={item.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {read(labExperiments[item.demoLabelKey] ?? labExperiments.launchLabel, locale)} ↗
                    </a>
                    {item.repoUrl && (
                      <a
                        className="experiment-btn experiment-btn--ghost"
                        href={item.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {read(labExperiments.sourceLabel, locale)}
                      </a>
                    )}
                    {item.inquiryEmail && (
                      <a
                        className="experiment-btn experiment-btn--ghost"
                        href={item.inquiryEmail}
                      >
                        {read(labExperiments.inquiryLabel, locale)}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {activeCase && (
          <section className="evidence-lightbox" role="dialog" aria-modal="true">
            <button
              className="evidence-lightbox__scrim"
              type="button"
              aria-label={read(t.cases.closeGallery, locale)}
              onClick={() => setActiveCaseIndex(null)}
            />
            <article className="evidence-lightbox__panel">
              <header className="evidence-lightbox__head">
                <div>
                  <p className="eyebrow">{read(t.cases.selectedEvidence, locale)}</p>
                  <h3>{read(activeCase.title, locale)}</h3>
                  {activeProof?.label && (
                    <span>
                      {read(activeProof.label, locale)}
                      {activeAssets.length > 1
                        ? ` (${activeAssetIndex + 1} / ${activeAssets.length})`
                        : ""}
                    </span>
                  )}
                </div>
                <button type="button" onClick={() => setActiveCaseIndex(null)}>
                  {read(t.cases.closeGallery, locale)}
                </button>
              </header>

              <div className="evidence-lightbox__body">
                <div className="evidence-lightbox__stage">
                  {activeAsset ? (
                    <img src={activeAsset.src} alt={activeAsset.alt} />
                  ) : (
                    <p>{read(t.cases.noImages, locale)}</p>
                  )}
                </div>

                {activeAssets.length > 1 && (
                  <div
                    className="evidence-lightbox__thumbs"
                    aria-label={read(t.cases.selectedEvidence, locale)}
                  >
                    {activeAssets.map((asset, index) => (
                      <button
                        className={index === activeAssetIndex ? "active" : ""}
                        key={asset.src}
                        type="button"
                        onClick={() => setActiveAssetIndex(index)}
                      >
                        <img src={asset.src} alt="" />
                      </button>
                    ))}
                  </div>
                )}

                {activeVideos.length > 0 && (
                  <div className="evidence-lightbox__links">
                    <p>{read(t.cases.projectLinks, locale)}</p>
                    {activeVideos.map((video) => (
                      <a href={video.url} key={video.url} rel="noreferrer" target="_blank">
                        <span>{read(video.type, locale)}</span>
                        <strong>{read(video.title, locale)}</strong>
                        <small>{read(video.role, locale)}</small>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </section>
        )}

        <section className="protocol section-shell reveal-section" id="protocol" data-reveal>
          <SectionHeading
            eyebrow={read(sectionContent.protocol.eyebrow, locale)}
            title={read(sectionContent.protocol.title, locale)}
          />
          <div className="protocol-grid">
            <div className="protocol-statement">
              <p>{read(sectionContent.protocol.statement, locale)}</p>
              <div
                className="contact-actions"
                aria-label={read(t.collaboration.contactOptionsAria, locale)}
              >
                <a href="https://www.linkedin.com/in/mercury-ooi-9a653067/" rel="noreferrer" target="_blank">
                  {read(t.collaboration.contactLinkedIn, locale)}
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(contactEmail);
                    setEmailCopied(true);
                    window.setTimeout(() => setEmailCopied(false), 1800);
                  }}
                >
                  {emailCopied
                    ? read(t.collaboration.contactEmailCopied, locale)
                    : read(t.collaboration.contactEmail, locale)}
                </button>
              </div>

              <div className="works-bridge-card">
                <span className="works-bridge-card__eyebrow">
                  {read(worksBridge.eyebrow, locale)}
                </span>
                <h4>{read(worksBridge.title, locale)}</h4>
                <p>{read(worksBridge.description, locale)}</p>
                <span className="works-bridge-card__pill">
                  {read(worksBridge.ctaLabel, locale)}
                </span>
              </div>
            </div>
            <ul className="protocol-rules">
              {sectionContent.protocol.rules.map((rule) => (
                <li key={rule.en}>{read(rule, locale)}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>{read(t.footer.left, locale)}</span>
        <span>{read(t.footer.right, locale)}</span>
      </footer>
    </div>
  );
}

export default App;
