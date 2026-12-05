import { assetPath } from "../../../assetPath";
import { sceneCopy } from "../../../data/siteCopy";
import { useFlowSequence } from "./useFlowSequence";

const STATIONS = [
  { id: "archive", num: "01", x: 15, y: 48, labelY: 63 },
  { id: "develop", num: "02", x: 34, y: 45, labelY: 60 },
  { id: "review", num: "03", x: 54, y: 58, labelY: 73 },
  { id: "protect", num: "04", x: 90, y: 56, labelY: 71 },
];

export default function StoryArchiveScene({ locale, onStageSelect }) {
  const labels = Object.fromEntries(
    Object.entries(sceneCopy.story).map(([key, value]) => [key, value[locale] ?? value.en]),
  );
  const {
    activeStage,
    completedStages,
    fxPulse,
    handleSceneClick,
    handleStepTargetClick,
    isPlaying,
    orbPos,
    stageIds,
    svgPath,
  } = useFlowSequence(STATIONS, onStageSelect, 1280);

  const activeIdx = stageIds.indexOf(activeStage);
  const hintText = isPlaying
    ? activeIdx >= 0
      ? `${activeIdx + 1} / ${STATIONS.length} · ${labels[activeStage]}`
      : locale === "zh"
        ? "✓ 流程完成"
        : "✓ Flow Complete"
    : locale === "zh"
      ? "▶ 點擊畫面播放 01→04 流程"
      : "▶ Click scene to play 01→04 flow";

  return (
    <span
      className={`ai-v2-scene ${isPlaying ? "is-playing" : ""}`}
      onClick={handleSceneClick}
    >
      <img
        src={assetPath("/assets/factory/story-archive/background-desktop-v1.webp")}
        alt=""
        className="ai-v2-backdrop"
        decoding="async"
      />
      <span className="ai-v2-wash" aria-hidden="true" />

      <span className="ai-v2-fx-layer" aria-hidden="true">
        {/* 01 Archive: 3 indexed folder tabs sliding out of archive shelf */}
        <span
          className={`st-fx st-fx--archive ${activeStage === "archive" ? "is-active" : ""}`}
          key={`a-${fxPulse.archive || 0}`}
        >
          <span className="st-folders">
            <i className="st-folder st-folder--1">VOL.01</i>
            <i className="st-folder st-folder--2">VOL.02</i>
            <i className="st-folder st-folder--3">VOL.03</i>
          </span>
        </span>

        {/* 02 Develop: Rich multi-level story branching tree */}
        <span
          className={`st-fx st-fx--develop ${activeStage === "develop" ? "is-active" : ""}`}
          key={`d-${fxPulse.develop || 0}`}
        >
          <svg className="st-tree" viewBox="0 0 140 84">
            <path
              className="st-tree__branch"
              d="M10 42 H36 M36 42 L68 18 H94 M94 18 L124 8 M94 18 L124 28 M36 42 H94 M94 42 L124 42 M36 42 L68 66 H94 M94 66 L124 56 M94 66 L124 76"
            />
            <circle className="st-tree__node st-tree__node--1" cx="10" cy="42" r="4.5" />
            <circle className="st-tree__node st-tree__node--2" cx="36" cy="42" r="5" />
            <circle className="st-tree__node st-tree__node--3" cx="68" cy="18" r="4" />
            <circle className="st-tree__node st-tree__node--3" cx="68" cy="66" r="4" />
            <circle className="st-tree__node st-tree__node--4" cx="94" cy="18" r="4" />
            <circle className="st-tree__node st-tree__node--4" cx="94" cy="42" r="4" />
            <circle className="st-tree__node st-tree__node--4" cx="94" cy="66" r="4" />
            <circle className="st-tree__node st-tree__node--5" cx="124" cy="8" r="3.5" />
            <circle className="st-tree__node st-tree__node--5" cx="124" cy="28" r="3.5" />
            <circle className="st-tree__node st-tree__node--5" cx="124" cy="42" r="3.5" />
            <circle className="st-tree__node st-tree__node--5" cx="124" cy="56" r="3.5" />
            <circle className="st-tree__node st-tree__node--5" cx="124" cy="76" r="3.5" />
          </svg>
        </span>

        {/* 03 Review: 4 manuscript pages spread on light table with loupe inspecting across them */}
        <span
          className={`st-fx st-fx--review ${activeStage === "review" ? "is-active" : ""}`}
          key={`r-${fxPulse.review || 0}`}
        >
          <span className="st-review-desk">
            <span className="st-pages">
              <i className="st-page st-page--1" />
              <i className="st-page st-page--2" />
              <i className="st-page st-page--3" />
              <i className="st-page st-page--4" />
            </span>
            <span className="st-loupe">
              <i className="st-loupe__lens" />
              <i className="st-loupe__handle" />
            </span>
          </span>
        </span>

        {/* 04 Protect: Cluster of 4 varied-size, varied-tone copyright shields locking */}
        <span
          className={`st-fx st-fx--protect ${activeStage === "protect" ? "is-active" : ""}`}
          key={`p-${fxPulse.protect || 0}`}
        >
          <span className="st-shield-cluster">
            {["lg", "md", "sm", "xs"].map((size, idx) => (
              <span key={size} className={`st-vault-lock st-vault-lock--${size} st-vault-lock--d${idx + 1}`}>
                <svg viewBox="0 0 56 56">
                  <path
                    className="st-vault-lock__shield"
                    d="M28 6 L46 14 V28 C46 39 38 47 28 50 C18 47 10 39 10 28 V14 Z"
                  />
                  <rect className="st-vault-lock__body" x="21" y="27" width="14" height="11" rx="2" />
                  <path className="st-vault-lock__shackle" d="M23.5 27 V22.5 A4.5 4.5 0 0 1 32.5 22.5 V27" />
                </svg>
              </span>
            ))}
          </span>
        </span>
      </span>

      <span className="ai-v2-track-layer" aria-hidden="true">
        <svg className="ai-v2-track-svg" viewBox="0 0 1000 562.5" preserveAspectRatio="none">
          <path className="ai-v2-dashed-path" d={svgPath} />
        </svg>

        {STATIONS.map((station) => (
          <i
            key={station.id}
            className={`ai-v2-node ${activeStage === station.id ? "is-current" : ""} ${
              completedStages.includes(station.id) ? "is-done" : ""
            }`}
            style={{ left: `${station.x}%`, top: `${station.y}%` }}
          />
        ))}

        <i
          className={`ai-v2-orb ${orbPos.visible ? "is-visible" : ""}`}
          style={{
            left: `${orbPos.x}%`,
            top: `${orbPos.y}%`,
            transitionDuration: `${orbPos.speed}ms, ${orbPos.speed}ms, 200ms`,
          }}
        />
      </span>

      {STATIONS.map((station) => (
        <span
          key={station.id}
          data-stage={station.id}
          className={`ai-v2-label ${activeStage === station.id ? "is-current" : ""} ${
            completedStages.includes(station.id) ? "is-done" : ""
          }`}
          style={{ left: `${station.x}%`, top: `${station.labelY}%` }}
          onClick={(event) => handleStepTargetClick(event, station.id)}
        >
          <em>{station.num}</em> {labels[station.id]}
        </span>
      ))}

      <span className={`ai-play-pill ${isPlaying ? "is-playing" : ""}`}>{hintText}</span>
      <span className="ai-workflow-scene__key">
        <small>{labels.keySmall}</small>
        <strong>{labels.keyStrong}</strong>
      </span>
    </span>
  );
}
