import { useEffect, useRef } from "react";
import { assetPath } from "../../assetPath";

const CARDS = [
  { id: "06", img: "/assets/factory/editorial/background-desktop-v1.webp", label: "LV-06 · Editorial" },
  { id: "05", img: "/assets/factory/cookbook/background-desktop-v1.webp", label: "LV-05 · Cookbook" },
  { id: "04", img: "/assets/factory/story-archive/background-desktop-v1.webp", label: "LV-04 · Story IP" },
  { id: "00", img: "/assets/factory/ai-workflow/background-desktop-v1.webp", label: "LV-00 · AI Lab" },
  { id: "01", img: "/assets/factory/multimedia/background-desktop-v1.webp", label: "LV-01 · Multimedia" },
  { id: "02", img: "/assets/factory/commerce/background-desktop-v1.webp", label: "LV-02 · Commerce" },
  { id: "03", img: "/assets/factory/operation/background-desktop-v1.webp", label: "LV-03 · Operations" },
];

const CENTER_INDEX = 3; // LV-00 starts & finishes in front center
const TOTAL_MS = 2800;

// Smooth easing curves (no abrupt transitions)
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

function getArcPose(offset, stepX) {
  const abs = Math.abs(offset);
  const x = offset * stepX;
  const z = -abs * 120;
  // Left cards tilt +deg inward, right cards tilt -deg inward (max ~24deg, never >90deg)
  const rotY = Math.max(-26, Math.min(26, -offset * 9.5));
  const scale = Math.max(0.74, 1 - abs * 0.082);
  const brightness = Math.max(0.7, 1 - abs * 0.09);
  return { x, y: 0, z, rotY, scale, brightness };
}

export default function IntroCarousel3D({ locale, onComplete }) {
  const cardRefs = useRef([]);
  const curtainRef = useRef(null);
  const rafRef = useRef(null);
  const completedRef = useRef(false);

  function finish() {
    if (completedRef.current) {
      return;
    }
    completedRef.current = true;
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    onComplete?.();
  }

  useEffect(() => {
    const startTime = performance.now();

    function frame(now) {
      const elapsed = Math.min(TOTAL_MS + 320, now - startTime);
      const stepX = Math.min(window.innerWidth * 0.145, 165);

      // Compute continuous pose for all 7 cards in a single rAF pass (zero z-index conflicts!)
      CARDS.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) {
          return;
        }

        const baseOffset = idx - CENTER_INDEX; // -3 .. +3
        const stackRank = Math.abs(baseOffset); // 0 for LV-00 (front), 1..3 behind
        let x = 0;
        let y = 0;
        let z = 0;
        let rotY = 0;
        let scale = 1;
        let brightness = 1;

        if (elapsed <= 800) {
          // Phase 1 (0.0s - 0.8s): Emerge from depth & fan into 3D concave arc
          const p = easeOutQuart(elapsed / 800);
          const target = getArcPose(baseOffset, stepX);
          x = lerp(0, target.x, p);
          z = lerp(-460 - stackRank * 24, target.z, p);
          rotY = lerp(0, target.rotY, p);
          scale = lerp(0.72, target.scale, p);
          brightness = lerp(0.72, target.brightness, p);
        } else if (elapsed <= 1800) {
          // Phase 2 (0.8s - 1.8s): Smooth horizontal 3D carousel cruise across focus
          const p = (elapsed - 800) / 1000;
          const wave = Math.sin(easeInOutSine(p) * Math.PI * 2) * 1.45;
          const dynamicOffset = baseOffset + wave;
          const pose = getArcPose(dynamicOffset, stepX);
          x = pose.x;
          z = pose.z;
          rotY = pose.rotY;
          scale = pose.scale;
          brightness = pose.brightness;
        } else {
          // Phase 3 (1.8s - 2.8s): Smoothly gather back to centered Z-axis stack (LV-00 on top)
          const p = easeOutQuart(Math.min(1, (elapsed - 1800) / 1000));
          const from = getArcPose(baseOffset, stepX);
          const finalZ = idx === CENTER_INDEX ? 0 : -stackRank * 14 - (idx > CENTER_INDEX ? 4 : 0);
          const finalX = idx === CENTER_INDEX ? 0 : -stackRank * 3;
          const finalY = idx === CENTER_INDEX ? 0 : stackRank * 2;

          x = lerp(from.x, finalX, p);
          y = lerp(0, finalY, p);
          z = lerp(from.z, finalZ, p);
          rotY = lerp(from.rotY, 0, p);
          scale = lerp(from.scale, 1, p);
          brightness = lerp(from.brightness, idx === CENTER_INDEX ? 1 : 0.92, p);
        }

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.filter = `brightness(${brightness.toFixed(3)})`;
      });

      // Gentle handoff fade after 2.8s completion
      if (curtainRef.current) {
        if (elapsed > TOTAL_MS) {
          const fadeP = Math.min(1, (elapsed - TOTAL_MS) / 320);
          curtainRef.current.style.opacity = String(1 - fadeP);
        } else {
          curtainRef.current.style.opacity = "1";
        }
      }

      if (elapsed >= TOTAL_MS + 320) {
        finish();
        return;
      }

      rafRef.current = window.requestAnimationFrame(frame);
    }

    rafRef.current = window.requestAnimationFrame(frame);

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="intro-curtain" ref={curtainRef} role="presentation">
      <div className="intro-stage">
        <div className="intro-deck">
          {CARDS.map((card, idx) => (
            <div
              key={card.id}
              className="intro-card"
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
            >
              <img src={assetPath(card.img)} alt="" decoding="async" />
              <span>{card.label}</span>
            </div>
          ))}
        </div>
      </div>
      <button type="button" className="intro-skip-btn" onClick={finish}>
        {locale === "zh" ? "跳過 Skip" : "Skip"} →
      </button>
    </div>
  );
}
