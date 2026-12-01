import { useEffect, useRef, type ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/*                              STARFIELD SETTINGS                            */
/* -------------------------------------------------------------------------- */

// Increase or decrease this value to control the number of stars.
export const NumberOfStars = 900;

// Stars inside this radius (in pixels) are pushed away from the cursor.
export const CursorRepelRadius = 50;

// Higher values make the cursor push stars away more strongly.
// Useful range: 0.04 (subtle) to 0.22 (strong).
export const CursorRepelStrength = 0.40;

// Add more CSS color values to make stars use a random color from this array.
// By default, every star is white.
// export const StarColors: string[] = ["white", "#bd2fff",];
export const StarColors: string[] = ["white", "",];

// Circular orbital movement settings.
export const CircularMotionEnabled = true;

// Higher value = faster circular movement.
export const CircularMotionSpeed = 0.0018;

// Higher value = stars follow the circular path more strongly.
export const CircularMotionStrength = 0.025;

// General movement and rendering settings.
const MaxStarSpeed = 3.2;
const StarMinRadius = 0.55;
const StarMaxRadius = 1;
const BackgroundColor = "#000000";

/* -------------------------------------------------------------------------- */

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  twinklePhase: number;
  twinkleSpeed: number;
  driftPhase: number;
}

interface PointerPosition {
  x: number;
  y: number;
  active: boolean;
}

interface LayoutProps {
  children: ReactNode;
  /** Optional class for styling the page content wrapper. */
  contentClassName?: string;
}

const randomBetween = (min: number, max: number): number =>
  Math.random() * (max - min) + min;

const getRandomStarColor = (): string => {
  if (StarColors.length === 0) return "white";
  return StarColors[Math.floor(Math.random() * StarColors.length)] ?? "white";
};

const createStar = (width: number, height: number): Star => ({
  x: Math.random() * width,
  y: Math.random() * height,
  vx: randomBetween(-0.16, 0.16),
  vy: randomBetween(-0.16, 0.16),
  radius: randomBetween(StarMinRadius, StarMaxRadius),
  color: getRandomStarColor(),
  twinklePhase: Math.random() * Math.PI * 2,
  twinkleSpeed: randomBetween(0.7, 2.1),
  driftPhase: Math.random() * Math.PI * 2,
});

/**
 * Full-screen black layout with a gently drifting starfield.
 * The stars repel away from the pointer as it moves or hovers nearby.
 *
 * Usage:
 *   <Layout>
 *     <App />
 *   </Layout>
 */
export default function Layout({ children, contentClassName }: LayoutProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let animationFrameId = 0;
    let stars: Star[] = [];
    let isDisposed = false;

    const pointer: PointerPosition = {
      x: -10_000,
      y: -10_000,
      active: false,
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      // Rebuild the field when the viewport changes so the configured count
      // remains exact and stars are distributed across the new dimensions.
      stars = Array.from({ length: Math.max(0, NumberOfStars) }, () =>
        createStar(width, height),
      );

      if (reduceMotion) draw(performance.now());
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const draw = (now: number) => {
      if (isDisposed) return;

      context.clearRect(0, 0, width, height);
      context.fillStyle = BackgroundColor;
      context.fillRect(0, 0, width, height);

      for (const star of stars) {
        if (!reduceMotion) {
          // Gentle ambient drift keeps the stars from looking frozen.
          star.vx += Math.sin(now * 0.00022 + star.driftPhase) * 0.0015;
          star.vy += Math.cos(now * 0.00019 + star.driftPhase) * 0.0015;

        // ------------------------------------------------
        // GALAXY-LIKE CIRCULAR STAR MOVEMENT
        // ------------------------------------------------

        if (CircularMotionEnabled) {
        // Center of the screen
        const centerX = width / 2;
        const centerY = height / 2;

        // Star position relative to center
        const dx = star.x - centerX;
        const dy = star.y - centerY;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 1) {

            // Tangential direction (clockwise)
            const tangentX = -dy / distance;
            const tangentY = dx / distance;

            // Orbital velocity based on distance from center
            const targetSpeed = distance * CircularMotionSpeed;

            const targetVx = tangentX * targetSpeed;
            const targetVy = tangentY * targetSpeed;

            // Gradually align star velocity with orbital direction
            star.vx +=
            (targetVx - star.vx) * CircularMotionStrength;

            star.vy +=
            (targetVy - star.vy) * CircularMotionStrength;
        }
        }

          // Repel stars radially away from the cursor.
          if (pointer.active && CursorRepelRadius > 0) {
            const dx = star.x - pointer.x;
            const dy = star.y - pointer.y;
            const distanceSquared = dx * dx + dy * dy;
            const radiusSquared = CursorRepelRadius * CursorRepelRadius;

            if (distanceSquared > 0 && distanceSquared < radiusSquared) {
              const distance = Math.sqrt(distanceSquared);
              const falloff = 1 - distance / CursorRepelRadius;
              const force = CursorRepelStrength * falloff * falloff;

              star.vx += (dx / distance) * force;
              star.vy += (dy / distance) * force;
            }
          }

          // A little friction prevents stars from accelerating indefinitely.
          star.vx *= 0.992;
          star.vy *= 0.992;

          // Clamp speed so a strong repel setting remains visually controlled.
          const speed = Math.hypot(star.vx, star.vy);
          if (speed > MaxStarSpeed) {
            const scale = MaxStarSpeed / speed;
            star.vx *= scale;
            star.vy *= scale;
          }

          star.x += star.vx;
          star.y += star.vy;

          // Wrap at viewport edges so the starfield remains continuously filled.
          const margin = 4;
          if (star.x < -margin) star.x = width + margin;
          if (star.x > width + margin) star.x = -margin;
          if (star.y < -margin) star.y = height + margin;
          if (star.y > height + margin) star.y = -margin;
        }

        const twinkle = reduceMotion
          ? 1
          : 0.72 + Math.sin(now * 0.001 * star.twinkleSpeed + star.twinklePhase) * 0.28;

        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fillStyle = star.color;
        context.globalAlpha = twinkle;
        context.shadowColor = star.color;
        context.shadowBlur = star.radius > 1.15 ? 7 : 3;
        context.fill();
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;

      if (!reduceMotion) {
        animationFrameId = window.requestAnimationFrame(draw);
      }
    };

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("blur", onPointerLeave);

    if (!reduceMotion) {
      animationFrameId = window.requestAnimationFrame(draw);
    }

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
    };
  }, []);

  // return (
  //   <div
  //     style={{
  //       position: "relative",
  //       isolation: "isolate",
  //       minHeight: "100vh",
  //       background: BackgroundColor,
  //       color: "white",
  //       width: "100%",
  //     }}
  //   >
  //     <canvas
  //       ref={canvasRef}
  //       aria-hidden="true"
  //       style={{
  //         position: "fixed",
  //         inset: 0,
  //         zIndex: 0,
  //         width: "100%",
  //         height: "100%",
  //         display: "block",
  //         pointerEvents: "none",
  //       }}
  //     />

  //     <div
  //       className={contentClassName}
  //       style={{ position: "relative", zIndex: 1, minHeight: "100vh", width: "100%", }}
  //     >
  //       {children}
  //     </div>
  //   </div>
  // );
  return (
  <div
    style={{
      position: "relative",
      isolation: "isolate",
      minHeight: "100vh",
      background: BackgroundColor,
      color: "white",
      width: "100%",
      maxWidth: "none",
      margin: 0,
      padding: 0,
      boxSizing: "border-box",
    }}
  >
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        width: "100%",
        height: "100%",
        display: "block",
        pointerEvents: "none",
      }}
    />

    <div
      className={contentClassName}
      style={{
        position: "relative",
        zIndex: 1,
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {children}
    </div>
  </div>
);
}
