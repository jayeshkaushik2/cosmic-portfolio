import type { CSSProperties } from "react";
import { useHorizontalDragScroll, useIsMobile } from "./useHorizontalDragScroll";

type ProjectItem = {
  name: string;
  subtitle: string;
  badge: string;
  highlights: string[];
  tech: string[];
  logo: "eliare" | "syncwave" | "demand" | "tlv";
};

const projectsData: ProjectItem[] = [
  {
    name: "Eliare Log Intelligence",
    subtitle: "Event-Driven Observability",
    badge: "eliare-backend",
    highlights: [
      "Built distributed log monitoring with Python, FastAPI, Apache Kafka, Celery, and Motor/MongoDB.",
      "Integrated autonomous AI agents to stream server logs, diagnose anomalies, and remediate production issues.",
    ],
    tech: ["FastAPI", "Apache Kafka", "Celery", "MongoDB", "AI Agents"],
    logo: "eliare",
  },
  {
    name: "SyncWave Audio Room",
    subtitle: "Real-Time Multi-User Playback",
    badge: "10-Peer Room",
    highlights: [
      "Engineered a synchronized browser audio room supporting up to 10 concurrent participants per room.",
      "Implemented host-controlled playback synchronization, drift correction, and low-latency state updates.",
    ],
    tech: ["WebSockets", "Python", "Asyncio", "Redis", "React"],
    logo: "syncwave",
  },
  {
    name: "Predictive Demand & POS",
    subtitle: "Hospitality Forecasting Engine",
    badge: "ESC/POS Pipeline",
    highlights: [
      "Automated weekday item and ingredient demand forecasting using historical variance modeling and UK holiday calendars.",
      "Integrated real-time thermal ESC/POS kitchen and order receipt printing workflows.",
    ],
    tech: ["Python", "PostgreSQL", "Forecasting", "ESC/POS", "Docker"],
    logo: "demand",
  },
];

const projectsStyles = `
@property --proj-glow-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes projSpinBorderBeam {
  0% { --proj-glow-angle: 0deg; }
  100% { --proj-glow-angle: 360deg; }
}

@keyframes projectsDriftRightToLeft {
  0% { transform: translateX(0%); }
  100% { transform: translateX(-50%); }
}

@keyframes projectsCenterEntrance {
  0% {
    opacity: 0;
    transform: translateY(14px) scale(0.96);
    filter: blur(6px);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

@keyframes projectsZeroGravityBob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.projects-heading-wrap {
  max-width: 1440px;
  margin: 0 auto 48px auto;
  padding: 0 16px;
  text-align: center;
}

@media (min-width: 640px) {
  .projects-heading-wrap {
    padding: 0 32px;
  }
}

.projects-section-title {
  margin: 0;
  font-size: 1.875rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #ffffff;
}

@media (min-width: 640px) {
  .projects-section-title {
    font-size: 3rem;
  }
}

.projects-cosmic-gradient {
  background: linear-gradient(90deg, #bd2fff 0%, #8b5cf6 40%, #38bdf8 80%, #00d2ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.projects-entrance-wrap {
  flex: none;
  opacity: 0;
  animation: projectsCenterEntrance 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.projects-entrance-wrap:nth-child(1) { animation-delay: 0.05s; }
.projects-entrance-wrap:nth-child(2) { animation-delay: 0.16s; }
.projects-entrance-wrap:nth-child(3) { animation-delay: 0.27s; }
.projects-entrance-wrap:nth-child(4) { animation-delay: 0.38s; }
.projects-entrance-wrap:nth-child(n+5) { animation-delay: 0.45s; }

/* Fixed Ratio & Non-Resizing Outer Card Shell (460 x 370 = 46:37) */
.proj-card-shell {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 460px;
  height: 370px;
  aspect-ratio: 46 / 37;
  flex: none;
  box-sizing: border-box;
  border-radius: 20px;
  padding: 1.5px;
  background: rgba(189, 47, 255, 0.25);
  box-shadow: 0 18px 45px -12px rgba(0, 0, 0, 0.9);
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
  text-align: left;
}

/* Circling Neon White + #bd2fff Beam */
.proj-card-shell::before,
.proj-card-shell::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--proj-glow-angle),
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

.proj-card-shell::after {
  inset: -2px;
  padding: 3px;
  filter: blur(10px);
}

.proj-card-shell:hover {
  transform: translateY(-4px);
  box-shadow: 0 22px 55px -10px rgba(189, 47, 255, 0.35);
}

.proj-card-shell:hover::before,
.proj-card-shell:hover::after {
  opacity: 1;
  animation: projSpinBorderBeam 2.6s linear infinite;
}

/* Inner Glass Surface */
.proj-card-inner {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-radius: 18.5px;
  padding: 24px;
  background:
    radial-gradient(120% 90% at 0% 0%, rgba(189, 47, 255, 0.14) 0%, transparent 55%),
    linear-gradient(165deg, rgba(16, 10, 40, 0.94) 0%, rgba(7, 4, 20, 0.98) 100%);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.08);
}

.proj-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

/* Header Layout */
.proj-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-shrink: 0;
}

.proj-identity {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.proj-logo-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 12px;
  border: 1px solid rgba(189, 47, 255, 0.4);
  background: linear-gradient(135deg, rgba(189, 47, 255, 0.22), rgba(20, 12, 52, 0.8));
  box-shadow: 0 0 20px rgba(189, 47, 255, 0.18);
}

.proj-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 700;
  line-height: 1.25;
  color: #ffffff;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.proj-subtitle {
  margin: 4px 0 0 0;
  font-size: 0.82rem;
  font-weight: 500;
  color: #38bdf8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.proj-badge {
  flex-shrink: 0;
  padding: 4px 8px;
  border-radius: 9999px;
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: #f3e8ff;
  background: rgba(189, 47, 255, 0.14);
  border: 1px solid rgba(189, 47, 255, 0.35);
  white-space: nowrap;
}

/* Highlights List */
.proj-highlights {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
}

.proj-highlight-item {
  position: relative;
  padding-left: 16px;
  font-size: 0.82rem;
  line-height: 1.52;
  color: #cbd5e1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.proj-highlight-item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 8px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #bd2fff;
  box-shadow: 0 0 8px #bd2fff;
}

/* Tech Stack Pills */
.proj-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex-shrink: 0;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.proj-tag {
  padding: 4px 8px;
  border-radius: 9999px;
  font-size: 0.68rem;
  font-weight: 500;
  color: #bae6fd;
  background: rgba(56, 189, 248, 0.09);
  border: 1px solid rgba(56, 189, 248, 0.25);
  transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
}

.proj-card-shell:hover .proj-tag {
  border-color: rgba(189, 47, 255, 0.35);
  background: rgba(189, 47, 255, 0.12);
  color: #f5d0fe;
}

/* Single-Line Centered Row (when count <= 3) */
.projects-single-line-row {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: center;
  align-items: center;
  gap: 32px;
  width: max-content;
  min-width: 100%;
  margin: 0 auto;
  padding: 24px 16px;
  box-sizing: border-box;
}

@media (min-width: 640px) {
  .projects-single-line-row {
    padding: 24px 32px;
  }
}

.projects-single-line-scroll {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-x pan-y;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 16px;
  scrollbar-width: none;
  cursor: grab;
}

.projects-single-line-scroll::-webkit-scrollbar {
  display: none;
}

.projects-single-line-scroll.is-dragging {
  cursor: grabbing;
  user-select: none;
  scroll-snap-type: none;
}

@media (max-width: 639px) {
  .projects-heading-wrap {
    margin: 0 auto 32px auto;
  }

  .projects-single-line-row {
    justify-content: flex-start;
    gap: 16px;
    padding: 16px;
  }

  .projects-entrance-wrap {
    scroll-snap-align: center;
    scroll-snap-stop: always;
  }

  .proj-card-shell {
    width: calc(100vw - 32px);
    max-width: 460px;
    height: auto;
    min-height: 320px;
    aspect-ratio: auto;
  }

  .proj-card-inner {
    padding: 16px;
  }

  .proj-highlight-item {
    -webkit-line-clamp: unset;
  }
}

@media (max-width: 479px) {
  .proj-header {
    flex-wrap: wrap;
    gap: 8px;
  }
}

/* Marquee & Floating Motion (when count > 3 or on mobile) */
.projects-drift-viewport {
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-x pan-y;
  scrollbar-width: none;
  cursor: grab;
  position: relative;
  width: 100%;
  padding: 24px 0;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%);
  mask-image: linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%);
}

.projects-drift-viewport::-webkit-scrollbar {
  display: none;
}

.projects-drift-viewport.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.projects-drift-track {
  display: flex;
  align-items: center;
  gap: 32px;
  width: max-content;
  padding: 0 16px;
  animation: projectsDriftRightToLeft var(--projects-drift-speed, 42s) linear infinite;
}

.projects-drift-viewport:hover .projects-drift-track,
.projects-drift-viewport.is-dragging .projects-drift-track {
  animation-play-state: paused;
}

@media (max-width: 639px) {
  .projects-drift-viewport {
    -webkit-mask-image: linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%);
    mask-image: linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%);
  }
}

.projects-bob-1 { animation: projectsZeroGravityBob 5.2s ease-in-out infinite; }
.projects-bob-2 { animation: projectsZeroGravityBob 6.3s ease-in-out 1.1s infinite; }
.projects-bob-3 { animation: projectsZeroGravityBob 5.7s ease-in-out 2.1s infinite; }
.projects-bob-4 { animation: projectsZeroGravityBob 6.7s ease-in-out 0.6s infinite; }

@media (prefers-reduced-motion: reduce) {
  .projects-drift-track,
  .projects-entrance-wrap,
  .projects-bob-1,
  .projects-bob-2,
  .projects-bob-3,
  .projects-bob-4,
  .proj-card-shell:hover::before,
  .proj-card-shell:hover::after {
    opacity: 1 !important;
    filter: none !important;
    animation: none !important;
  }
}
`;

function ProjectLogo({ type }: { type: ProjectItem["logo"] }) {
  if (type === "eliare") {
    return (
      <div className="proj-logo-box">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f0abfc" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h4l3-7 4 14 3-7h4" />
        </svg>
      </div>
    );
  }

  if (type === "syncwave") {
    return (
      <div className="proj-logo-box">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#67e8f9" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      </div>
    );
  }

  if (type === "demand") {
    return (
      <div className="proj-logo-box">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f0abfc" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 15l4-4 4 3 5-7" />
        </svg>
      </div>
    );
  }

  return (
    <div className="proj-logo-box">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#67e8f9" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v14M14 5v14" />
      </svg>
    </div>
  );
}

function ProjectCard({
  project,
  index,
}: {
  project: ProjectItem;
  index: number;
}) {
  return (
    <div className="projects-entrance-wrap">
      <div className={`projects-bob-${(index % 4) + 1}`}>
        <article className="proj-card-shell">
          <div className="proj-card-inner">
            <div className="proj-body">
              <div className="proj-header">
                <div className="proj-identity">
                  <ProjectLogo type={project.logo} />
                  <div style={{ minWidth: 0 }}>
                    <h3 className="proj-title font-display">{project.name}</h3>
                    <p className="proj-subtitle">{project.subtitle}</p>
                  </div>
                </div>
                <span className="proj-badge font-mono">{project.badge}</span>
              </div>

              <ul className="proj-highlights">
                {project.highlights.map((point, idx) => (
                  <li key={idx} className="proj-highlight-item">
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="proj-tags">
              {project.tech.map((technology) => (
                <span key={technology} className="proj-tag font-mono">
                  {technology}
                </span>
              ))}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

export default function ProjectsSection() {
  const { scrollRef, isInteracting, dragHandlers } =
    useHorizontalDragScroll<HTMLDivElement>();
  const isMobile = useIsMobile();
  const isSingleLine = projectsData.length <= 3;
  const shouldDrift = isMobile || !isSingleLine;
  const displayedProjects = shouldDrift
    ? [...projectsData, ...projectsData]
    : projectsData;

  return (
    <>
      <style>{projectsStyles}</style>
      <section id="projects" className="relative py-24" style={{minHeight: "100vh", justifyContent: "center", alignItems: "center", display: "flex", flexDirection: "column"}}>
        <div className="projects-heading-wrap">
          <h2 className="projects-section-title font-display">
            My <span className="projects-cosmic-gradient">Projects</span>
          </h2>
        </div>

        {shouldDrift ? (
          <div
            ref={scrollRef}
            className={`projects-drift-viewport${isInteracting ? " is-dragging" : ""}`}
            style={
              {
                "--projects-drift-speed": isMobile ? "30s" : "42s",
              } as CSSProperties
            }
            {...dragHandlers}
          >
            <div className="projects-drift-track" aria-label="Projects">
              {displayedProjects.map((project, index) => (
                <ProjectCard
                  key={`${project.name}-${index}`}
                  project={project}
                  index={index}
                />
              ))}
            </div>
          </div>
        ) : (
          <div
            ref={isSingleLine ? scrollRef : undefined}
            className={
              isSingleLine
                ? `projects-single-line-scroll${isInteracting ? " is-dragging" : ""}`
                : undefined
            }
            {...(isSingleLine ? dragHandlers : {})}
          >
            <div
              className="projects-single-line-row"
              style={{ flexWrap: isSingleLine ? "nowrap" : "wrap" }}
              aria-label="Projects"
            >
              {displayedProjects.map((project, index) => (
                <ProjectCard
                  key={`${project.name}-${index}`}
                  project={project}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}