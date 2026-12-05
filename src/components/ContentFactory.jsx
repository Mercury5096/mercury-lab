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

function CoverSheetContent({
  brandFirst,
  brandSecond,
  eyebrow,
  heroEyebrow,
  isDocked,
  onEnterFloors,
  positioning,
  read,
  statusCopy,
  subtitle,
  title,
}) {
  return (
    <div className={`cover-card-surface ${isDocked ? "is-docked-masthead" : ""}`}>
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
          {!isDocked && (
            <button
              type="button"
              className="hero-cta hero-cta--gold"
              onClick={onEnterFloors}
            >
              {read(deck.openDeckBtn)}
            </button>
          )}
          <a className="hero-cta hero-cta--primary" href="#experiments">
            {read(deck.ctaCases)}
          </a>
          <a className="hero-cta hero-cta--secondary" href="#protocol">
            {read(deck.ctaContact)}
          </a>
        </div>
      </div>

      <aside className="factory-status" aria-label={statusCopy.drawingStatusAria}>
        <p>{read(statusCopy.status)}</p>
        <div className="factory-highlights">
          {deck.highlights.map((item) => (
            <div className="factory-highlight" key={item.value}>
              <strong>{item.value}</strong>
              <span>{read(item.label)}</span>
            </div>
          ))}
        </div>
        <small>{read(statusCopy.controlled)}</small>
      </aside>
    </div>
  );
}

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
  const [isCoverOnDeck, setIsCoverOnDeck] = useState(true);
  const [profileExpanded, setProfileExpanded] = useState(false);
  const [dismissRotateHint, setDismissRotateHint] = useState(false);
  const [floorIndex, setFloorIndex] = useState(0); // 0..7 => LV-07..LV-00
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
  const touchStartRef = useRef(null);
  const t = factoryCopy.status;

  const currentItem = floorItems[floorIndex];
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
    setViewMode("deck");
    setIsCoverOnDeck(true);
    setProfileExpanded(false);
    setFloorIndex(0);
    setActiveStage(null);
    setShowIntro(true);
  }

  function openDeckAtFloor(targetFloorIdx = 0, dir = "next") {
    const normalized =
      ((targetFloorIdx % floorItems.length) + floorItems.length) %
      floorItems.length;
    setFlipDirection(dir);
    setFloorIndex(normalized);
    setIsCoverOnDeck(false);
    setActiveStage(null);
    setDrawerOpen(false);
  }

  function handlePrevClick() {
    if (isCoverOnDeck) {
      openDeckAtFloor(floorItems.length - 1, "prev");
    } else {
      openDeckAtFloor(floorIndex - 1, "prev");
    }
  }

  function handleNextClick() {
    if (isCoverOnDeck) {
      openDeckAtFloor(0, "next");
    } else {
      openDeckAtFloor(floorIndex + 1, "next");
    }
  }

  function handleTouchStart(event) {
    if (showIntro || event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event) {
    if (!touchStartRef.current || showIntro || event.changedTouches.length !== 1) {
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) {
        // Swipe left -> Next page
        handleNextClick();
      } else {
        // Swipe right -> Previous page
        handlePrevClick();
      }
    }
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
    if (viewMode !== "deck" || showIntro) {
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
        if (isCoverOnDeck) {
          openDeckAtFloor(0, "next");
        } else {
          openDeckAtFloor(floorIndex + 1, "next");
        }
      } else if (event.key === "ArrowLeft") {
        if (isCoverOnDeck) {
          openDeckAtFloor(floorItems.length - 1, "prev");
        } else {
          openDeckAtFloor(floorIndex - 1, "prev");
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, drawerOpen, showIntro, isCoverOnDeck, floorIndex]);

  const coverOnDeckNode = (
    <CoverSheetContent
      brandFirst={brandFirst}
      brandSecond={brandSecond}
      eyebrow={eyebrow}
      heroEyebrow={heroEyebrow}
      isDocked={false}
      onEnterFloors={() => openDeckAtFloor(0, "next")}
      positioning={positioning}
      read={read}
      statusCopy={t}
      subtitle={subtitle}
      title={title}
    />
  );

  const showDockedBar = !isCoverOnDeck || viewMode === "brief";

  return (
    <section className="factory factory-cutaway factory-unified-deck" id="factory">
      {/* Collapsible Top Profile Bar once user flips into the deck */}
      {showDockedBar && (
        <header className="docked-masthead-wrap">
          <div className="docked-slim-bar">
            <div className="docked-slim-bar__id">
              <strong>MERCURY LAB</strong>
              <span>{read(deck.roleBadge)}</span>
            </div>
            <div className="docked-slim-bar__actions">
              <button
                type="button"
                className="docked-expand-btn"
                aria-expanded={profileExpanded}
                onClick={() => setProfileExpanded((prev) => !prev)}
              >
                {profileExpanded
                  ? read(deck.collapseProfile)
                  : read(deck.expandProfile)}
              </button>
              <a className="docked-mini-link" href="#experiments">
                {read(deck.ctaCases)}
              </a>
              <a className="docked-mini-link docked-mini-link--gold" href="#protocol">
                {read(deck.ctaContact)}
              </a>
            </div>
          </div>

          {profileExpanded && (
            <div className="docked-expanded-body">
              <CoverSheetContent
                brandFirst={brandFirst}
                brandSecond={brandSecond}
                eyebrow={eyebrow}
                heroEyebrow={heroEyebrow}
                isDocked
                onEnterFloors={() => openDeckAtFloor(0, "next")}
                positioning={positioning}
                read={read}
                statusCopy={t}
                subtitle={subtitle}
                title={title}
              />
            </div>
          )}
        </header>
      )}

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
          <p className="factory-mode-hint factory-mode-hint--desktop">
            {viewMode === "deck" ? read(deck.floorHint) : read(deck.briefLead)}
          </p>
          <p className="factory-mode-hint factory-mode-hint--touch">
            {viewMode === "deck" ? read(deck.touchSwipeHint) : read(deck.briefLead)}
          </p>
          <button
            type="button"
            className="replay-intro-btn"
            onClick={startIntroSequence}
          >
            ↻ {read(deck.replayIntroBtn)}
          </button>
        </div>
      </div>

      {viewMode === "deck" && !dismissRotateHint && (
        <div className="mobile-landscape-banner" role="status">
          <span>📱 {read(deck.rotateHint)}</span>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setDismissRotateHint(true)}
          >
            ✕
          </button>
        </div>
      )}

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
                      {isCoverOnDeck
                        ? "COVER / Mercury Lab"
                        : `${read(t.viewingPrefix)} ${currentItem.floorId}`}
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
                  {floorItems.map((item, idx) => {
                    const isSelected = !isCoverOnDeck && floorIndex === idx;
                    return (
                      <li key={item.roomId} className={isSelected ? "active" : ""}>
                        <button
                          type="button"
                          aria-current={isSelected ? "step" : undefined}
                          onClick={() => openDeckAtFloor(idx, idx >= floorIndex ? "next" : "prev")}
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
            <div
              className={`deck-stack ${showIntro ? "is-assembling" : ""}`}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {showIntro && (
                <IntroCarousel3D
                  coverPreview={coverOnDeckNode}
                  locale={locale}
                  onComplete={handleIntroComplete}
                />
              )}

              {isCoverOnDeck ? (
                <article
                  key="cover-sheet"
                  className={`deck-card deck-card--cover ${
                    showIntro ? "is-hidden-for-intro" : `deck-card--flip-${flipDirection}`
                  }`}
                >
                  {coverOnDeckNode}
                  <div className="cover-swipe-bar">
                    <span>{read(deck.coverSwipePrompt)}</span>
                  </div>
                </article>
              ) : (
                <article
                  key={currentRoom.id}
                  className={`deck-card deck-card--flip-${flipDirection}`}
                >
                  {/* Integrated Header Bar with Floor Switcher & Prev/Next right inside the dark bar! */}
                  <header className="deck-card__head deck-card__head--unified">
                    <div className="deck-head-left">
                      <button
                        type="button"
                        className="deck-head-drawer-btn"
                        onClick={() => setDrawerOpen((prev) => !prev)}
                        aria-expanded={drawerOpen}
                      >
                        ☰ {read(deck.allFloorsBtn)}
                      </button>
                      <div className="deck-head-titles">
                        <span className="deck-card__meta">
                          LV-{currentItem.floorId} · {currentRoom.period}
                        </span>
                        <h3>{read(currentRoom.title)}</h3>
                        <small className="deck-head-sub">
                          {read(currentRoom.discipline)}
                        </small>
                      </div>
                    </div>

                    <div className="deck-head-controls">
                      <div className="deck-head-dots" aria-label={t.routeIndexAria}>
                        {floorItems.map((item, idx) => (
                          <button
                            key={item.roomId}
                            type="button"
                            className={`deck-head-dot ${
                              floorIndex === idx ? "is-active" : ""
                            }`}
                            onClick={() =>
                              openDeckAtFloor(idx, idx >= floorIndex ? "next" : "prev")
                            }
                            title={`LV-${item.floorId} · ${read(item.room.title)}`}
                          >
                            {item.floorId}
                          </button>
                        ))}
                      </div>

                      <div className="deck-head-arrows">
                        <button
                          type="button"
                          className="deck-head-nav"
                          onClick={handlePrevClick}
                        >
                          ← {read(deck.prevFloor)}
                        </button>
                        <button
                          type="button"
                          className="deck-head-nav deck-head-nav--gold"
                          onClick={handleNextClick}
                        >
                          {read(deck.nextFloor)} →
                        </button>
                      </div>
                    </div>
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
                            <li key={role.en}>{read(role)}</li>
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
              )}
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
                      <li key={role.en}>{read(role)}</li>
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
            {isCoverOnDeck
              ? "COVER / Mercury Lab"
              : `LV-${currentItem.floorId} / ${read(currentRoom.title)}`}
          </span>
        </div>
      </footer>
    </section>
  );
}
