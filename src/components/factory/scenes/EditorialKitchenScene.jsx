import { assetPath } from "../../../assetPath";
import { sceneCopy } from "../../../data/siteCopy";
import { useFlowSequence } from "./useFlowSequence";

const STATIONS = [
  { id: "draft", num: "01", x: 15, y: 42, labelY: 57 },
  { id: "layout", num: "02", x: 47, y: 60, labelY: 75 },
  { id: "edit", num: "03", x: 65, y: 58, labelY: 73 },
  { id: "release", num: "04", x: 84, y: 56, labelY: 72 },
];

export default function EditorialKitchenScene({ locale, onStageSelect }) {
  const labels = Object.fromEntries(
    Object.entries(sceneCopy.editorial).map(([key, value]) => [key, value[locale] ?? value.en]),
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
        src={assetPath("/assets/factory/editorial/background-desktop-v1.webp")}
        alt=""
        className="ai-v2-backdrop"
        decoding="async"
      />
      <span className="ai-v2-wash" aria-hidden="true" />

      <span className="ai-v2-fx-layer" aria-hidden="true">
        {/* 01 Draft: 2 manuscript draft sheets being written sequentially */}
        <span
          className={`ed-fx ed-fx--draft ${activeStage === "draft" ? "is-active" : ""}`}
          key={`d-${fxPulse.draft || 0}`}
        >
          <span className="ed-draft-pair">
            <span className="ed-draft-pad ed-draft-pad--1">
              <i className="ed-pen">✒</i>
              <i className="ed-ink ed-ink--1" />
              <i className="ed-ink ed-ink--2" />
              <i className="ed-ink ed-ink--3" />
            </span>
            <span className="ed-draft-pad ed-draft-pad--2">
              <i className="ed-ink ed-ink--4" />
              <i className="ed-ink ed-ink--5" />
              <i className="ed-ink ed-ink--6" />
            </span>
          </span>
        </span>

        {/* 02 Layout: Elements flying sequentially into the magazine spread grid */}
        <span
          className={`ed-fx ed-fx--layout ${activeStage === "layout" ? "is-active" : ""}`}
          key={`l-${fxPulse.layout || 0}`}
        >
          <span className="ed-spread">
            <span className="ed-spread__left">
              <i className="ed-slot ed-slot--1 ed-photo-slot" />
              <i className="ed-slot ed-slot--2 ed-col-line" />
              <i className="ed-slot ed-slot--3 ed-col-line" />
            </span>
            <span className="ed-spread__right">
              <i className="ed-slot ed-slot--4 ed-col-line" />
              <i className="ed-slot ed-slot--5 ed-photo-slot ed-photo-slot--sm" />
              <i className="ed-slot ed-slot--6 ed-col-line" />
            </span>
          </span>
        </span>

        {/* 03 Edit: Copyediting words with green/gold checks for correct and X for typo */}
        <span
          className={`ed-fx ed-fx--edit ${activeStage === "edit" ? "is-active" : ""}`}
          key={`e-${fxPulse.edit || 0}`}
        >
          <span className="ed-word-checks">
            <span className="ed-word ed-word--1 is-ok">
              <span>TASTE</span>
              <em>✓</em>
            </span>
            <span className="ed-word ed-word--2 is-err">
              <span>RECPPE</span>
              <em>✕</em>
            </span>
            <span className="ed-word ed-word--3 is-ok">
              <span>ISSUE</span>
              <em>✓</em>
            </span>
          </span>
        </span>

        {/* 04 Release: 3 varied-size dated magazine issues popping up */}
        <span
          className={`ed-fx ed-fx--release ${activeStage === "release" ? "is-active" : ""}`}
          key={`r-${fxPulse.release || 0}`}
        >
          <span className="ed-issues-trio">
            <span className="ed-issue-card ed-issue-card--sm">
              <i />
              <b>03.05</b>
            </span>
            <span className="ed-issue-card ed-issue-card--lg">
              <i />
              <b>03.11</b>
            </span>
            <span className="ed-issue-card ed-issue-card--md">
              <i />
              <b>04.04</b>
            </span>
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
