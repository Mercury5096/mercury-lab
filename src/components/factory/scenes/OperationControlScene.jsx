import { assetPath } from "../../../assetPath";
import { sceneCopy } from "../../../data/siteCopy";
import { useFlowSequence } from "./useFlowSequence";

const STATIONS = [
  { id: "intake", num: "01", x: 11, y: 49, labelY: 64 },
  { id: "assign", num: "02", x: 36, y: 41, labelY: 54 },
  { id: "track", num: "03", x: 61, y: 54, labelY: 68 },
  { id: "deliver", num: "04", x: 89, y: 51, labelY: 66 },
];

export default function OperationControlScene({ locale, onStageSelect }) {
  const labels = Object.fromEntries(
    Object.entries(sceneCopy.operation).map(([key, value]) => [key, value[locale] ?? value.en]),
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
        src={assetPath("/assets/factory/operation/background-desktop-v1.webp")}
        alt=""
        className="ai-v2-backdrop"
        decoding="async"
      />
      <span className="ai-v2-wash" aria-hidden="true" />

      <span className="ai-v2-fx-layer" aria-hidden="true">
        {/* 01 Intake: Icon-only framed cards (Marketing, Editorial, Outsource, Schedule) */}
        <span
          className={`op-fx op-fx--intake ${activeStage === "intake" ? "is-active" : ""}`}
          key={`i-${fxPulse.intake || 0}`}
        >
          <span className="op-intake-grid">
            <span className="op-req op-req--1" aria-label="Marketing">
              <svg viewBox="0 0 24 24"><path d="M4 11V13H7L13 17V7L7 11H4ZM16 9.5C17.2 10.3 17.8 11.1 17.8 12C17.8 12.9 17.2 13.7 16 14.5" /></svg>
            </span>
            <span className="op-req op-req--2" aria-label="Editorial">
              <svg viewBox="0 0 24 24"><path d="M4 20H8L18.5 9.5L14.5 5.5L4 16V20ZM13 7L17 11" /></svg>
            </span>
            <span className="op-req op-req--3" aria-label="Vendor">
              <svg viewBox="0 0 24 24"><path d="M4 8L12 4L20 8V16L12 20L4 16V8ZM4 8L12 12L20 8M12 12V20" /></svg>
            </span>
            <span className="op-req op-req--4" aria-label="Schedule">
              <svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3V7M16 3V7M4 10H20" /></svg>
            </span>
          </span>
        </span>

        {/* 02 Assign: Icon-only radial dispatch (Editor, Photographer, Illustrator, Dev) */}
        <span
          className={`op-fx op-fx--assign ${activeStage === "assign" ? "is-active" : ""}`}
          key={`a-${fxPulse.assign || 0}`}
        >
          <span className="op-dispatch-hub">
            <span className="op-hub-core">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 3V6M12 18V21M3 12H6M18 12H21" /></svg>
            </span>
            <span className="op-dispatch-role op-dispatch-role--1" aria-label="Editor">
              <svg viewBox="0 0 24 24"><path d="M4 20H8L18.5 9.5L14.5 5.5L4 16V20Z" /></svg>
            </span>
            <span className="op-dispatch-role op-dispatch-role--2" aria-label="Photographer">
              <svg viewBox="0 0 24 24"><path d="M4 8H8L10 5H14L16 8H20V19H4V8Z" /><circle cx="12" cy="13.5" r="3.2" /></svg>
            </span>
            <span className="op-dispatch-role op-dispatch-role--3" aria-label="Illustrator">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><circle cx="9" cy="10" r="1.2" /><circle cx="13" cy="8.5" r="1.2" /><circle cx="15.5" cy="12" r="1.2" /></svg>
            </span>
            <span className="op-dispatch-role op-dispatch-role--4" aria-label="Developer">
              <svg viewBox="0 0 24 24"><path d="M8 8L4 12L8 16M16 8L20 12L16 16M13.5 6L10.5 18" /></svg>
            </span>
          </span>
        </span>

        {/* 03 Track: Tracking arrows sweeping across live progress lanes */}
        <span
          className={`op-fx op-fx--track ${activeStage === "track" ? "is-active" : ""}`}
          key={`t-${fxPulse.track || 0}`}
        >
          <span className="op-track-lanes">
            <span className="op-lane op-lane--1">
              <i className="op-lane__bar" />
              <em className="op-lane__arrow">➤</em>
            </span>
            <span className="op-lane op-lane--2">
              <i className="op-lane__bar" />
              <em className="op-lane__arrow">➤</em>
            </span>
            <span className="op-lane op-lane--3">
              <i className="op-lane__bar" />
              <em className="op-lane__arrow">➤</em>
            </span>
          </span>
        </span>

        {/* 04 Deliver: Consistent gold wireframe cloud + large gold file icons uploading */}
        <span
          className={`op-fx op-fx--deliver ${activeStage === "deliver" ? "is-active" : ""}`}
          key={`d-${fxPulse.deliver || 0}`}
        >
          <span className="op-cloud-stage">
            <svg className="op-cloud-svg" viewBox="0 0 88 52">
              <path d="M24 44 H66 C74 44 80 38 80 30 C80 23 74 17 66 17 C63 8 54 4 44 4 C33 4 24 11 22 21 C13 22 7 28 7 34 C7 40 14 44 24 44 Z" />
            </svg>
            <svg className="op-packet op-packet--1" viewBox="0 0 24 28">
              <path d="M4 3H15L20 8V25H4V3ZM15 3V8H20M8 14H16M8 19H14" />
            </svg>
            <svg className="op-packet op-packet--2" viewBox="0 0 24 28">
              <path d="M4 3H15L20 8V25H4V3ZM15 3V8H20M8 14H16M8 19H14" />
            </svg>
            <svg className="op-packet op-packet--3" viewBox="0 0 24 28">
              <path d="M4 3H15L20 8V25H4V3ZM15 3V8H20M8 14H16M8 19H14" />
            </svg>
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
