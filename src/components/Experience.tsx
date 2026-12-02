import type { CSSProperties } from "react";
import { useHorizontalDragScroll, useIsMobile } from "./useHorizontalDragScroll";

type ExperienceItem = {
  company: string;
  position: string;
  tenure: string;
  highlights: string[];
  tags: string[];
  logo: "redcliffe" | "sigroo";
};

const experienceData: ExperienceItem[] = [
  {
    company: "Redcliffe Labs",
    position: "Senior Backend Developer",
    tenure: "May 2026 – Present",
    highlights: [
      "Automated third-party diagnostic portal patient report ingestion, achieving a 10x throughput boost.",
      "Engineered end-to-end doctor consultation booking and redo-order pipelines.",
      "Architected multi-tenant health community services and Razorpay payment workflows.",
    ],
    tags: ["Python", "FastAPI", "PostgreSQL", "Redis", "Razorpay", "Distributed Systems"],
    logo: "redcliffe",
  },
  {
    company: "Sigroo Technologies PVT LTD",
    position: "Backend Developer",
    tenure: "Mar 2022 – May 2026",
    highlights: [
      "Built multi-tenant restaurant cart, order management, cloud-to-local sync, and real-time WebSocket KDS/PADS systems for BTS.",
      "Engineered real-time property bidding APIs, PrivateChannel access controls, and AI document autofill pipelines for Homeslice.",
    ],
    tags: ["Python", "Django & DRF", "WebSockets", "PostgreSQL", "MongoDB", "Celery", "AWS"],
    logo: "sigroo",
  },
];

const experienceStyles = `
@property --glow-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes spinBorderBeam {
  0% { --glow-angle: 0deg; }
  100% { --glow-angle: 360deg; }
}

@keyframes experienceDriftRightToLeft {
  0% { transform: translateX(0%); }
  100% { transform: translateX(-50%); }
}

@keyframes experienceCenterEntrance {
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

@keyframes experienceZeroGravityBob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.experience-heading-wrap {
  max-width: 1440px;
  margin: 0 auto 48px auto;
  padding: 0 16px;
  text-align: center;
}

@media (min-width: 640px) {
  .experience-heading-wrap {
    padding: 0 32px;
  }
}

.experience-section-title {
  margin: 0;
  font-size: 1.875rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #ffffff;
}

@media (min-width: 640px) {
  .experience-section-title {
    font-size: 3rem;
  }
}

.experience-cosmic-gradient {
  background: linear-gradient(90deg, #bd2fff 0%, #8b5cf6 40%, #38bdf8 80%, #00d2ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.experience-entrance-wrap {
  flex: none;
  opacity: 0;
  animation: experienceCenterEntrance 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.experience-entrance-wrap:nth-child(1) { animation-delay: 0.05s; }
.experience-entrance-wrap:nth-child(2) { animation-delay: 0.16s; }
.experience-entrance-wrap:nth-child(3) { animation-delay: 0.27s; }
.experience-entrance-wrap:nth-child(4) { animation-delay: 0.38s; }
.experience-entrance-wrap:nth-child(n+5) { animation-delay: 0.45s; }

/* Fixed Ratio & Non-Resizing Outer Card Shell (460 x 370 = 46:37) */
.exp-card-shell {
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
.exp-card-shell::before,
.exp-card-shell::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.5px;
  background: conic-gradient(
    from var(--glow-angle),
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

.exp-card-shell::after {
  inset: -2px;
  padding: 3px;
  filter: blur(10px);
}

.exp-card-shell:hover {
  transform: translateY(-4px);
  box-shadow: 0 22px 55px -10px rgba(189, 47, 255, 0.35);
}

.exp-card-shell:hover::before,
.exp-card-shell:hover::after {
  opacity: 1;
  animation: spinBorderBeam 2.6s linear infinite;
}

/* Inner Glass Surface */
.exp-card-inner {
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

.exp-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

/* Header Layout */
.exp-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-shrink: 0;
}

.exp-identity {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.exp-logo-box {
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

.exp-company {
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

.exp-role {
  margin: 4px 0 0 0;
  font-size: 0.82rem;
  font-weight: 500;
  color: #38bdf8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.exp-tenure {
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
.exp-highlights {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
}

.exp-highlight-item {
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

.exp-highlight-item::before {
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
.exp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex-shrink: 0;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.exp-tag {
  padding: 4px 8px;
  border-radius: 9999px;
  font-size: 0.68rem;
  font-weight: 500;
  color: #bae6fd;
  background: rgba(56, 189, 248, 0.09);
  border: 1px solid rgba(56, 189, 248, 0.25);
  transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
}

.exp-card-shell:hover .exp-tag {
  border-color: rgba(189, 47, 255, 0.35);
  background: rgba(189, 47, 255, 0.12);
  color: #f5d0fe;
}

/* Single-Line Centered Row (when count <= 3) */
.experience-single-line-scroll {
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

.experience-single-line-scroll::-webkit-scrollbar {
  display: none;
}

.experience-single-line-scroll.is-dragging {
  cursor: grabbing;
  user-select: none;
  scroll-snap-type: none;
}

.experience-single-line-row {
  display: flex;
  flex-direction: row;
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
  .experience-single-line-row {
    padding: 24px 32px;
  }
}

@media (max-width: 639px) {
  .experience-heading-wrap {
    margin: 0 auto 32px auto;
  }

  .experience-single-line-row {
    justify-content: flex-start;
    gap: 16px;
    padding: 16px;
  }

  .experience-entrance-wrap {
    scroll-snap-align: center;
    scroll-snap-stop: always;
  }

  .exp-card-shell {
    width: calc(100vw - 32px);
    max-width: 460px;
    height: auto;
    min-height: 320px;
    aspect-ratio: auto;
  }

  .exp-card-inner {
    padding: 16px;
  }

  .exp-highlight-item {
    -webkit-line-clamp: unset;
  }
}

@media (max-width: 479px) {
  .exp-header {
    flex-wrap: wrap;
    gap: 8px;
  }
}

/* Marquee & Floating Motion (when count > 3 or on mobile) */
.experience-drift-viewport {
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

.experience-drift-viewport::-webkit-scrollbar {
  display: none;
}

.experience-drift-viewport.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.experience-drift-track {
  display: flex;
  align-items: center;
  gap: 32px;
  width: max-content;
  padding: 0 16px;
  animation: experienceDriftRightToLeft var(--experience-drift-speed, 36s) linear infinite;
}

.experience-drift-viewport:hover .experience-drift-track,
.experience-drift-viewport.is-dragging .experience-drift-track {
  animation-play-state: paused;
}

@media (max-width: 639px) {
  .experience-drift-viewport {
    -webkit-mask-image: linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%);
    mask-image: linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%);
  }
}

.experience-bob-1 { animation: experienceZeroGravityBob 5.2s ease-in-out infinite; }
.experience-bob-2 { animation: experienceZeroGravityBob 6.3s ease-in-out 1.1s infinite; }
.experience-bob-3 { animation: experienceZeroGravityBob 5.7s ease-in-out 2.1s infinite; }
.experience-bob-4 { animation: experienceZeroGravityBob 6.7s ease-in-out 0.6s infinite; }

@media (prefers-reduced-motion: reduce) {
  .experience-drift-track,
  .experience-entrance-wrap,
  .experience-bob-1,
  .experience-bob-2,
  .experience-bob-3,
  .experience-bob-4,
  .exp-card-shell:hover::before,
  .exp-card-shell:hover::after {
    opacity: 1 !important;
    filter: none !important;
    animation: none !important;
  }
}
`;

function CompanyLogo({ type }: { type: ExperienceItem["logo"] }) {
  if (type === "redcliffe") {
    return (
      <div className="exp-logo-box">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f0abfc" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          <circle cx="12" cy="12" r="9" strokeOpacity="0.45" />
        </svg>
      </div>
    );
  }

  return (
    <div className="exp-logo-box">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#67e8f9" strokeWidth="2" aria-hidden="true">
        <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </div>
  );
}

function ExperienceCard({
  experience,
  index,
}: {
  experience: ExperienceItem;
  index: number;
}) {
  return (
    <div className="experience-entrance-wrap">
      <div className={`experience-bob-${(index % 4) + 1}`}>
        <article className="exp-card-shell">
          <div className="exp-card-inner">
            <div className="exp-body">
              <div className="exp-header">
                <div className="exp-identity">
                  <CompanyLogo type={experience.logo} />
                  <div style={{ minWidth: 0 }}>
                    <h3 className="exp-company font-display">{experience.company}</h3>
                    <p className="exp-role">{experience.position}</p>
                  </div>
                </div>
                <span className="exp-tenure font-mono">{experience.tenure}</span>
              </div>

              <ul className="exp-highlights">
                {experience.highlights.map((point, idx) => (
                  <li key={idx} className="exp-highlight-item">
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="exp-tags">
              {experience.tags.map((tag) => (
                <span key={tag} className="exp-tag font-mono">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

export default function ExperienceSection() {
  const { scrollRef, isInteracting, dragHandlers } =
    useHorizontalDragScroll<HTMLDivElement>();
  const isMobile = useIsMobile();
  const isSingleLine = experienceData.length <= 3;
  const shouldDrift = isMobile || !isSingleLine;
  const displayedExperience = shouldDrift
    ? [...experienceData, ...experienceData]
    : experienceData;

  return (
    <>
      <style>{experienceStyles}</style>
      <section id="experience" className="relative py-24" style={{minHeight: "100vh", justifyContent: "center", alignItems: "center", display: "flex", flexDirection: "column"}}>
        <div className="experience-heading-wrap">
          <h2 className="experience-section-title font-display">
            Work <span className="experience-cosmic-gradient">Experience</span>
          </h2>
        </div>

        {shouldDrift ? (
          <div
            ref={scrollRef}
            className={`experience-drift-viewport${isInteracting ? " is-dragging" : ""}`}
            style={
              {
                "--experience-drift-speed": isMobile ? "24s" : "36s",
              } as CSSProperties
            }
            {...dragHandlers}
          >
            <div className="experience-drift-track" aria-label="Work experience">
              {displayedExperience.map((experience, index) => (
                <ExperienceCard
                  key={`${experience.company}-${index}`}
                  experience={experience}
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
                ? `experience-single-line-scroll${isInteracting ? " is-dragging" : ""}`
                : undefined
            }
            {...(isSingleLine ? dragHandlers : {})}
          >
            <div
              className="experience-single-line-row"
              style={{ flexWrap: isSingleLine ? "nowrap" : "wrap" }}
              aria-label="Work experience"
            >
              {displayedExperience.map((experience, index) => (
                <ExperienceCard
                  key={`${experience.company}-${index}`}
                  experience={experience}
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