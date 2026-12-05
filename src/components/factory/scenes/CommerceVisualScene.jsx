import { assetPath } from "../../../assetPath";
import { sceneCopy } from "../../../data/siteCopy";
import { useFlowSequence } from "./useFlowSequence";

const STATIONS = [
  { id: "sample", num: "01", x: 24, y: 40, labelY: 54 },
  { id: "compose", num: "02", x: 56, y: 58, labelY: 73 },
  { id: "adapt", num: "03", x: 77, y: 47, labelY: 62 },
  { id: "export", num: "04", x: 90, y: 55, labelY: 70 },
];

export default function CommerceVisualScene({ locale, onStageSelect }) {
  const labels = Object.fromEntries(
    Object.entries(sceneCopy.commerce).map(([key, value]) => [key, value[locale] ?? value.en]),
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
        src={assetPath("/assets/factory/commerce/background-desktop-v1.webp")}
        alt=""
        className="ai-v2-backdrop"
        decoding="async"
      />
      <span className="ai-v2-wash" aria-hidden="true" />

      <span className="ai-v2-fx-layer" aria-hidden="true">
        {/* 01 Sample: Swatch fan + matching fanning square material cards */}
        <span
          className={`cm-fx cm-fx--sample ${activeStage === "sample" ? "is-active" : ""}`}
          key={`s-${fxPulse.sample || 0}`}
        >
          <span className="cm-sample-pair">
            <span className="cm-fan">
              <i className="cm-fan__blade cm-fan__blade--1" />
              <i className="cm-fan__blade cm-fan__blade--2" />
              <i className="cm-fan__blade cm-fan__blade--3" />
              <b className="cm-fan__pin" />
            </span>
            <span className="cm-sq-fan">
              <i className="cm-sq cm-sq--1" />
              <i className="cm-sq cm-sq--2" />
              <i className="cm-sq cm-sq--3" />
            </span>
          </span>
        </span>

        {/* 02 Compose: Products (bottle/jar, box, gift bag) arranging into hero composition */}
        <span
          className={`cm-fx cm-fx--compose ${activeStage === "compose" ? "is-active" : ""}`}
          key={`c-${fxPulse.compose || 0}`}
        >
          <span className="cm-product-stage">
            <svg className="cm-prod cm-prod--bottle" viewBox="0 0 36 48">
              <rect x="13" y="4" width="10" height="7" rx="1.5" />
              <rect x="8" y="12" width="20" height="31" rx="4" />
              <rect x="11" y="20" width="14" height="12" className="cm-prod__label" />
            </svg>
            <svg className="cm-prod cm-prod--box" viewBox="0 0 46 44">
              <rect x="4" y="10" width="38" height="30" rx="2" />
              <path d="M4 18 H42 M23 10 V40" className="cm-prod__ribbon" />
            </svg>
            <svg className="cm-prod cm-prod--jar" viewBox="0 0 40 40">
              <rect x="9" y="8" width="22" height="6" rx="1.5" />
              <rect x="6" y="14" width="28" height="22" rx="5" />
              <rect x="11" y="20" width="18" height="9" className="cm-prod__label" />
            </svg>
          </span>
        </span>

        {/* 03 Adapt: Multi-ratio frames (16:9, 1:1, 9:16) splitting out */}
        <span
          className={`cm-fx cm-fx--adapt ${activeStage === "adapt" ? "is-active" : ""}`}
          key={`a-${fxPulse.adapt || 0}`}
        >
          <span className="cm-ratios">
            <span className="cm-ratio cm-ratio--wide">16:9</span>
            <span className="cm-ratio cm-ratio--sq">1:1</span>
            <span className="cm-ratio cm-ratio--tall">9:16</span>
          </span>
        </span>

        {/* 04 Export: Analytics pie chart + bar chart metrics */}
        <span
          className={`cm-fx cm-fx--export ${activeStage === "export" ? "is-active" : ""}`}
          key={`e-${fxPulse.export || 0}`}
        >
          <span className="cm-analytics">
            <svg className="cm-pie" viewBox="0 0 44 44">
              <circle className="cm-pie__bg" cx="22" cy="22" r="15" />
              <circle className="cm-pie__slice cm-pie__slice--1" cx="22" cy="22" r="15" />
              <circle className="cm-pie__slice cm-pie__slice--2" cx="22" cy="22" r="15" />
            </svg>
            <span className="cm-bars">
              <i className="cm-bar cm-bar--1" />
              <i className="cm-bar cm-bar--2" />
              <i className="cm-bar cm-bar--3" />
              <b>CTR+</b>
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
