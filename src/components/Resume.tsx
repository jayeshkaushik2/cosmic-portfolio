import resumePdf from "../assets/myresume.pdf";

const resumeStyles = `
@keyframes resumeZeroGravityBob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.resume-section {
  width: 100%;
  min-height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 96px 16px;
}

@media (min-width: 640px) {
  .resume-section {
    padding: 96px 32px;
  }
}

.resume-heading-wrap {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto 48px auto;
  text-align: center;
}

@media (max-width: 639px) {
  .resume-heading-wrap {
    margin: 0 auto 32px auto;
  }
}

.resume-section-title {
  margin: 0;
  font-size: 1.875rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #ffffff;
}

@media (min-width: 640px) {
  .resume-section-title {
    font-size: 3rem;
  }
}

.resume-cosmic-gradient {
  background: linear-gradient(90deg, #bd2fff 0%, #8b5cf6 40%, #38bdf8 80%, #00d2ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.resume-float-wrap {
  width: 100%;
  max-width: 896px;
  margin: 0 auto;
  animation: resumeZeroGravityBob 5.8s ease-in-out infinite;
}

/* Outer Card Shell */
.resume-card-shell {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  border-radius: 20px;
  border: 1px solid rgba(189, 47, 255, 0.3);
  background: rgba(189, 47, 255, 0.12);
  box-shadow: 0 18px 45px -12px rgba(0, 0, 0, 0.9);
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, border-color 0.35s ease;
}

.resume-card-shell:hover {
  transform: translateY(-4px);
  border-color: rgba(189, 47, 255, 0.55);
  box-shadow: 0 22px 55px -10px rgba(189, 47, 255, 0.28);
}

/* Inner Glass Surface */
.resume-card-inner {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  width: 100%;
  border-radius: 19px;
  padding: 16px;
  background:
    radial-gradient(120% 90% at 0% 0%, rgba(189, 47, 255, 0.14) 0%, transparent 55%),
    linear-gradient(165deg, rgba(16, 10, 40, 0.94) 0%, rgba(7, 4, 20, 0.98) 100%);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.08);
}

@media (min-width: 640px) {
  .resume-card-inner {
    padding: 24px;
  }
}

.resume-pdf-frame-wrap {
  width: 100%;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid rgba(189, 47, 255, 0.28);
  background: rgba(5, 2, 20, 0.9);
}

.resume-pdf-frame {
  display: block;
  width: 100%;
  height: clamp(480px, 72vh, 760px);
  border: 0;
  background: #0b061d;
}

@media (min-width: 640px) {
  .resume-pdf-frame {
    height: clamp(640px, 80vh, 960px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .resume-float-wrap {
    animation: none !important;
  }
}
`;

export default function ResumeSection() {
  return (
    <>
      <style>{resumeStyles}</style>
      <section id="resume" className="resume-section">
        <div className="resume-heading-wrap">
          <h2 className="resume-section-title font-display">
            My <span className="resume-cosmic-gradient">Resume</span>
          </h2>
        </div>

        <div className="resume-float-wrap">
          <article className="resume-card-shell" aria-label="Resume PDF preview">
            <div className="resume-card-inner">
              <div className="resume-pdf-frame-wrap">
                <iframe
                  src={`${resumePdf}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                  title="Jayesh Kaushik Resume"
                  className="resume-pdf-frame"
                />
              </div>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
