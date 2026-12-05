import { assetPath } from "../../../assetPath";
import { sceneCopy } from "../../../data/siteCopy";
import { useFlowSequence } from "./useFlowSequence";

const STATIONS = [
  { id: "scan", num: "01", x: 14, y: 54, labelY: 70 },
  { id: "arrange", num: "02", x: 48, y: 62, labelY: 76 },
  { id: "proof", num: "03", x: 72, y: 31, labelY: 46 },
  { id: "output", num: "04", x: 82, y: 60, labelY: 75 },
];

export default function PrintEngineScene({ locale, onStageSelect }) {
  const labels = Object.fromEntries(
    Object.entries(sceneCopy.print).map(([key, value]) => [key, value[locale] ?? value.en]),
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
        src={assetPath("/assets/factory/print/background-desktop-v2.webp")}
        alt=""
        className="ai-v2-backdrop"
        decoding="async"
      />
      <span className="ai-v2-wash" aria-hidden="true" />

      <span className="ai-v2-fx-layer" aria-hidden="true">
        {/* 01 Scan: Batch scanning multiple manuscript sheets rapidly */}
        <span
          className={`pr-fx pr-fx--scan ${activeStage === "scan" ? "is-active" : ""}`}
          key={`s-${fxPulse.scan || 0}`}
        >
          <span className="pr-scanner-bed">
            <i className="pr-feed-page pr-feed-page--1" />
            <i className="pr-feed-page pr-feed-page--2" />
            <i className="pr-feed-page pr-feed-page--3" />
            <i className="pr-feed-page pr-feed-page--4" />
            <i className="pr-scan-beam" />
          </span>
        </span>

        {/* 02 Arrange: Comic speech bubbles popping in for translated text fitting */}
        <span
          className={`pr-fx pr-fx--arrange ${activeStage === "arrange" ? "is-active" : ""}`}
          key={`a-${fxPulse.arrange || 0}`}
        >
          <span className="pr-bubbles">
            <span className="pr-bubble pr-bubble--1">Aa</span>
            <span className="pr-bubble pr-bubble--2">文</span>
            <span className="pr-bubble pr-bubble--3">OK!</span>
          </span>
        </span>

        {/* 03 Proof: 3 rows of CMYK swatches popping in shuffled order + registration crosshair */}
        <span
          className={`pr-fx pr-fx--proof ${activeStage === "proof" ? "is-active" : ""}`}
          key={`p-${fxPulse.proof || 0}`}
        >
          <span className="pr-cmyk-wall">
            <span className="pr-crosshair">⊕</span>
            <span className="pr-cmyk-rows">
              <span className="pr-cmyk">
                <i className="pr-c pr-pop-3">C</i>
                <i className="pr-m pr-pop-1">M</i>
                <i className="pr-y pr-pop-4">Y</i>
                <i className="pr-k pr-pop-2">K</i>
              </span>
              <span className="pr-cmyk">
                <i className="pr-c pr-pop-2">C</i>
                <i className="pr-m pr-pop-5">M</i>
                <i className="pr-y pr-pop-1">Y</i>
                <i className="pr-k pr-pop-6">K</i>
              </span>
              <span className="pr-cmyk">
                <i className="pr-c pr-pop-5">C</i>
                <i className="pr-m pr-pop-3">M</i>
                <i className="pr-y pr-pop-6">Y</i>
                <i className="pr-k pr-pop-4">K</i>
              </span>
            </span>
          </span>
        </span>

        {/* 04 Output: Pages gathering & saddle-stitch binding into a finished booklet */}
        <span
          className={`pr-fx pr-fx--output ${activeStage === "output" ? "is-active" : ""}`}
          key={`o-${fxPulse.output || 0}`}
        >
          <span className="pr-bindery">
            <span className="pr-booklet">
              <i className="pr-booklet__page pr-booklet__page--1" />
              <i className="pr-booklet__page pr-booklet__page--2" />
              <i className="pr-booklet__cover" />
              <i className="pr-staple pr-staple--top" />
              <i className="pr-staple pr-staple--bot" />
            </span>
            <b>BOUND</b>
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
