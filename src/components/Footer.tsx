import EliareOrb from "./EliareOrb";

const ELIARE_VISION = [
  "An autonomous AI system in the making—designed to reason, adapt, and build alongside humans.",
  "Currently in early conceptual research as a long-term engineering horizon.",
];

const contactLinks = [
  {
    label: "GitHub",
    href: "https://github.com/jayeshkaushik2",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/jayesh-kaushik-07013a1a4",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 1 0 0-3.37 1.68 1.68 0 0 0 0 3.37m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    label: "LeetCode",
    href: "https://leetcode.com/u/jayesh_kaushik/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
      </svg>
    ),
  },
];

const footerStyles = `
@keyframes footerBeam {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@keyframes footerShimmer {
  0%   { background-position: 220% 0; }
  100% { background-position: -120% 0; }
}

@keyframes footerPing {
  0%   { transform: scale(1); opacity: 0.7; }
  80%, 100% { transform: scale(2.6); opacity: 0; }
}

.site-footer {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  isolation: isolate;
  background:
    radial-gradient(60% 140% at 100% 100%, rgba(189, 47, 255, 0.16) 0%, transparent 60%),
    radial-gradient(45% 120% at 0% 100%, rgba(56, 189, 248, 0.08) 0%, transparent 65%),
    rgba(7, 4, 20, 0.45);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.site-footer::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background:
    linear-gradient(90deg, transparent 0%, rgba(189, 47, 255, 0.9) 40%, #ffffff 50%, rgba(56, 189, 248, 0.9) 60%, transparent 100%)
      0 0 / 50% 100% no-repeat,
    linear-gradient(90deg, transparent 0%, rgba(189, 47, 255, 0.35) 30%, rgba(56, 189, 248, 0.35) 70%, transparent 100%);
  animation: footerBeam 7s linear infinite;
  z-index: 1;
}

.site-footer::after {
  content: "";
  position: absolute;
  top: 0;
  left: 10%;
  right: 10%;
  height: 60px;
  background: radial-gradient(60% 100% at 50% 0%, rgba(189, 47, 255, 0.18), transparent 100%);
  pointer-events: none;
  z-index: 0;
}

.site-footer-inner {
  position: relative;
  z-index: 2;
  max-width: 1440px;
  margin: 0 auto;
  padding: 48px 32px 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.site-footer-grid {
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr) auto;
  align-items: center;
  gap: 32px;
  justify-content: space-between;
  display: flex;
}

.site-footer-vision {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 440px;
  align-items: center;
}

.site-footer-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  background: linear-gradient(90deg, #ffffff 0%, #bd2fff 45%, #38bdf8 85%, #ffffff 120%);
  background-size: 220% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: footerShimmer 6s linear infinite;
}

.site-footer-vision-lines {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.55;
  color: #cbd5e1;
}

.site-footer-vision-lines p {
  margin: 0;
}

.site-footer-connect {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

.site-footer-heading {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: #ffffff;
}

.site-footer-contact {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.site-footer-contact-link {
  text-decoration: none;
}

.site-footer-contact-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: 1px solid rgba(189, 47, 255, 0.35);
  background: rgba(189, 47, 255, 0.1);
  color: #e2e8f0;
  transition: transform 0.22s ease, border-color 0.22s ease, background 0.22s ease, box-shadow 0.22s ease, color 0.22s ease;
}

.site-footer-contact-link:hover .site-footer-contact-icon {
  transform: translateY(-2px);
  color: #ffffff;
  border-color: rgba(189, 47, 255, 0.75);
  background: rgba(189, 47, 255, 0.22);
  box-shadow: 0 0 18px -4px rgba(189, 47, 255, 0.7);
}

.site-footer-contact-icon svg {
  width: 16px;
  height: 16px;
}

.site-footer-orb-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  justify-self: end;
}

.site-footer-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(189, 47, 255, 0.28) 20%, rgba(56, 189, 248, 0.22) 80%, transparent);
}

.site-footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

.site-footer-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #38bdf8;
}

.site-footer-dot {
  position: relative;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #00d2ff;
  box-shadow: 0 0 10px #00d2ff;
}

.site-footer-dot::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: #00d2ff;
  animation: footerPing 2.4s ease-out infinite;
}

@media (max-width: 900px) {
  .site-footer-grid {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .site-footer-vision {
    align-items: center;
  }

  .site-footer-connect {
    align-items: center;
  }

  .site-footer-orb-wrap {
    justify-self: center;
  }

  .site-footer-bottom {
    flex-direction: column;
    justify-content: center;
    text-align: center;
  }
}

@media (max-width: 640px) {
  .site-footer-inner {
    padding: 32px 16px 24px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-footer::before,
  .site-footer-eyebrow,
  .site-footer-dot::after {
    animation: none !important;
  }
}
`;

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <>
      <style>{footerStyles}</style>
      <footer className="site-footer" aria-label="Site footer">
        <div className="site-footer-inner">
          <div className="site-footer-grid">

            <div className="site-footer-connect">
              <h3 className="site-footer-heading font-mono">Let&apos;s discuss the future</h3>
              <div className="site-footer-contact font-display">
                {contactLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className="site-footer-contact-link"
                  >
                    <span className="site-footer-contact-icon">{link.icon}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="site-footer-vision">
              <span className="site-footer-eyebrow">ELIARE CORPORATION · FUTURE AI</span>
              <div className="site-footer-vision-lines">
                {ELIARE_VISION.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>


            <div className="site-footer-orb-wrap">
              <EliareOrb size={160} showLabel={true} LabelText="ELIARE CORPORATION" />
            </div>
          </div>

          <div className="site-footer-divider" />

          <div className="site-footer-bottom">
            <span>© {year} · ALL RIGHTS RESERVED</span>
            <span className="site-footer-status">
              <span className="site-footer-dot" aria-hidden="true" />
              FOUNDER, JAY KAUSHIK
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}