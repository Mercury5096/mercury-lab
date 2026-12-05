import { assetPath } from "../../../assetPath";
import { sceneCopy } from "../../../data/siteCopy";
import { useEffect, useRef, useState } from "react";

const STATIONS = [
  { id: "research", num: "01", x: 8, y: 60, labelY: 75 },
  { id: "prompt", num: "02", x: 24.5, y: 54, labelY: 70 },
  { id: "generate", num: "03", x: 49.5, y: 46, labelY: 69 },
  { id: "review", num: "04", x: 75, y: 62, labelY: 83 },
  { id: "deliver", num: "05", x: 89.5, y: 68, labelY: 83 },
];

const STAGE_IDS = STATIONS.map((s) => s.id);

export default function AiWorkflowLabScene({ locale, onStageSelect }) {
  const [activeStage, setActiveStage] = useState("");
  const [completedStages, setCompletedStages] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [orbPos, setOrbPos] = useState({ x: 8, y: 60, visible: false, speed: 600 });
  const [fxPulse, setFxPulse] = useState({});
  const timersRef = useRef([]);
  const seqRef = useRef(0);

  const labels = Object.fromEntries(
    Object.entries(sceneCopy.ai).map(([key, value]) => [key, value[locale] ?? value.en]),
  );

  function clearAllTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  useEffect(() => clearAllTimers, []);

  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    timersRef.current.push(id);
  }

  function triggerStation(stageId, doneUpToIndex) {
    seqRef.current += 1;
    const key = seqRef.current;
    setActiveStage(stageId);
    onStageSelect?.(stageId);
    setCompletedStages(STAGE_IDS.slice(0, doneUpToIndex));
    setFxPulse((prev) => ({ ...prev, [stageId]: key }));
  }

  function runFlow(startStage = "research") {
    clearAllTimers();
    const startIdx = Math.max(0, STAGE_IDS.indexOf(startStage));
    const startStation = STATIONS[startIdx];

    setIsPlaying(true);
    setActiveStage("");
    setCompletedStages(STAGE_IDS.slice(0, startIdx));
    setFxPulse({});
    setOrbPos({ x: startStation.x, y: startStation.y, visible: true, speed: 0 });

    let t = 40;

    for (let i = startIdx; i < STATIONS.length; i += 1) {
      const station = STATIONS[i];
      const isFirst = i === startIdx;

      if (isFirst) {
        schedule(() => {
          triggerStation(station.id, i);
        }, t);
        t += 900;
      } else if (station.id === "generate") {
        // Enter 03 neural network left -> pass through center -> exit right
        schedule(() => {
          setOrbPos({ x: 39.5, y: 46, visible: true, speed: 520 });
        }, t);
        t += 520;

        schedule(() => {
          triggerStation("generate", i);
          setOrbPos({ x: 49.5, y: 46, visible: true, speed: 460 });
        }, t);
        t += 560;

        schedule(() => {
          setOrbPos({ x: 59.5, y: 46, visible: true, speed: 460 });
        }, t);
        t += 780;
      } else {
        const travel = 620;
        schedule(() => {
          setOrbPos({ x: station.x, y: station.y, visible: true, speed: travel });
        }, t);
        t += travel;

        schedule(() => {
          triggerStation(station.id, i);
        }, t);
        t += station.id === "review" || station.id === "deliver" ? 1150 : 900;
      }
    }

    schedule(() => {
      setCompletedStages([...STAGE_IDS]);
      setOrbPos((prev) => ({ ...prev, visible: false }));
    }, t);

    schedule(() => {
      setIsPlaying(false);
      setActiveStage("");
      setCompletedStages([]);
      setFxPulse({});
    }, t + 1800);
  }

  function handleSceneClick(event) {
    event.preventDefault();
    event.stopPropagation();
    runFlow("research");
  }

  function handleStepTargetClick(event, stageId) {
    event.preventDefault();
    event.stopPropagation();
    if (event.isTrusted) {
      runFlow("research");
    } else {
      runFlow(stageId);
    }
  }

  const activeIdx = STAGE_IDS.indexOf(activeStage);
  const hintText = isPlaying
    ? activeIdx >= 0
      ? `${activeIdx + 1} / ${STATIONS.length} · ${labels[activeStage]}`
      : locale === "zh"
        ? "✓ 流程完成"
        : "✓ Flow Complete"
    : locale === "zh"
      ? "▶ 點擊畫面播放 01→05 流程"
      : "▶ Click scene to play 01→05 flow";

  return (
    <span
      className={`ai-v2-scene ${isPlaying ? "is-playing" : ""} ${
        activeStage ? `is-stage-${activeStage}` : ""
      }`}
      onClick={handleSceneClick}
    >
      <img
        src={assetPath("/assets/factory/ai-workflow/background-desktop-v1.webp")}
        alt=""
        className="ai-v2-backdrop"
      />
      <span className="ai-v2-wash" aria-hidden="true" />

      {/* Station micro-effects layer (clean, one focused effect per station) */}
      <span className="ai-v2-fx-layer" aria-hidden="true">
        {/* 01 Research: reference cards gathering */}
        <span
          className={`ai-v2-fx ai-v2-fx--research ${
            activeStage === "research" ? "is-active" : ""
          }`}
          key={`r-${fxPulse.research || 0}`}
        >
          <i className="ai-v2-card ai-v2-card--1" />
          <i className="ai-v2-card ai-v2-card--2" />
        </span>

        {/* 02 Prompt: structured prompt lines */}
        <span
          className={`ai-v2-fx ai-v2-fx--prompt ${
            activeStage === "prompt" ? "is-active" : ""
          }`}
          key={`p-${fxPulse.prompt || 0}`}
        >
          <i className="ai-v2-prompt-line ai-v2-prompt-line--1" />
          <i className="ai-v2-prompt-line ai-v2-prompt-line--2" />
          <i className="ai-v2-prompt-line ai-v2-prompt-line--3" />
        </span>

        {/* 03 Generate: AI image/frame generation scan on center monitors */}
        <span
          className={`ai-v2-fx ai-v2-fx--generate ${
            activeStage === "generate" ? "is-active" : ""
          }`}
          key={`g-${fxPulse.generate || 0}`}
        >
          <span className="ai-v2-gen-frame">
            <i className="ai-v2-gen-grid" />
            <i className="ai-v2-gen-panel ai-v2-gen-panel--1" />
            <i className="ai-v2-gen-panel ai-v2-gen-panel--2" />
            <i className="ai-v2-gen-panel ai-v2-gen-panel--3" />
            <i className="ai-v2-gen-scanline" />
          </span>
        </span>

        {/* 04 Review: 3D page-flipping inspection */}
        <span
          className={`ai-v2-fx ai-v2-fx--review ${
            activeStage === "review" ? "is-active" : ""
          }`}
          key={`v-${fxPulse.review || 0}`}
        >
          <span className="ai-v2-book">
            <i className="ai-v2-book__base" />
            <i className="ai-v2-book__page ai-v2-book__page--1" />
            <i className="ai-v2-book__page ai-v2-book__page--2" />
            <i className="ai-v2-book__page ai-v2-book__page--3" />
          </span>
        </span>

        {/* 05 Deliver: sequential checkmarks + completion ripple */}
        <span
          className={`ai-v2-fx ai-v2-fx--deliver ${
            activeStage === "deliver" ? "is-active" : ""
          }`}
          key={`d-${fxPulse.deliver || 0}`}
        >
          <i className="ai-v2-ripple ai-v2-ripple--1" />
          <i className="ai-v2-ripple ai-v2-ripple--2" />
          <span className="ai-v2-checklist">
            <span className="ai-v2-check-item ai-v2-check-item--1">
              <svg viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7.5" /></svg>
              <i />
            </span>
            <span className="ai-v2-check-item ai-v2-check-item--2">
              <svg viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7.5" /></svg>
              <i />
            </span>
            <span className="ai-v2-check-item ai-v2-check-item--3">
              <svg viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7.5" /></svg>
              <i />
            </span>
          </span>
        </span>
      </span>

      {/* Topmost clean dashed path & 03 neural network + 03-style carrier orb */}
      <span className="ai-v2-track-layer" aria-hidden="true">
        <svg
          className="ai-v2-track-svg"
          viewBox="0 0 1000 562.5"
          preserveAspectRatio="none"
        >
          {/* Main dashed flow connecting 01 -> 02 -> 03 -> 04 -> 05 */}
          <path
            className="ai-v2-dashed-path"
            d="M 80 337.5 L 245 303.75 L 395 258.75 L 595 258.75 L 750 348.75 L 895 382.5"
          />

          {/* 03 Neural network upper & lower branches integrated seamlessly */}
          <g
            className={`ai-v2-neural ${
              activeStage === "generate" || completedStages.includes("generate")
                ? "is-lit"
                : ""
            }`}
          >
            <path d="M 395 258.75 L 445 208 L 545 208 L 595 258.75" />
            <path d="M 395 258.75 L 445 310 L 545 310 L 595 258.75" />
            <path d="M 445 208 L 495 258.75 L 545 208" />
            <path d="M 445 310 L 495 258.75 L 545 310" />
            <circle cx="395" cy="258.75" r="5" />
            <circle cx="445" cy="208" r="5" />
            <circle cx="545" cy="208" r="5" />
            <circle cx="495" cy="258.75" r="6" />
            <circle cx="445" cy="310" r="5" />
            <circle cx="545" cy="310" r="5" />
            <circle cx="595" cy="258.75" r="5" />
          </g>
        </svg>

        {STATIONS.map((station) => {
          const isCurrent = activeStage === station.id;
          const isDone = completedStages.includes(station.id);
          return (
            <i
              key={station.id}
              className={`ai-v2-node ${isCurrent ? "is-current" : ""} ${
                isDone ? "is-done" : ""
              }`}
              style={{ left: `${station.x}%`, top: `${station.y}%` }}
            />
          );
        })}

        <i
          className={`ai-v2-orb ${orbPos.visible ? "is-visible" : ""}`}
          style={{
            left: `${orbPos.x}%`,
            top: `${orbPos.y}%`,
            transitionDuration: `${orbPos.speed}ms, ${orbPos.speed}ms, 200ms`,
          }}
        />
      </span>

      {/* Interactive station labels lighting up in sequence */}
      {STATIONS.map((station) => {
        const isCurrent = activeStage === station.id;
        const isDone = completedStages.includes(station.id);
        return (
          <span
            key={station.id}
            data-stage={station.id}
            className={`ai-v2-label ${isCurrent ? "is-current" : ""} ${
              isDone ? "is-done" : ""
            }`}
            style={{ left: `${station.x}%`, top: `${station.labelY}%` }}
            onClick={(event) => handleStepTargetClick(event, station.id)}
          >
            <em>{station.num}</em> {labels[station.id]}
          </span>
        );
      })}

      <span className={`ai-play-pill ${isPlaying ? "is-playing" : ""}`}>
        {hintText}
      </span>

      <span className="ai-workflow-scene__key">
        <small>{labels.keySmall}</small>
        <strong>{labels.keyStrong}</strong>
      </span>
    </span>
  );
}
