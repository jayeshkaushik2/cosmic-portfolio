import { useEffect, useRef } from "react";
import { createEliareOrb } from "./eliareOrbEngine";

const LAYERS = [
  "smoke",
  "far",
  "mid",
  "main",
  "beadblur",
  "bead",
  "bloom",
  "glow",
] as const;

type Layer = (typeof LAYERS)[number];

/**
 * The interactive wireframe orb that acts as the "Eliare" sun.
 * - tilts toward the cursor from anywhere on the page
 * - lights up and gets nudged away from the mesh where the cursor is close
 * - click / tap on the orb sends a charge pulse through it
 * - only animates while on screen
 */
export default function EliareOrb({ size = 200 }: { size?: number }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<Partial<Record<Layer, HTMLCanvasElement | null>>>({});

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvases = {} as Record<Layer, HTMLCanvasElement>;
    for (const name of LAYERS) {
      const el = canvasRefs.current[name];
      if (!el) return;
      canvases[name] = el;
    }

    const orb = createEliareOrb(canvases, host);
    orb.resize(size);

    const onMove = (e: PointerEvent) => orb.pointer(e.clientX, e.clientY);
    const onDown = (e: PointerEvent) => {
      orb.pointer(e.clientX, e.clientY);
      orb.pulse(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") orb.leave();
    };
    const onLeave = () => orb.leave();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("blur", onLeave);
    document.addEventListener("pointerleave", onLeave);

    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? orb.start() : orb.stop()),
      { threshold: 0 },
    );
    observer.observe(host);

    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("pointerleave", onLeave);
      orb.destroy();
    };
  }, [size]);

  return (
    <div
      ref={hostRef}
      className="eliare-orb"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {LAYERS.map((name) => (
        <canvas
          key={name}
          ref={(el) => {
            canvasRefs.current[name] = el;
          }}
          className={`eliare-orb-canvas eliare-orb-${name}`}
        />
      ))}
      <span className="eliare-orb-name font-display">Eliare</span>
    </div>
  );
}