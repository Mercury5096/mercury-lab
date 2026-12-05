import { assetPath } from "../../../assetPath";
import { sceneCopy } from "../../../data/siteCopy";
import { useFlowSequence } from "./useFlowSequence";

const STATIONS = [
  { id: "plan", num: "01", x: 11, y: 55, labelY: 71 },
  { id: "cook", num: "02", x: 32, y: 56, labelY: 72 },
  { id: "style", num: "03", x: 54, y: 58, labelY: 73 },
  { id: "capture", num: "04", x: 75, y: 54, labelY: 70 },
];

export default function CookbookProductionScene({ locale, onStageSelect }) {
  const labels = Object.fromEntries(
    Object.entries(sceneCopy.cookbook).map(([key, value]) => [key, value[locale] ?? value.en]),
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
        src={assetPath("/assets/factory/cookbook/background-desktop-v1.webp")}
        alt=""
        className="ai-v2-backdrop"
        decoding="async"
      />
      <span className="ai-v2-wash" aria-hidden="true" />

      <span className="ai-v2-fx-layer" aria-hidden="true">
        {/* 01 Plan: Sticky schedule notes slapping onto the planning board */}
        <span
          className={`ck-fx ck-fx--plan ${activeStage === "plan" ? "is-active" : ""}`}
          key={`p-${fxPulse.plan || 0}`}
        >
          <span className="ck-stickies">
            <i className="ck-sticky ck-sticky--1">MON</i>
            <i className="ck-sticky ck-sticky--2">MENU</i>
            <i className="ck-sticky ck-sticky--3">CHEF</i>
            <i className="ck-sticky ck-sticky--4">PROP</i>
            <i className="ck-sticky ck-sticky--5">SHOOT</i>
          </span>
        </span>

        {/* 02 Cook: Existing illustrated pot prop boiling with bubbling heat + steam */}
        <span
          className={`ck-fx ck-fx--cook ${activeStage === "cook" ? "is-active" : ""}`}
          key={`c-${fxPulse.cook || 0}`}
        >
          <span className="ck-boil-pot">
            <i className="ck-bubble ck-bubble--1" />
            <i className="ck-bubble ck-bubble--2" />
            <i className="ck-bubble ck-bubble--3" />
            <i className="ck-bubble ck-bubble--4" />
            <i className="uf-steam__wisp uf-steam__wisp--1" />
            <i className="uf-steam__wisp uf-steam__wisp--2" />
            <i className="uf-steam__wisp uf-steam__wisp--3" />
            <img
              src={assetPath("/assets/factory/cookbook/props/pot-v1.webp")}
              alt=""
              className="ck-pot-img"
              decoding="async"
            />
            <i className="uf-steam__glow" />
          </span>
        </span>

        {/* 03 Style: Dishes served onto the table one by one using plated-dish prop */}
        <span
          className={`ck-fx ck-fx--style ${activeStage === "style" ? "is-active" : ""}`}
          key={`s-${fxPulse.style || 0}`}
        >
          <span className="ck-serve-table">
            <span className="ck-dish ck-dish--1">
              <img
                src={assetPath("/assets/factory/cookbook/props/plated-dish-v1.webp")}
                alt=""
                decoding="async"
              />
            </span>
            <span className="ck-dish ck-dish--2">
              <img
                src={assetPath("/assets/factory/cookbook/props/plated-dish-v1.webp")}
                alt=""
                decoding="async"
              />
            </span>
            <span className="ck-dish ck-dish--3">
              <img
                src={assetPath("/assets/factory/cookbook/props/plated-dish-v1.webp")}
                alt=""
                decoding="async"
              />
              <i className="ck-spark ck-spark--1">✦</i>
            </span>
          </span>
        </span>

        {/* 04 Capture: Camera tripod prop + focus bracket + studio flash */}
        <span
          className={`ck-fx ck-fx--capture ${activeStage === "capture" ? "is-active" : ""}`}
          key={`f-${fxPulse.capture || 0}`}
        >
          <span className="ck-camera-rig">
            <img
              src={assetPath("/assets/factory/cookbook/props/camera-tripod-v1.webp")}
              alt=""
              className="ck-camera-img"
              decoding="async"
            />
            <span className="ck-shutter-box">
              <i className="ck-shutter__ring" />
              <i className="ck-shutter__flash" />
              <b>SNAP</b>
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
