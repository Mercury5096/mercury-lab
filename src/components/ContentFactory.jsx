import { useEffect, useRef, useState } from "react";
import { brand, factoryCopy, roomGuides, rooms } from "../data/siteCopy";
import IntroCarousel3D from "./factory/IntroCarousel3D";
import RoomInterior from "./factory/RoomMotifs";

const readValue = (value, locale) =>
  typeof value === "string" ? value : value[locale] ?? value.en;

const { floors, roomFunctions, deck } = factoryCopy;

const floorItems = floors.map((floor) => {
  const roomId = floor.rooms[0];
  const roomIndex = rooms.findIndex((item) => item.id === roomId);
  return {
    floorId: floor.id,
    floorLabel: floor.label,
    roomId,
    roomIndex,
    room: rooms[roomIndex],
  };
});

export default function ContentFactory({
  heroEyebrow,
  subtitle,
  positioning,
  eyebrow,
  title,
  locale,
  onOpenEvidence,
}) {
  const read = (value) => readValue(value, locale);
  const [brandFirst, brandSecond] = brand.name.split(" ");
  const [viewMode, setViewMode] = useState("deck");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState("next");
  const [activeStage, setActiveStage] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(() => {
    try {
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.sessionStorage.getItem("mercuryLabIntroSeen") === "1"
      ) {
        return false;
      }
      return true;
    } catch {
      return true;
    }
  });

  const sceneStageRef = useRef(null);
  const t = factoryCopy.status;

  const currentItem = floorItems[currentIndex];
  const currentRoom = currentItem.room;
  const currentGuides = roomGuides[currentRoom.id] ?? [];
  const activeGuide =
    currentGuides.find((item) => item.stage === activeStage) ?? null;

  function handleIntroComplete() {
    setShowIntro(false);
    try {
      window.sessionStorage.setItem("mercuryLabIntroSeen", "1");
    } catch {
      // ignore storage errors
    }
  }

  function startIntroSequence() {
    setShowIntro(true);
  }

  function selectFloor(nextIndex) {
    const normalized =
      ((nextIndex % floorItems.length) + floorItems.length) % floorItems.length;
    if (normalized === currentIndex) {
      setDrawerOpen(false);
      return;
    }
    setFlipDirection(normalized > currentIndex ? "next" : "prev");
    setCurrentIndex(normalized);
    setActiveStage(null);
    setDrawerOpen(false);
  }

  function handleStepClick(stage) {
    setActiveStage(stage);
    const target = sceneStageRef.current?.querySelector(
      `[data-stage="${stage}"]`,
    );
    if (target) {
      target.click();
    }
  }

  useEffect(() => {
    if (viewMode !== "deck") {
      return undefined;
    }

    function handleKeyDown(event) {
      if (
        event.target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)
      ) {
        return;
      }

      if (event.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
        return;
      }

      if (document.querySelector(".evidence-lightbox")) {
        return;
      }

      if (event.key === "ArrowRight") {
        setFlipDirection("next");
        setCurrentIndex((prev) => (prev + 1) % floorItems.length);
        setActiveStage(null);
      } else if (event.key === "ArrowLeft") {
        setFlipDirection("prev");
        setCurrentIndex(
          (prev) => (prev - 1 + floorItems.length) % floorItems.length,
        );
        setActiveStage(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [viewMode, drawerOpen]);

  return (
    <section className="factory factory-cutaway" id="factory">
      {showIntro && (
        <IntroCarousel3D locale={locale} onComplete={handleIntroComplete} />
      )}

      <header
        className={`factory-masthead ${
          !showIntro ? "is-revealed" : "is-pre-reveal"
        }`}
      >
        <div className="factory-identity">
          <p className="eyebrow">{heroEyebrow}</p>
          <h1>
            {brandFirst}
            <span>{brandSecond}</span>
          </h1>
          <p className="factory-role-badge">{read(deck.roleBadge)}</p>
        </div>

        <div className="factory-intro">
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          <p className="subtitle">{subtitle}</p>
          <p className="positioning">{positioning}</p>
          <div className="factory-hero-actions">
            <a className="hero-cta hero-cta--primary" href="#cases">
              {read(deck.ctaCases)}
            </a>
            <a className="hero-cta hero-cta--secondary" href="#protocol">
              {read(deck.ctaContact)}
            </a>
          </div>
        </div>

        <aside className="factory-status" aria-label={t.drawingStatusAria}>
          <p>{read(t.status)}</p>
          <div className="factory-highlights">
            {deck.highlights.map((item) => (
              <div className="factory-highlight" key={item.value}>
                <strong>{item.value}</strong>
                <span>{read(item.label)}</span>
              </div>
            ))}
          </div>
          <small>{read(t.controlled)}</small>
        </aside>
      </header>

      <div className="factory-mode-bar">
        <div
          className="factory-mode-switch"
          role="tablist"
          aria-label={read(deck.modeAria)}
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "deck"}
            className={viewMode === "deck" ? "is-active" : ""}
            onClick={() => setViewMode("deck")}
          >
            {read(deck.modeDeck)}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "brief"}
            className={viewMode === "brief" ? "is-active" : ""}
            onClick={() => setViewMode("brief")}
          >
            {read(deck.modeBrief)}
          </button>
        </div>

        <div className="factory-mode-right">
          <p className="factory-mode-hint">
            {viewMode === "deck" ? read(deck.floorHint) : read(deck.briefLead)}
          </p>
          <button
            type="button"
            className="replay-intro-btn"
            onClick={startIntroSequence}
            title={locale === "zh" ? "重播 3D 樓層開場動畫" : "Replay 3D floor intro"}
          >
            ↻ {locale === "zh" ? "重播開場" : "Replay Intro"}
          </button>
        </div>
      </div>

      {viewMode === "deck" ? (
        <div className="deck-layout deck-layout--wide">
          {drawerOpen && (
            <div className="deck-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
              <nav
                className="deck-elevator deck-elevator--drawer"
                aria-label={t.routeIndexAria}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="deck-elevator__head deck-elevator__head--drawer">
                  <div>
                    <p>{read(t.factoryRoute)}</p>
                    <strong>
                      {read(t.viewingPrefix)} {currentItem.floorId}
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="deck-drawer-close"
                    onClick={() => setDrawerOpen(false)}
                  >
                    ✕
                  </button>
                </div>
                <ol>
                  {floorItems.map((item, index) => {
                    const isSelected = index === currentIndex;
                    return (
                      <li key={item.roomId} className={isSelected ? "active" : ""}>
                        <button
                          type="button"
                          aria-current={isSelected ? "step" : undefined}
                          onClick={() => selectFloor(index)}
                        >
                          <span className="deck-elevator__meta">
                            <em>LV-{item.floorId}</em>
                            <time>{item.room.period}</time>
                          </span>
                          <strong>{read(item.room.title)}</strong>
                          <small>{read(roomFunctions[item.roomId])}</small>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>
          )}

          <div className="deck-stage-column">
            <div className="deck-toolbar">
              <div className="deck-toolbar__status">
                <button
                  type="button"
                  className="deck-drawer-toggle"
                  onClick={() => setDrawerOpen((prev) => !prev)}
                  aria-expanded={drawerOpen}
                >
                  ☰ {locale === "zh" ? "全部樓層" : "All Floors"}
                </button>
                <span className="deck-pill">LV-{currentItem.floorId}</span>
                <span className="deck-counter">
                  {String(currentIndex + 1).padStart(2, "0")} /{" "}
                  {String(floorItems.length).padStart(2, "0")}
                </span>
                <span className="deck-period">{currentRoom.period}</span>
              </div>

              <div className="deck-quick-dots" aria-label={t.routeIndexAria}>
                {floorItems.map((item, idx) => (
                  <button
                    key={item.roomId}
                    type="button"
                    className={`deck-dot-btn ${idx === currentIndex ? "is-active" : ""}`}
                    onClick={() => selectFloor(idx)}
                    title={`LV-${item.floorId} · ${read(item.room.title)}`}
                  >
                    {item.floorId}
                  </button>
                ))}
              </div>

              <div className="deck-toolbar__controls">
                <button
                  type="button"
                  className="deck-nav-btn"
                  onClick={() => selectFloor(currentIndex - 1)}
                >
                  ← {read(deck.prevFloor)}
                </button>
                <button
                  type="button"
                  className="deck-nav-btn"
                  onClick={() => selectFloor(currentIndex + 1)}
                >
                  {read(deck.nextFloor)} →
                </button>
              </div>
            </div>

            <div className="deck-stack">
              <article
                key={currentRoom.id}
                className={`deck-card deck-card--flip-${flipDirection}`}
              >
                <header className="deck-card__head">
                  <div>
                    <span className="deck-card__meta">
                      LV-{currentItem.floorId} · {currentRoom.period}
                    </span>
                    <h3>{read(currentRoom.title)}</h3>
                  </div>
                  <small>{read(currentRoom.discipline)}</small>
                </header>

                <div className="deck-card__scene" ref={sceneStageRef}>
                  <RoomInterior
                    locale={locale}
                    roomId={currentRoom.id}
                    onStageSelect={setActiveStage}
                  />
                </div>

                <div className="deck-steps">
                  <div className="deck-steps__head">
                    <span>{read(deck.stepGuideTitle)}</span>
                  </div>
                  <div className="deck-steps__buttons">
                    {currentGuides.map((guide, stepIndex) => {
                      const isStepActive = activeStage === guide.stage;
                      return (
                        <button
                          key={guide.stage}
                          type="button"
                          className={`deck-step-btn ${
                            isStepActive ? "is-active" : ""
                          }`}
                          onClick={() => handleStepClick(guide.stage)}
                        >
                          <em>{String(stepIndex + 1).padStart(2, "0")}</em>
                          <span>{read(guide.label)}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div
                    className={`deck-steps__caption ${
                      activeGuide ? "is-highlighted" : ""
                    }`}
                    aria-live="polite"
                  >
                    {activeGuide ? (
                      <>
                        <strong>{read(activeGuide.label)}</strong>
                        <p>{read(activeGuide.detail)}</p>
                      </>
                    ) : (
                      <p>{read(deck.stepIdlePrompt)}</p>
                    )}
                  </div>
                </div>

                <div className="deck-dossier">
                  <div className="deck-dossier__info">
                    <p className="deck-dossier__eyebrow">
                      {read(deck.evidenceTitle)}
                    </p>
                    <p className="deck-dossier__summary">
                      {read(currentRoom.summary)}
                    </p>
                    {currentRoom.proof?.roles?.length > 0 && (
                      <ul className="deck-role-tags">
                        {currentRoom.proof.roles.map((role) => (
                          <li key={read(role)}>{read(role)}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="deck-dossier__proof">
                    {currentRoom.proof?.assets?.length > 0 && (
                      <>
                        <div className="deck-proof-head">
                          <span>{read(currentRoom.proof.label)}</span>
                          <small>{read(deck.enlargeHint)}</small>
                        </div>
                        <div className="deck-proof-thumbs">
                          {currentRoom.proof.assets.map((asset, assetIdx) => (
                            <button
                              key={asset.src}
                              type="button"
                              className="deck-proof-thumb"
                              onClick={() =>
                                onOpenEvidence?.(
                                  currentItem.roomIndex,
                                  assetIdx,
                                )
                              }
                            >
                              <img
                                src={asset.src}
                                alt={asset.alt}
                                loading="lazy"
                                decoding="async"
                              />
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {currentRoom.proof?.videos?.length > 0 && (
                      <div className="deck-proof-links">
                        {currentRoom.proof.videos.map((video) => (
                          <a
                            key={video.url}
                            href={video.url}
                            target="_blank"
                            rel="noreferrer"
                            className="deck-proof-link"
                          >
                            <span>{read(video.type)}</span>
                            <strong>{read(video.title)}</strong>
                          </a>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      className="deck-gallery-btn"
                      onClick={() =>
                        onOpenEvidence?.(currentItem.roomIndex, 0)
                      }
                    >
                      {read(deck.openFullGallery)} →
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      ) : (
        <div className="brief-grid">
          {floorItems.map((item) => {
            const room = item.room;
            const proof = room.proof;
            return (
              <article className="brief-card" key={room.id}>
                <header className="brief-card__head">
                  <span>
                    LV-{item.floorId} · {room.period}
                  </span>
                  <small>{read(roomFunctions[room.id])}</small>
                </header>
                <h3>{read(room.title)}</h3>
                <p className="brief-card__discipline">{read(room.discipline)}</p>
                <p className="brief-card__summary">{read(room.summary)}</p>
                {proof?.roles?.length > 0 && (
                  <ul className="deck-role-tags">
                    {proof.roles.map((role) => (
                      <li key={read(role)}>{read(role)}</li>
                    ))}
                  </ul>
                )}
                {proof?.assets?.length > 0 && (
                  <div className="brief-card__thumbs">
                    {proof.assets.slice(0, 4).map((asset, assetIdx) => (
                      <button
                        key={asset.src}
                        type="button"
                        className="deck-proof-thumb"
                        onClick={() =>
                          onOpenEvidence?.(item.roomIndex, assetIdx)
                        }
                      >
                        <img
                          src={asset.src}
                          alt={asset.alt}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    ))}
                  </div>
                )}
                {proof?.videos?.length > 0 && (
                  <div className="deck-proof-links">
                    {proof.videos.map((video) => (
                      <a
                        key={video.url}
                        href={video.url}
                        target="_blank"
                        rel="noreferrer"
                        className="deck-proof-link"
                      >
                        <span>{read(video.type)}</span>
                        <strong>{read(video.title)}</strong>
                      </a>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <footer className="factory-console" aria-hidden="true">
        <div>
          <p>{read(t.principles)}</p>
          <span>{read(t.principlesText)}</span>
        </div>
        <div>
          <p>{read(t.machineStatus)}</p>
          <strong>{read(t.allOperational)}</strong>
        </div>
        <div>
          <p>{read(t.activeFeed)}</p>
          <span>
            LV-{currentItem.floorId} / {read(currentRoom.title)}
          </span>
        </div>
      </footer>
    </section>
  );
}
