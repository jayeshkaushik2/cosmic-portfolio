import { useEffect, useState } from "react";

export type NavBarProps = {
  /** Called when either Resume button is clicked. */
  onResumeClick?: () => void;
  /** Text displayed beside the orbital logo. */
  brandName?: string;
};

const NAV_ITEMS = [
  { href: "#summary", label: "Summary", id: "summary" },
  { href: "#experience", label: "Experience", id: "experience" },
  { href: "#projects", label: "Projects", id: "projects" },
  { href: "#technologies", label: "Technologies", id: "technologies" },
  { href: "#contact", label: "Contact", id: "contact" },
] as const;

const navBarStyles = `
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap");

@keyframes cosmic-nav-sweep {
  0% {
    transform: translateX(-140%);
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    transform: translateX(480%);
    opacity: 0;
  }
}

.cosmic-navbar,
.cosmic-navbar * {
  box-sizing: border-box;
}

.cosmic-navbar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 40;
  height: 70px;
  color: #f8fafc;
  background:
    linear-gradient(180deg, rgba(9, 4, 28, 0.9) 0%, rgba(4, 2, 16, 0.84) 100%);
  border-bottom: 1px solid rgba(189, 47, 255, 0.28);
  box-shadow: 0 10px 34px -10px rgba(0, 0, 0, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  font-family: "Inter", sans-serif;
}

/* Top edge highlight beam with #bd2fff + white core */
.cosmic-navbar::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 22%;
  height: 2px;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(189, 47, 255, 0.65) 35%,
    #ffffff 50%,
    rgba(56, 189, 248, 0.75) 65%,
    transparent 100%
  );
  box-shadow: 0 0 12px rgba(189, 47, 255, 0.75);
  animation: cosmic-nav-sweep 4.5s linear infinite;
}

.cosmic-navbar__inner {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1280px;
  height: 100%;
  margin: 0 auto;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.cosmic-navbar__brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
  color: #f8fafc;
  text-decoration: none;
  padding: 4px 8px 4px 2px;
  border-radius: 999px;
  transition: transform 180ms ease;
}

.cosmic-navbar__brand:hover {
  transform: translateY(-1px);
}

.cosmic-navbar__brand-mark {
  position: relative;
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 50%;
}

.cosmic-navbar__brand-mark::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(circle, rgba(189, 47, 255, 0.42), rgba(56, 189, 248, 0.14) 70%, transparent);
  filter: blur(8px);
  transition: filter 200ms ease, transform 200ms ease;
}

.cosmic-navbar__brand:hover .cosmic-navbar__brand-mark::before {
  filter: blur(11px);
  transform: scale(1.12);
}

.cosmic-navbar__brand-mark svg {
  position: relative;
  z-index: 1;
  display: block;
  width: 28px;
  height: 28px;
}

.cosmic-navbar__brand-name {
  font-family: "Plus Jakarta Sans", "Inter", sans-serif;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  background: linear-gradient(90deg, #ffffff 0%, #f3e8ff 60%, #bae6fd 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.cosmic-navbar__desktop {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 5px 8px;
  border-radius: 999px;
  background:
    radial-gradient(120% 100% at 50% 0%, rgba(189, 47, 255, 0.18) 0%, transparent 70%),
    rgba(13, 8, 36, 0.72);
  border: 1px solid rgba(189, 47, 255, 0.36);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    inset 0 0 14px rgba(189, 47, 255, 0.18),
    0 8px 24px rgba(2, 1, 12, 0.72);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.cosmic-navbar__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 7px 15px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: #cbd5e1;
  font-family: "Inter", sans-serif;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    color 180ms ease,
    background 180ms ease,
    border-color 180ms ease,
    box-shadow 180ms ease;
}

.cosmic-navbar__link:hover {
  color: #ffffff;
  background: rgba(189, 47, 255, 0.16);
  border-color: rgba(189, 47, 255, 0.35);
}

.cosmic-navbar__link.is-active {
  color: #ffffff;
  font-weight: 600;
  background: linear-gradient(180deg, rgba(189, 47, 255, 0.34) 0%, rgba(67, 20, 138, 0.68) 100%);
  border-color: rgba(189, 47, 255, 0.65);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    0 0 14px rgba(189, 47, 255, 0.32);
}

.cosmic-navbar__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex: 0 0 auto;
}

.cosmic-navbar__social {
  display: inline-flex;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: #e2e8f0;
  background: rgba(15, 10, 42, 0.55);
  border: 1px solid rgba(189, 47, 255, 0.25);
  transition:
    color 180ms ease,
    border-color 180ms ease,
    background 180ms ease,
    transform 180ms ease,
    box-shadow 180ms ease;
}

.cosmic-navbar__social svg {
  display: block;
  width: 17px;
  height: 17px;
}

.cosmic-navbar__social:hover {
  color: #ffffff;
  background: rgba(189, 47, 255, 0.2);
  border-color: rgba(189, 47, 255, 0.65);
  box-shadow: 0 0 14px rgba(189, 47, 255, 0.35);
  transform: translateY(-1px);
}

.cosmic-navbar__social--github:hover,
.cosmic-navbar__social--leetcode:hover {
  color: #67e8f9;
  border-color: rgba(56, 189, 248, 0.6);
}

.cosmic-navbar__social--linkedin:hover {
  color: #f0abfc;
}

.cosmic-navbar__mobile-toggle {
  display: none;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 10px;
  color: #f3e8ff;
  background: rgba(15, 10, 42, 0.65);
  border: 1px solid rgba(189, 47, 255, 0.4);
  cursor: pointer;
  transition: border-color 180ms ease, background 180ms ease;
}

.cosmic-navbar__mobile-toggle:hover {
  border-color: rgba(189, 47, 255, 0.75);
  background: rgba(189, 47, 255, 0.2);
}

.cosmic-navbar__mobile-toggle svg {
  display: block;
  width: 20px;
  height: 20px;
}

.cosmic-navbar__mobile-menu {
  display: none;
}

.cosmic-navbar a:focus-visible,
.cosmic-navbar button:focus-visible {
  outline: 2px solid #38bdf8;
  outline-offset: 2px;
}

@media (max-width: 1023px) {
  .cosmic-navbar__inner {
    padding: 0 20px;
  }

  .cosmic-navbar__desktop {
    display: none;
  }

  .cosmic-navbar__actions {
    gap: 8px;
  }

  .cosmic-navbar__mobile-toggle {
    display: inline-flex;
  }

  .cosmic-navbar__mobile-menu {
    position: absolute;
    z-index: 2;
    top: 70px;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 14px 20px 18px;
    background: rgba(7, 3, 24, 0.97);
    border-bottom: 1px solid rgba(189, 47, 255, 0.35);
    box-shadow: 0 20px 38px rgba(0, 0, 0, 0.75);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translateY(-8px);
    transition:
      opacity 180ms ease,
      transform 180ms ease,
      visibility 180ms ease;
  }

  .cosmic-navbar__mobile-menu.is-open {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translateY(0);
  }

  .cosmic-navbar__mobile-menu a,
  .cosmic-navbar__mobile-menu button {
    display: block;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid transparent;
    border-radius: 10px;
    background: transparent;
    color: #e2e8f0;
    font-family: "Inter", sans-serif;
    font-size: 14px;
    font-weight: 500;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    transition: color 160ms ease, background 160ms ease, border-color 160ms ease;
  }

  .cosmic-navbar__mobile-menu a:hover,
  .cosmic-navbar__mobile-menu a.is-active,
  .cosmic-navbar__mobile-menu button:hover {
    color: #ffffff;
    background: rgba(189, 47, 255, 0.16);
    border-color: rgba(189, 47, 255, 0.32);
  }
}

@media (max-width: 480px) {
  .cosmic-navbar__inner {
    padding: 0 14px;
  }

  .cosmic-navbar__brand {
    gap: 8px;
  }

  .cosmic-navbar__brand-name {
    font-size: 13px;
  }

  .cosmic-navbar__brand-mark {
    width: 32px;
    height: 32px;
  }

  .cosmic-navbar__brand-mark svg {
    width: 25px;
    height: 25px;
  }

  .cosmic-navbar__social {
    width: 32px;
    height: 32px;
  }

  .cosmic-navbar__social svg {
    width: 16px;
    height: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cosmic-navbar::before {
    animation: none;
  }

  .cosmic-navbar *,
  .cosmic-navbar *::before,
  .cosmic-navbar *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export default function NavBar({
  onResumeClick,
  brandName = "Engineer",
}: NavBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("summary");

  useEffect(() => {
    const syncActiveFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && NAV_ITEMS.some((item) => item.id === hash)) {
        setActiveSection(hash);
      }
    };

    syncActiveFromHash();
    window.addEventListener("hashchange", syncActiveFromHash);

    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (!elements.length || typeof IntersectionObserver === "undefined") {
      return () => window.removeEventListener("hashchange", syncActiveFromHash);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener("hashchange", syncActiveFromHash);
      observer.disconnect();
    };
  }, []);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleNavClick = (e, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    // Optional: updates the URL hash without triggering an instant jump
    window.history.pushState(null, "", `#${id}`);
    setActiveSection(id);
    closeMobileMenu();
  };

  const handleResumeClick = () => {
    closeMobileMenu();
    onResumeClick?.();
  };

  return (
    <>
      <style>{navBarStyles}</style>
      <header className="cosmic-navbar">
        <div className="cosmic-navbar__inner">
          {/* Left: glowing atom emblem and portfolio name */}
          <a
            href="#summary"
            className="cosmic-navbar__brand"
            onClick={(e) => handleNavClick(e, "summary")}
            aria-label={`${brandName}, home`}
          >
            <span className="cosmic-navbar__brand-mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <circle cx="18" cy="18" r="3.2" fill="#38bdf8" />
                <ellipse
                  cx="18"
                  cy="18"
                  rx="14"
                  ry="5.5"
                  transform="rotate(-30 18 18)"
                  stroke="url(#atomGrad1)"
                  strokeWidth="1.8"
                />
                <ellipse
                  cx="18"
                  cy="18"
                  rx="14"
                  ry="5.5"
                  transform="rotate(30 18 18)"
                  stroke="url(#atomGrad2)"
                  strokeWidth="1.8"
                />
                <ellipse
                  cx="18"
                  cy="18"
                  rx="14"
                  ry="5.5"
                  transform="rotate(90 18 18)"
                  stroke="#bd2fff"
                  strokeWidth="1.6"
                  strokeOpacity="0.9"
                />
                <defs>
                  <linearGradient
                    id="atomGrad1"
                    x1="4"
                    y1="18"
                    x2="32"
                    y2="18"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#38bdf8" />
                    <stop offset="1" stopColor="#bd2fff" />
                  </linearGradient>
                  <linearGradient
                    id="atomGrad2"
                    x1="32"
                    y1="18"
                    x2="4"
                    y2="18"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#38bdf8" />
                    <stop offset="1" stopColor="#7042f8" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span className="cosmic-navbar__brand-name">{brandName}</span>
          </a>

          {/* Center: desktop glassmorphic navigation pill */}
          <nav className="cosmic-navbar__desktop" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`cosmic-navbar__link${isActive ? " is-active" : ""}`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: social links and mobile menu toggle */}
          <div className="cosmic-navbar__actions">
            <a
              href="https://github.com/jayeshkaushik2"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="cosmic-navbar__social cosmic-navbar__social--github"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
            </a>

            <a
              href="https://www.linkedin.com/in/jayesh-kaushik-07013a1a4"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="cosmic-navbar__social cosmic-navbar__social--linkedin"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 1 0 0-3.37 1.68 1.68 0 0 0 0 3.37m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>

            <a
              href="https://leetcode.com/u/jayesh_kaushik/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LeetCode"
              className="cosmic-navbar__social cosmic-navbar__social--leetcode"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
              </svg>
            </a>

            <button
              type="button"
              className="cosmic-navbar__mobile-toggle"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="cosmic-mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        <nav
          id="cosmic-mobile-navigation"
          className={`cosmic-navbar__mobile-menu${mobileMenuOpen ? " is-open" : ""}`}
          aria-label="Mobile navigation"
          aria-hidden={!mobileMenuOpen}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeSection === item.id ? "is-active" : undefined}
              onClick={(e) => handleNavClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
          {onResumeClick && (
            <button type="button" onClick={handleResumeClick}>
              Floating Resume (PDF)
            </button>
          )}
        </nav>
      </header>
    </>
  );
}