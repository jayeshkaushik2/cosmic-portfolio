import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { IconType } from "react-icons";
import {
  SiApachekafka,
  SiCelery,
  SiDjango,
  SiDocker,
  SiFastapi,
  SiLinux,
  SiMongodb,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiTypescript,
} from "react-icons/si";
import { TbPlugConnected } from "react-icons/tb";
import EliareOrb from "./EliareOrb";

type TechnologyItem = {
  name: string;
  icon: IconType;
  iconColor: string; // logo colour (brightened to read on the dark glass)
  accent: string; // tint for the badge box / glow
};

type Orbit = {
  id: string;
  label: string; // legend label
  tag: string; // small caption on each card
  radius: number; // px, in canvas space
  duration: number; // seconds per full revolution
  reverse: boolean; // spin direction
  startAngle: number; // deg, offsets the first card
  color: string; // ring colour
  items: TechnologyItem[];
};

/* Innermost orbit first. Edit freely: radius spacing of ~100px keeps cards from touching. */
const orbits: Orbit[] = [
  {
    id: "languages",
    label: "Languages",
    tag: "LANGUAGE",
    radius: 118,
    duration: 46,
    reverse: false,
    startAngle: -90,
    color: "#38bdf8",
    items: [
      { name: "Python", icon: SiPython, iconColor: "#4B9CD3", accent: "#38bdf8" },
      { name: "TypeScript", icon: SiTypescript, iconColor: "#4A8FE0", accent: "#c084fc" },
    ],
  },
  {
    id: "databases",
    label: "Databases",
    tag: "DATABASE",
    radius: 206,
    duration: 62,
    reverse: true,
    startAngle: 30,
    color: "#818cf8",
    items: [
      { name: "PostgreSQL", icon: SiPostgresql, iconColor: "#6FA8DC", accent: "#818cf8" },
      { name: "MongoDB", icon: SiMongodb, iconColor: "#5FBF60", accent: "#c084fc" },
      { name: "Redis", icon: SiRedis, iconColor: "#F0554A", accent: "#f472b6" },
    ],
  },
  {
    id: "frameworks",
    label: "Frameworks",
    tag: "FRAMEWORK",
    radius: 294,
    duration: 80,
    reverse: false,
    startAngle: -30,
    color: "#a855f7",
    items: [
      { name: "FastAPI", icon: SiFastapi, iconColor: "#2DD4BF", accent: "#00d2ff" },
      { name: "Django & DRF", icon: SiDjango, iconColor: "#44B78B", accent: "#a855f7" },
      { name: "React", icon: SiReact, iconColor: "#61DAFB", accent: "#38bdf8" },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    tag: "TOOLING",
    radius: 382,
    duration: 98,
    reverse: true,
    startAngle: 60,
    color: "#22d3ee",
    items: [
      { name: "Celery", icon: SiCelery, iconColor: "#A9CC54", accent: "#22d3ee" },
      { name: "Apache Kafka", icon: SiApachekafka, iconColor: "#E5E7EB", accent: "#e879f9" },
      { name: "Docker", icon: SiDocker, iconColor: "#2496ED", accent: "#60a5fa" },
    ],
  },
  {
    id: "others",
    label: "Others",
    tag: "SYSTEMS",
    radius: 470,
    duration: 120,
    reverse: false,
    startAngle: 15,
    color: "#f472b6",
    items: [
      { name: "WebSockets", icon: TbPlugConnected, iconColor: "#00d2ff", accent: "#00d2ff" },
      { name: "Linux", icon: SiLinux, iconColor: "#FCC624", accent: "#94a3b8" },
    ],
  },
];

const CANVAS = 820; // square box the orbits are laid out in (centre of the system)
const ORB_SIZE = 150; // px, size of the Eliare orb
const CENTER = CANVAS / 2;

/* ---- 3D camera ---- */
const TILT = 66; // flatter plane = wider, shorter orbit that fills a wide space (try 62–70)
const LEAN = 7; // max extra cursor lean, in deg (used for the worst-case height below)
const PERSPECTIVE = 3200;
const SCALE_MAX = 2; // allow the orbit to grow past its designed size
const SCROLL_ZOOM_MIN = 0.32; // orbit zoom multiplier when entering/leaving the section
const DESKTOP_SCROLL_ZOOM_MAX = 1.1; // peak scroll zoom multiplier on desktop
const MOBILE_SCROLL_ZOOM_MAX = 2.5; // peak scroll zoom multiplier on mobile view (max-width: 639px)
const MAX_RADIUS = Math.max(...orbits.map((o) => o.radius));
const FIT_W = 2 * (MAX_RADIUS + 55) * 1.03; // outer ring + half a card each side

// Real vertical extent of the tilted outer ring (front is magnified, back is shrunk
// by perspective), measured at the tallest lean, plus room for the upright cards.
const FIT_H = (() => {
  const t = ((TILT - LEAN) * Math.PI) / 180;
  const z = MAX_RADIUS * Math.sin(t);
  const ring =
    MAX_RADIUS *
    Math.cos(t) *
    (PERSPECTIVE / (PERSPECTIVE - z) + PERSPECTIVE / (PERSPECTIVE + z));
  return ring + 110;
})();

const technologiesStyles = `
@property --tech-glow-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes techSpinBorderBeam {
  0% { --tech-glow-angle: 0deg; }
  100% { --tech-glow-angle: 360deg; }
}

@keyframes orbitSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes orbitSunPulse {
  0%, 100% { transform: scale(1); opacity: 0.85; }
  50% { transform: scale(1.12); opacity: 1; }
}

@keyframes orbitEntrance {
  0% { opacity: 0; filter: blur(6px); transform: scale(0.85); }
  100% { opacity: 1; filter: blur(0); transform: scale(1); }
}

.technologies-section {
  position: relative;
  box-sizing: border-box;
  height: 100vh;
  height: 100svh;
  padding: 80px 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
}

@media (min-width: 640px) {
  .technologies-section {
    padding: 80px 32px 24px;
  }
}

.technologies-heading-wrap {
  flex: none;
  max-width: 1440px;
  margin: 0 auto;
  text-align: center;
}

.technologies-layout {
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 32px;
  /* clips only the top edge, so nothing can ride up over the "Core Technologies" title */
  clip-path: inset(0 -100vw -100vh -100vw);
}

.technologies-stage-col {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  align-self: stretch;
  display: flex;
  justify-content: center;
  align-items: center;
  touch-action: pan-y;
}

.technologies-section-title {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #ffffff;
}

@media (min-width: 640px) {
  .technologies-section-title { font-size: 2.5rem; }
}

.technologies-cosmic-gradient {
  background: linear-gradient(90deg, #bd2fff 0%, #8b5cf6 40%, #38bdf8 80%, #00d2ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* ---------- Stage ---------- */
.orbit-stage {
  --tilt-x: ${TILT}deg;
  --tilt-y: 0deg;
  --orbit-zoom: 1;
  position: relative;
  flex: none;
  overflow: visible;
}

/* 3D: every wrapper between the stage and a card must keep preserve-3d
   (no opacity / filter / overflow on them or the cards flatten into the ring plane). */
.orbit-canvas,
.orbit-ring,
.orbit-item-pos,
.orbit-counter,
.orbit-anchor {
  transform-style: preserve-3d;
}

.orbit-canvas {
  position: absolute;
  left: 50%;
  top: 50%;
}

/* ---------- Sun (interactive wireframe orb) ---------- */
.orbit-sun {
  position: absolute;
  /* billboard: undo the camera tilt so the orb always faces the viewer */
  transform: rotateY(calc(var(--tilt-y) * -1)) rotateX(calc(var(--tilt-x) * -1));
}

.orbit-sun::before {
  content: "";
  position: absolute;
  inset: -30px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(189, 47, 255, 0.28) 0%, rgba(139, 92, 246, 0.12) 42%, transparent 70%);
  animation: orbitSunPulse 5s ease-in-out infinite;
  pointer-events: none;
}

.eliare-orb {
  position: relative;
  pointer-events: none;
}

.eliare-orb-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.eliare-orb-bloom,
.eliare-orb-glow {
  mix-blend-mode: screen;
}

.eliare-orb-name {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 8px 16px;
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #ffffff;
  background: radial-gradient(closest-side, rgba(7, 4, 20, 0.78), transparent);
  text-shadow: 0 0 12px rgba(189, 47, 255, 0.95), 0 0 2px #000000;
}

/* ---------- Rings ---------- */
.orbit-ring {
  position: absolute;
  border-radius: 50%;
  border: 1px dashed var(--orbit-color, rgba(189, 47, 255, 0.3));
  box-shadow:
    0 0 24px -6px var(--orbit-color, rgba(189, 47, 255, 0.3)),
    inset 0 0 24px -10px var(--orbit-color, rgba(189, 47, 255, 0.3));
  animation: orbitSpin var(--orbit-duration, 60s) linear infinite;
  animation-direction: var(--orbit-dir, normal);
  pointer-events: none;
  transition: border-color 0.4s ease, box-shadow 0.4s ease;
}

/* dim without opacity (opacity would flatten the 3D children) */
.orbit-ring.is-dim {
  border-color: rgba(189, 47, 255, 0.07) !important;
  box-shadow: none !important;
}

.orbit-ring.is-dim .tech-card-shell { opacity: 0.25; }

/* Hovering any card freezes the whole system so it is easy to read and click. */
.orbit-stage.is-paused .orbit-ring,
.orbit-stage.is-paused .orbit-counter {
  animation-play-state: paused;
}

.orbit-ring:has(.tech-card-shell:hover) { z-index: 20; }

.orbit-item-pos {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0;
  height: 0;
}

/* Cancels the ring rotation so each card always stays upright. */
.orbit-counter {
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  animation: orbitSpin var(--orbit-duration, 60s) linear infinite;
  animation-direction: var(--orbit-dir-inv, reverse);
}

.orbit-anchor {
  position: absolute;
  left: 0;
  top: 0;
  /* billboard: undo the camera tilt so every card stands upright and faces the viewer */
  transform: translate(-50%, -50%) rotateY(calc(var(--tilt-y) * -1)) rotateX(calc(var(--tilt-x) * -1));
  pointer-events: auto;
}

.orbit-entrance {
  opacity: 0;
  animation: orbitEntrance 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* ---------- Card (same glass + circling beam as before, compact) ---------- */
.tech-card-shell {
  position: relative;
  box-sizing: border-box;
  border-radius: 16px;
  padding: 1.5px;
  background: rgba(189, 47, 255, 0.25);
  box-shadow: 0 12px 30px -12px rgba(0, 0, 0, 0.9);
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, opacity 0.4s ease;
  text-align: center;
  cursor: default;
}

.tech-card-shell::before,
.tech-card-shell::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--tech-glow-angle),
    transparent 0deg,
    transparent 230deg,
    rgba(189, 47, 255, 0.45) 275deg,
    #bd2fff 315deg,
    #ffffff 345deg,
    #bd2fff 360deg
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
}

.tech-card-shell::after {
  inset: -2px;
  padding: 3px;
  filter: blur(10px);
}

.tech-card-shell:hover {
  transform: scale(1.1);
  box-shadow: 0 18px 44px -10px rgba(189, 47, 255, 0.45);
}

.tech-card-shell:hover::before,
.tech-card-shell:hover::after {
  opacity: 1;
  animation: techSpinBorderBeam 2.6s linear infinite;
}

.tech-card-inner {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 80px;
  padding: 8px;
  border-radius: 14.5px;
  background:
    radial-gradient(120% 90% at 0% 0%, rgba(189, 47, 255, 0.14) 0%, transparent 55%),
    linear-gradient(165deg, rgba(16, 10, 40, 0.94) 0%, rgba(7, 4, 20, 0.98) 100%);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.08);
}

.tech-badge-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: 1px solid rgba(189, 47, 255, 0.4);
  font-weight: 800;
  font-size: 0.75rem;
  color: #ffffff;
}

.tech-name {
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.2;
  color: #ffffff;
  white-space: nowrap;
}

.tech-sub {
  margin-top: 4px;
  font-size: 0.5rem;
  letter-spacing: 0.08em;
  color: #38bdf8;
  white-space: nowrap;
}

/* ---------- Legend ---------- */
.orbit-legend {
  flex: none;
  width: 224px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.orbit-legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px;
  border-radius: 14px;
  border: 1px solid rgba(189, 47, 255, 0.3);
  background: rgba(16, 10, 40, 0.7);
  color: #e2e8f0;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: default;
  transition: border-color 0.25s ease, background 0.25s ease, opacity 0.25s ease;
}

.orbit-legend-count {
  margin-left: auto;
  font-size: 0.7rem;
  color: #38bdf8;
}

@media (max-width: 860px) {
  .technologies-layout { flex-direction: column; gap: 16px; }
  .technologies-stage-col { width: 100%; flex: 1 1 auto; min-height: 0; }
  .orbit-legend { width: 100%; flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 8px; }
  .orbit-legend-item { padding: 8px 16px; font-size: 0.8rem; border-radius: 999px; }
  .orbit-legend-count { display: none; }
}

.orbit-legend-item:hover,
.orbit-legend-item.is-active {
  border-color: var(--orbit-color);
  background: rgba(30, 16, 70, 0.85);
}

.orbit-legend-item.is-dim { opacity: 0.45; }

.orbit-legend-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--orbit-color);
  box-shadow: 0 0 10px var(--orbit-color);
}

@media (prefers-reduced-motion: reduce) {
  .orbit-ring,
  .orbit-counter,
  .orbit-sun::before,
  .orbit-entrance,
  .tech-card-shell:hover::before,
  .tech-card-shell:hover::after {
    animation: none !important;
  }
  .orbit-entrance { opacity: 1; }
  .tech-card-shell:hover::before,
  .tech-card-shell:hover::after { opacity: 1; }
}
`;

function TechnologyCard({
  technology,
  tag,
  delay,
  onEnter,
  onLeave,
}: {
  technology: TechnologyItem;
  tag: string;
  delay: number;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <div className="orbit-entrance" style={{ animationDelay: `${delay}s` }}>
      <article
        className="tech-card-shell"
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
      >
        <div className="tech-card-inner">
          <div
            className="tech-badge-box font-display"
            style={{
              backgroundColor: `${technology.accent}22`,
              borderColor: `${technology.accent}66`,
              boxShadow: `0 0 16px ${technology.accent}28`,
            }}
          >
            <technology.icon size={19} color={technology.iconColor} />
          </div>
          <div>
            <div className="tech-name font-display">{technology.name}</div>
            <div className="tech-sub font-mono">{tag}</div>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function TechnologiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const legendRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef(1);
  const zoomRef = useRef(1);
  const scrollZoomRef = useRef(1);
  const [scale, setScale] = useState(1);
  const [activeOrbit, setActiveOrbit] = useState<string | null>(null);

  const applyOrbitZoom = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const effectiveZoom = scrollZoomRef.current * zoomRef.current;
    stage.style.setProperty("--orbit-zoom", effectiveZoom.toFixed(4));
    stage.style.perspective = `${(PERSPECTIVE * scaleRef.current * effectiveZoom).toFixed(1)}px`;
  }, []);

  // Fit the whole orbit (width AND height) into the space left beside / above the legend.
  useEffect(() => {
    const layout = layoutRef.current;
    const legend = legendRef.current;
    if (!layout || !legend) return;
    const update = () => {
      const stacked = window.matchMedia("(max-width: 860px)").matches;
      const gap = stacked ? 16 : 32;
      const w = stacked
        ? layout.clientWidth
        : layout.clientWidth - legend.offsetWidth - gap;
      const h = stacked
        ? layout.clientHeight - legend.offsetHeight - gap
        : layout.clientHeight;
      const nextScale = Math.max(
        0.3,
        Math.min(SCALE_MAX, (w - 16) / FIT_W, (h - 16) / FIT_H),
      );
      scaleRef.current = nextScale;
      setScale(nextScale);
      applyOrbitZoom();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(layout);
    observer.observe(legend);
    return () => observer.disconnect();
  }, [applyOrbitZoom]);

  // Parallax: the whole system leans toward the cursor. Writes CSS variables directly
  // (no React re-render); cards and the sun counter-rotate from the same variables.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = TILT, ty = 0, gx = TILT, gy = 0, raf = 0;
    const tick = () => {
      tx += (gx - tx) * 0.08;
      ty += (gy - ty) * 0.08;
      stage.style.setProperty("--tilt-x", `${tx.toFixed(2)}deg`);
      stage.style.setProperty("--tilt-y", `${ty.toFixed(2)}deg`);
      raf =
        Math.abs(gx - tx) > 0.02 || Math.abs(gy - ty) > 0.02
          ? requestAnimationFrame(tick)
          : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      gy = nx * 10;
      gx = TILT - ny * LEAN;
      kick();
    };
    const onLeave = () => {
      gx = TILT;
      gy = 0;
      kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll-driven zoom: starts small when entering, zooms in as user scrolls in,
  // and zooms back out when leaving toward the next/previous section.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const getMaxScrollZoom = () =>
      window.matchMedia("(max-width: 639px)").matches
        ? MOBILE_SCROLL_ZOOM_MAX
        : DESKTOP_SCROLL_ZOOM_MAX;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scrollZoomRef.current = getMaxScrollZoom();
      applyOrbitZoom();
      return;
    }

    let raf = 0;

    const updateScrollZoom = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const sectionCenter = rect.top + rect.height / 2;
      const viewportCenter = vh / 2;
      const maxDist = (vh + rect.height) / 2 || 1;
      const raw = Math.max(
        0,
        Math.min(1, 1 - Math.abs(sectionCenter - viewportCenter) / maxDist),
      );
      const t = Math.min(1, raw / 0.85);
      const eased = t * t * (3 - 2 * t);
      const maxScrollZoom = getMaxScrollZoom();
      scrollZoomRef.current =
        SCROLL_ZOOM_MIN + (maxScrollZoom - SCROLL_ZOOM_MIN) * eased;
      applyOrbitZoom();
    };

    const scheduleUpdate = () => {
      if (!raf) raf = requestAnimationFrame(updateScrollZoom);
    };

    updateScrollZoom();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [applyOrbitZoom]);

  // Fixed-position 2-finger pinch (plus Ctrl+wheel) zoom in/out.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    let pinchStartDist = 0;
    let pinchStartZoom = zoomRef.current;

    const getTouchDistance = (touches: TouchList) =>
      Math.hypot(
        touches[1].clientX - touches[0].clientX,
        touches[1].clientY - touches[0].clientY,
      );

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchStartDist = getTouchDistance(e.touches);
        pinchStartZoom = zoomRef.current;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      const dist = getTouchDistance(e.touches);
      if (pinchStartDist <= 4) {
        pinchStartDist = dist;
        pinchStartZoom = zoomRef.current;
        return;
      }
      zoomRef.current = Math.min(
        10,
        Math.max(0.15, pinchStartZoom * (dist / pinchStartDist)),
      );
      applyOrbitZoom();
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchStartDist = getTouchDistance(e.touches);
        pinchStartZoom = zoomRef.current;
      } else {
        pinchStartDist = 0;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      zoomRef.current = Math.min(
        10,
        Math.max(0.15, zoomRef.current * Math.exp(-e.deltaY * 0.01)),
      );
      applyOrbitZoom();
    };

    applyOrbitZoom();

    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchmove", onTouchMove, { passive: false });
    viewport.addEventListener("touchend", onTouchEnd, { passive: true });
    viewport.addEventListener("touchcancel", onTouchEnd, { passive: true });
    viewport.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchmove", onTouchMove);
      viewport.removeEventListener("touchend", onTouchEnd);
      viewport.removeEventListener("touchcancel", onTouchEnd);
      viewport.removeEventListener("wheel", onWheel);
    };
  }, [applyOrbitZoom]);

  return (
    <>
      <style>{technologiesStyles}</style>
      <section ref={sectionRef} id="technologies" className="technologies-section"  style={{height: "100vh", justifyContent: "center", alignItems: "center", display: "flex", flexDirection: "column"}}>
        <div className="technologies-heading-wrap">
          <h2 className="technologies-section-title font-display">
            Core <span className="technologies-cosmic-gradient">Technologies</span>
          </h2>
        </div>

        <div ref={layoutRef} className="technologies-layout">
        <div
          ref={viewportRef}
          className="technologies-stage-col"
        >
        <div
          ref={stageRef}
          style={{
            width: FIT_W * scale,
            height: FIT_H * scale,
          }}
          className={`orbit-stage${activeOrbit !== null ? " is-paused" : ""}`}
          aria-label="Technologies grouped by orbit around Eliare"
        >
          <div
            className="orbit-canvas"
            style={{
              width: CANVAS,
              height: CANVAS,
              transform: `translate(-50%, -50%) scale3d(calc(${scale} * var(--orbit-zoom)), calc(${scale} * var(--orbit-zoom)), calc(${scale} * var(--orbit-zoom))) rotateX(var(--tilt-x)) rotateY(var(--tilt-y))`,
            }}
          >
            {/* Sun: interactive wireframe orb */}
            <div
              className="orbit-sun"
              style={{
                left: CENTER - ORB_SIZE / 2,
                top: CENTER - ORB_SIZE / 2,
                width: ORB_SIZE,
                height: ORB_SIZE,
              }}
            >
              <EliareOrb size={ORB_SIZE} showLabel={false} />
            </div>

            {/* Orbits */}
            {orbits.map((orbit, orbitIndex) => {
              const count = orbit.items.length;
              const dim = activeOrbit !== null && activeOrbit !== orbit.id;
              return (
                <div
                  key={orbit.id}
                  className={`orbit-ring${dim ? " is-dim" : ""}`}
                  style={
                    {
                      width: orbit.radius * 2,
                      height: orbit.radius * 2,
                      left: CENTER - orbit.radius,
                      top: CENTER - orbit.radius,
                      "--orbit-color": `${orbit.color}55`,
                      "--orbit-duration": `${orbit.duration}s`,
                      "--orbit-dir": orbit.reverse ? "reverse" : "normal",
                      "--orbit-dir-inv": orbit.reverse ? "normal" : "reverse",
                    } as CSSProperties
                  }
                >
                  {orbit.items.map((technology, i) => {
                    const angle = orbit.startAngle + (360 / count) * i;
                    return (
                      <div
                        key={technology.name}
                        className="orbit-item-pos"
                        style={{
                          transform: `rotate(${angle}deg) translateX(${orbit.radius}px) rotate(${-angle}deg)`,
                        }}
                      >
                        <div className="orbit-counter">
                          <div className="orbit-anchor">
                            <TechnologyCard
                              technology={technology}
                              tag={orbit.tag}
                              delay={0.1 + orbitIndex * 0.18 + i * 0.06}
                              onEnter={() => setActiveOrbit(orbit.id)}
                              onLeave={() => setActiveOrbit(null)}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        </div>

        {/* Legend (right): hover to spotlight one orbit */}
        <div ref={legendRef} className="orbit-legend">
          {orbits.map((orbit) => {
            const dim = activeOrbit !== null && activeOrbit !== orbit.id;
            return (
              <div
                key={orbit.id}
                className={`orbit-legend-item font-display${
                  activeOrbit === orbit.id ? " is-active" : ""
                }${dim ? " is-dim" : ""}`}
                style={{ "--orbit-color": orbit.color } as CSSProperties}
                onMouseEnter={() => setActiveOrbit(orbit.id)}
                onMouseLeave={() => setActiveOrbit(null)}
              >
                <span className="orbit-legend-dot" />
                {orbit.label}
                <span className="orbit-legend-count font-mono">
                  {String(orbit.items.length).padStart(2, "0")}
                </span>
              </div>
            );
          })}
        </div>
        </div>
      </section>
    </>
  );
}