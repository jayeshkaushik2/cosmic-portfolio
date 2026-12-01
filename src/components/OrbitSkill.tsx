import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

type TechnologyItem = {
  name: string;
  badge: string;
  accent: string;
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
    radius: 120,
    duration: 46,
    reverse: false,
    startAngle: -90,
    color: "#38bdf8",
    items: [
      { name: "Python", badge: "PY", accent: "#38bdf8" },
      { name: "TypeScript", badge: "TS", accent: "#c084fc" },
    ],
  },
  {
    id: "databases",
    label: "Databases",
    tag: "DATABASE",
    radius: 220,
    duration: 62,
    reverse: true,
    startAngle: 30,
    color: "#818cf8",
    items: [
      { name: "PostgreSQL", badge: "PG", accent: "#818cf8" },
      { name: "MongoDB", badge: "MG", accent: "#c084fc" },
      { name: "Redis", badge: "RD", accent: "#f472b6" },
    ],
  },
  {
    id: "frameworks",
    label: "Frameworks",
    tag: "FRAMEWORK",
    radius: 320,
    duration: 80,
    reverse: false,
    startAngle: -30,
    color: "#a855f7",
    items: [
      { name: "FastAPI", badge: "FA", accent: "#00d2ff" },
      { name: "Django & DRF", badge: "DJ", accent: "#a855f7" },
      { name: "React", badge: "RE", accent: "#38bdf8" },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    tag: "TOOLING",
    radius: 420,
    duration: 98,
    reverse: true,
    startAngle: 60,
    color: "#22d3ee",
    items: [
      { name: "Celery", badge: "CL", accent: "#22d3ee" },
      { name: "Apache Kafka", badge: "KF", accent: "#e879f9" },
      { name: "Docker", badge: "DK", accent: "#60a5fa" },
    ],
  },
  {
    id: "others",
    label: "Others",
    tag: "SYSTEMS",
    radius: 520,
    duration: 120,
    reverse: false,
    startAngle: 15,
    color: "#f472b6",
    items: [
      { name: "WebSockets", badge: "WS", accent: "#00d2ff" },
      { name: "Linux", badge: "LNX", accent: "#94a3b8" },
    ],
  },
];

const CANVAS = 1160; // square canvas the orbits are laid out in
const CENTER = CANVAS / 2;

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

.technologies-heading-wrap {
  max-width: 1280px;
  margin: 0 auto 24px auto;
  padding: 0 16px;
  text-align: center;
}

.technologies-section-title {
  margin: 0;
  font-size: 1.875rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #ffffff;
}

@media (min-width: 640px) {
  .technologies-section-title { font-size: 3rem; }
}

.technologies-cosmic-gradient {
  background: linear-gradient(90deg, #bd2fff 0%, #8b5cf6 40%, #38bdf8 80%, #00d2ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* ---------- Stage ---------- */
.orbit-stage {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.orbit-canvas {
  position: absolute;
  left: 50%;
  top: 0;
  transform-origin: top center;
}

/* ---------- Sun ---------- */
.orbit-sun {
  position: absolute;
  width: 124px;
  height: 124px;
  margin: -62px 0 0 -62px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  z-index: 5;
  background:
    radial-gradient(circle at 35% 30%, #ffffff 0%, #e9b8ff 14%, #bd2fff 45%, #5b1fa8 78%, #1a0838 100%);
  box-shadow:
    0 0 36px 8px rgba(189, 47, 255, 0.55),
    0 0 110px 30px rgba(139, 92, 246, 0.35),
    0 0 220px 70px rgba(56, 189, 248, 0.14),
    inset 0 0 22px rgba(255, 255, 255, 0.35);
}

.orbit-sun::before {
  content: "";
  position: absolute;
  inset: -22px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(189, 47, 255, 0.35) 0%, transparent 68%);
  animation: orbitSunPulse 5s ease-in-out infinite;
  pointer-events: none;
}

.orbit-sun::after {
  content: "";
  position: absolute;
  inset: -9px;
  border-radius: 50%;
  padding: 2px;
  background: conic-gradient(from 0deg, transparent 0deg, transparent 200deg, #38bdf8 280deg, #ffffff 340deg, #bd2fff 360deg);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: orbitSpin 9s linear infinite;
  pointer-events: none;
}

.orbit-sun-name {
  position: relative;
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  color: #ffffff;
  text-shadow: 0 2px 14px rgba(26, 8, 56, 0.85);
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
  transition: opacity 0.4s ease;
}

.orbit-ring.is-dim { opacity: 0.22; }

/* Hovering any card freezes the whole system so it is easy to read and click. */
.orbit-stage:has(.tech-card-shell:hover) .orbit-ring,
.orbit-stage:has(.tech-card-shell:hover) .orbit-counter,
.orbit-stage:has(.orbit-legend-item:hover) .orbit-ring,
.orbit-stage:has(.orbit-legend-item:hover) .orbit-counter {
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
  transform: translate(-50%, -50%);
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
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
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
  gap: 6px;
  min-width: 96px;
  padding: 10px 12px 9px;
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
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid rgba(189, 47, 255, 0.4);
  font-weight: 800;
  font-size: 0.75rem;
  color: #ffffff;
}

.tech-name {
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.2;
  color: #ffffff;
  white-space: nowrap;
}

.tech-sub {
  margin-top: 2px;
  font-size: 0.55rem;
  letter-spacing: 0.08em;
  color: #38bdf8;
  white-space: nowrap;
}

/* ---------- Legend ---------- */
.orbit-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px 14px;
  max-width: 900px;
  margin: 8px auto 0 auto;
  padding: 0 16px;
}

.orbit-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(189, 47, 255, 0.3);
  background: rgba(16, 10, 40, 0.7);
  color: #e2e8f0;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: default;
  transition: border-color 0.25s ease, background 0.25s ease, opacity 0.25s ease;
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
  .orbit-sun::after,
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
            {technology.badge}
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
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [activeOrbit, setActiveOrbit] = useState<string | null>(null);

  // Scale the fixed-size canvas down to fit narrower screens.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () =>
      setScale(Math.max(0.5, Math.min(1, el.clientWidth / CANVAS)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style>{technologiesStyles}</style>
      <section id="technologies" className="relative py-24">
        <div className="technologies-heading-wrap">
          <h2 className="technologies-section-title font-display">
            Core <span className="technologies-cosmic-gradient">Technologies</span>
          </h2>
        </div>

        <div
          ref={stageRef}
          className="orbit-stage"
          style={{ height: CANVAS * scale }}
          aria-label="Technologies grouped by orbit around Eliare"
        >
          <div
            className="orbit-canvas"
            style={{
              width: CANVAS,
              height: CANVAS,
              transform: `translateX(-50%) scale(${scale})`,
            }}
          >
            {/* Sun */}
            <div
              className="orbit-sun"
              style={{ left: CENTER, top: CENTER }}
            >
              <span className="orbit-sun-name font-display">ELIARE</span>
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

        {/* Legend: hover to spotlight one orbit */}
        <div className="orbit-legend">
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
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}