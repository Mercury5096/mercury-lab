import { useEffect, useRef } from "react";
import { assetPath } from "../../assetPath";

// Bottom (idx 0 = LV-00) -> Top (idx 7 = LV-07) in architectural floor order
const FLOOR_PLATES = [
  { id: "00", img: "/assets/factory/ai-workflow/background-desktop-v1.webp", label: "LV-00 · AI Lab" },
  { id: "01", img: "/assets/factory/multimedia/background-desktop-v1.webp", label: "LV-01 · Multimedia" },
  { id: "02", img: "/assets/factory/commerce/background-desktop-v1.webp", label: "LV-02 · Commerce" },
  { id: "03", img: "/assets/factory/operation/background-desktop-v1.webp", label: "LV-03 · Operations" },
  { id: "04", img: "/assets/factory/story-archive/background-desktop-v1.webp", label: "LV-04 · Story IP" },
  { id: "05", img: "/assets/factory/cookbook/background-desktop-v1.webp", label: "LV-05 · Cookbook" },
  { id: "06", img: "/assets/factory/editorial/background-desktop-v1.webp", label: "LV-06 · Editorial" },
  { id: "07", img: "/assets/factory/print/background-desktop-v2.webp", label: "LV-07 · Print" },
];

// Cinematic, unhurried 4.65s timeline so the eye can savor each stage
const STAGE1_END = 2050; // 0.00s - 2.05s: Explode open & hover while golden beam scans top-to-bottom
const STAGE2_END = 3350; // 2.05s - 3.35s: Smoothly compress & flatten into 1:1 deck
const COVER_START = 3450; // Brief pause on stacked floors, then Cover Sheet descends
const TOTAL_MS = 4650; // 3.45s - 4.65s: Cover Sheet lands gently & locks with subtle gold rim glow

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

export default function IntroCarousel3D({ coverPreview, locale, onComplete }) {
  const plateRefs = useRef([]);
  const coverRef = useRef(null);
  const beamRef = useRef(null);
  const flashRef = useRef(null);
  const rafRef = useRef(null);
  const doneRef = useRef(false);

  function finish() {
    if (doneRef.current) {
      return;
    }
    doneRef.current = true;
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    onComplete?.();
  }

  useEffect(() => {
    const start = performance.now();

    function frame(now) {
      const elapsed = Math.min(TOTAL_MS, now - start);
      const vGap = Math.min(window.innerHeight * 0.054, 44);

      FLOOR_PLATES.forEach((_, idx) => {
        const el = plateRefs.current[idx];
        if (!el) {
          return;
        }

        const centered = idx - 3.5; // -3.5 .. +3.5
        let x = 0;
        let y = 0;
        let z = 0;
        let rotX = 0;
        let rotZ = 0;
        let scale = 1;
        let brightness = 1;

        if (elapsed <= STAGE1_END) {
          // Stage 1 (0.0s - 2.05s): Graceful architectural explosion + unhurried hover & scan
          const openP = easeOutCubic(Math.min(1, elapsed / 1150));
          const hoverFloat =
            elapsed > 900 ? Math.sin(((elapsed - 900) / 1150) * Math.PI) * 4 : 0;
          const scanPos = (elapsed / STAGE1_END) * 9.5 - 0.8;
          const distToBeam = Math.abs(7 - idx - scanPos);
          const beamBoost = Math.max(0, 1 - distToBeam * 0.85) * 0.24;

          y = lerp(0, -centered * vGap, openP) - hoverFloat;
          z = lerp(-120, centered * 32, openP);
          rotX = lerp(22, 52, openP);
          rotZ = lerp(-5, -16, openP) + (elapsed > 900 ? ((elapsed - 900) / 1150) * 3 : 0);
          scale = lerp(0.56, 0.67, openP);
          brightness = Math.min(1.2, 0.78 + (idx / 7) * 0.22 + beamBoost);
        } else if (elapsed <= STAGE2_END) {
          // Stage 2 (2.05s - 3.35s): Measured, weighty compression into 1:1 deck
          const p = easeInOutCubic((elapsed - STAGE1_END) / (STAGE2_END - STAGE1_END));
          const stackDepth = (7 - idx) * 2;
          y = lerp(-centered * vGap, stackDepth, p);
          z = lerp(centered * 32, -stackDepth * 3, p);
          rotX = lerp(52, 0, p);
          rotZ = lerp(-13, 0, p);
          scale = lerp(0.67, 1, p);
          brightness = lerp(0.84 + (idx / 7) * 0.16, 0.96, p);
        } else {
          // Stage 3 (3.35s - 4.65s): Hold crisp deck underneath while Cover Sheet lands on top
          const stackDepth = (7 - idx) * 2;
          y = stackDepth;
          z = -stackDepth * 3;
          rotX = 0;
          rotZ = 0;
          scale = 1;
          brightness = 0.95;
        }

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.filter = `brightness(${brightness.toFixed(3)})`;
      });

      // Vertical golden laser axis during Stage 1
      if (beamRef.current) {
        if (elapsed <= STAGE1_END) {
          const bp = easeOutCubic(Math.min(1, elapsed / 1650));
          const fadeOut = elapsed > 1750 ? 1 - (elapsed - 1750) / 300 : 1;
          beamRef.current.style.opacity = Math.max(0, fadeOut).toFixed(3);
          beamRef.current.style.transform = `translateX(-50%) scaleY(${bp.toFixed(3)})`;
        } else {
          beamRef.current.style.opacity = "0";
        }
      }

      // Stage 3 (3.45s - 4.65s): Cover Sheet descends unhurriedly onto the stacked deck
      if (coverRef.current) {
        if (elapsed < COVER_START) {
          coverRef.current.style.opacity = "0";
          coverRef.current.style.transform =
            "translate3d(0px, -64px, 165px) rotateX(11deg) scale(1.05)";
        } else {
          const cp = easeOutQuart(Math.min(1, (elapsed - COVER_START) / 980));
          const op = Math.min(1, (elapsed - COVER_START) / 380);
          const cy = lerp(-64, 0, cp);
          const cz = lerp(165, 4, cp);
          const crx = lerp(11, 0, cp);
          const cs = lerp(1.05, 1, cp);
          coverRef.current.style.opacity = op.toFixed(3);
          coverRef.current.style.transform = `translate3d(0px, ${cy.toFixed(2)}px, ${cz.toFixed(2)}px) rotateX(${crx.toFixed(2)}deg) scale(${cs.toFixed(4)})`;
        }
      }

      // Subtle gold rim flash when cover locks onto deck
      if (flashRef.current) {
        if (elapsed >= 4280 && elapsed <= TOTAL_MS) {
          const fp = (elapsed - 4280) / (TOTAL_MS - 4280);
          flashRef.current.style.opacity = String(Math.sin(fp * Math.PI) * 0.72);
        } else {
          flashRef.current.style.opacity = "0";
        }
      }

      if (elapsed >= TOTAL_MS) {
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
    <div className="deck-intro-inplace" role="presentation">
      <div className="deck-intro-3d">
        <i className="deck-intro-beam" ref={beamRef} aria-hidden="true" />

        {FLOOR_PLATES.map((plate, idx) => (
          <div
            key={plate.id}
            className="deck-intro-plate"
            ref={(el) => {
              plateRefs.current[idx] = el;
            }}
          >
            <img src={assetPath(plate.img)} alt="" decoding="async" />
            <span>{plate.label}</span>
          </div>
        ))}

        <div className="deck-intro-cover" ref={coverRef}>
          {coverPreview}
          <i className="deck-intro-flash" ref={flashRef} aria-hidden="true" />
        </div>
      </div>

      <button type="button" className="deck-intro-skip" onClick={finish}>
        {locale === "zh" ? "跳過動畫 Skip →" : "Skip Intro →"}
      </button>
    </div>
  );
}
