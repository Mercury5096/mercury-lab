import { useEffect, useRef, useState } from "react";

export function useFlowSequence(stations, onStageSelect, dwellMs = 1120) {
  const stageIds = stations.map((s) => s.id);
  const [activeStage, setActiveStage] = useState("");
  const [completedStages, setCompletedStages] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [orbPos, setOrbPos] = useState({
    x: stations[0].x,
    y: stations[0].y,
    visible: false,
    speed: 620,
  });
  const [fxPulse, setFxPulse] = useState({});
  const timersRef = useRef([]);
  const seqRef = useRef(0);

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
    setCompletedStages(stageIds.slice(0, doneUpToIndex));
    setFxPulse((prev) => ({ ...prev, [stageId]: key }));
  }

  function runFlow(startStage = stations[0].id) {
    clearAllTimers();
    const startIdx = Math.max(0, stageIds.indexOf(startStage));
    const startStation = stations[startIdx];

    setIsPlaying(true);
    setActiveStage("");
    setCompletedStages(stageIds.slice(0, startIdx));
    setFxPulse({});
    setOrbPos({ x: startStation.x, y: startStation.y, visible: true, speed: 0 });

    let t = 40;

    for (let i = startIdx; i < stations.length; i += 1) {
      const station = stations[i];
      if (i === startIdx) {
        schedule(() => triggerStation(station.id, i), t);
        t += dwellMs;
      } else {
        const travel = 620;
        schedule(() => {
          setOrbPos({ x: station.x, y: station.y, visible: true, speed: travel });
        }, t);
        t += travel;

        schedule(() => triggerStation(station.id, i), t);
        t += dwellMs;
      }
    }

    schedule(() => {
      setCompletedStages([...stageIds]);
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
    runFlow(stations[0].id);
  }

  function handleStepTargetClick(event, stageId) {
    event.preventDefault();
    event.stopPropagation();
    if (event.isTrusted) {
      runFlow(stations[0].id);
    } else {
      runFlow(stageId);
    }
  }

  const svgPath = stations
    .map((s, idx) => `${idx === 0 ? "M" : "L"} ${s.x * 10} ${s.y * 5.625}`)
    .join(" ");

  return {
    activeStage,
    completedStages,
    fxPulse,
    handleSceneClick,
    handleStepTargetClick,
    isPlaying,
    orbPos,
    stageIds,
    svgPath,
  };
}
