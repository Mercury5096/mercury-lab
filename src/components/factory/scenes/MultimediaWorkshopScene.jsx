import { assetPath } from "../../../assetPath";
import { sceneCopy } from "../../../data/siteCopy";
import { useEffect, useRef, useState } from "react";

const STATIONS = [
  { id: "storyboard", num: "01", x: 15, y: 38, labelY: 54 },
  { id: "edit", num: "02", x: 47, y: 47, labelY: 61 },
  { id: "prototype", num: "03", x: 69, y: 53, labelY: 67 },
  { id: "test", num: "04", x: 89, y: 48, labelY: 69 },
];

const STAGE_IDS = STATIONS.map((s) => s.id);

export default function MultimediaWorkshopScene({ locale, onStageSelect }) {
  const [activeStage, setActiveStage] = useState("");
  const [completedStages, setCompletedStages] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [orbPos, setOrbPos] = useState({ x: 15, y: 38, visible: false, speed: 620 });
  const [fxPulse, setFxPulse] = useState({});
  const timersRef = useRef([]);
  const seqRef = useRef(0);

  const labels = Object.fromEntries(
    Object.entries(sceneCopy.multimedia).map(([key, value]) => [key, value[locale] ?? value.en]),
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

  function runFlow(startStage = "storyboard") {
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
      const dwell = 1150;

      if (i === startIdx) {
        schedule(() => {
          triggerStation(station.id, i);
        }, t);
        t += dwell;
      } else {
        const travel = 640;
        schedule(() => {
          setOrbPos({ x: station.x, y: station.y, visible: true, speed: travel });
        }, t);
        t += travel;

        schedule(() => {
          triggerStation(station.id, i);
        }, t);
        t += dwell;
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
    runFlow("storyboard");
  }

  function handleStepTargetClick(event, stageId) {
    event.preventDefault();
    event.stopPropagation();
    if (event.isTrusted) {
      runFlow("storyboard");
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
      ? "▶ 點擊畫面播放 01→04 流程"
      : "▶ Click scene to play 01→04 flow";

  return (
    <span
      className={`ai-v2-scene mm-v2-scene ${isPlaying ? "is-playing" : ""}`}
      onClick={handleSceneClick}
    >
      <img
        src={assetPath("/assets/factory/multimedia/background-desktop-v1.webp")}
        alt=""
        className="ai-v2-backdrop"
        decoding="async"
      />
      <span className="ai-v2-wash" aria-hidden="true" />

      {/* LV-01 Tailored Station Micro-Effects */}
      <span className="ai-v2-fx-layer" aria-hidden="true">
        {/* 01 Storyboard: 3 sequential storyboard frames lighting up on left wall */}
        <span
          className={`mm-v2-fx mm-v2-fx--storyboard ${
            activeStage === "storyboard" ? "is-active" : ""
          }`}
          key={`sb-${fxPulse.storyboard || 0}`}
        >
          <span className="mm-v2-shot mm-v2-shot--1">
            <em>01</em>
            <i />
          </span>
          <span className="mm-v2-shot mm-v2-shot--2">
            <em>02</em>
            <i />
          </span>
          <span className="mm-v2-shot mm-v2-shot--3">
            <em>03</em>
            <i />
          </span>
        </span>

        {/* 02 Edit: script/subtitle line-by-line editing + multi-track timeline + studio speakers */}
        <span
          className={`mm-v2-fx mm-v2-fx--edit ${
            activeStage === "edit" ? "is-active" : ""
          }`}
          key={`ed-${fxPulse.edit || 0}`}
        >
          <span className="mm-v2-speaker mm-v2-speaker--left">
            <i />
            <i />
          </span>
          <span className="mm-v2-edit-dual">
            <span className="mm-v2-script-pane">
              <span className="mm-v2-script-row mm-v2-script-row--1">
                <em>00:01</em>
                <i />
              </span>
              <span className="mm-v2-script-row mm-v2-script-row--2">
                <em>00:04</em>
                <i />
              </span>
              <span className="mm-v2-script-row mm-v2-script-row--3">
                <em>00:08</em>
                <i />
              </span>
              <span className="mm-v2-script-row mm-v2-script-row--4">
                <em>00:12</em>
                <i />
              </span>
            </span>
            <span className="mm-v2-timeline-deck">
              <i className="mm-v2-track mm-v2-track--1" />
              <i className="mm-v2-track mm-v2-track--2" />
              <i className="mm-v2-track mm-v2-track--3" />
              <i className="mm-v2-playhead" />
            </span>
          </span>
          <span className="mm-v2-speaker mm-v2-speaker--right">
            <i />
            <i />
          </span>
        </span>

        {/* 03 Prototype: multiple 3D modular blocks snapping and linking together */}
        <span
          className={`mm-v2-fx mm-v2-fx--prototype ${
            activeStage === "prototype" ? "is-active" : ""
          }`}
          key={`pr-${fxPulse.prototype || 0}`}
        >
          <svg className="mm-v2-cluster" viewBox="0 0 110 82">
            {/* Link connectors */}
            <path className="mm-v2-cluster__link" d="M32 48 L55 36 L78 48 M55 36 L55 18" />

            {/* Left module */}
            <g className="mm-v2-mod mm-v2-mod--1">
              <polygon points="32,34 46,42 32,50 18,42" className="mm-v2-cube__top" />
              <polygon points="18,42 32,50 32,66 18,58" className="mm-v2-cube__left" />
              <polygon points="46,42 32,50 32,66 46,58" className="mm-v2-cube__right" />
            </g>

            {/* Right module */}
            <g className="mm-v2-mod mm-v2-mod--2">
              <polygon points="78,34 92,42 78,50 64,42" className="mm-v2-cube__top" />
              <polygon points="64,42 78,50 78,66 64,58" className="mm-v2-cube__left" />
              <polygon points="92,42 78,50 78,66 92,58" className="mm-v2-cube__right" />
            </g>

            {/* Center top module snapping on */}
            <g className="mm-v2-mod mm-v2-mod--3">
              <polygon points="55,10 72,20 55,30 38,20" className="mm-v2-cube__top" />
              <polygon points="38,20 55,30 55,48 38,38" className="mm-v2-cube__left" />
              <polygon points="72,20 55,30 55,48 72,38" className="mm-v2-cube__right" />
            </g>

            {/* Snap joint nodes */}
            <circle className="mm-v2-joint mm-v2-joint--1" cx="38" cy="44" r="2.8" />
            <circle className="mm-v2-joint mm-v2-joint--2" cx="72" cy="44" r="2.8" />
            <circle className="mm-v2-joint mm-v2-joint--3" cx="55" cy="30" r="3.2" />
          </svg>
        </span>

        {/* 04 Test: TV PLAY live signal + audio equalizer bars (unique to LV-01) */}
        <span
          className={`mm-v2-fx mm-v2-fx--test ${
            activeStage === "test" ? "is-active" : ""
          }`}
          key={`ts-${fxPulse.test || 0}`}
        >
          <span className="mm-v2-play-screen">
            <span className="mm-v2-play-badge">▶ LIVE</span>
            <span className="mm-v2-eq">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </span>
        </span>
      </span>

      {/* Topmost clean dashed path connecting the 4 real workshop stations + 03-style orb */}
      <span className="ai-v2-track-layer" aria-hidden="true">
        <svg
          className="ai-v2-track-svg"
          viewBox="0 0 1000 562.5"
          preserveAspectRatio="none"
        >
          <path
            className="ai-v2-dashed-path"
            d="M 150 213.75 L 470 264.375 L 690 298.125 L 890 270"
          />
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
