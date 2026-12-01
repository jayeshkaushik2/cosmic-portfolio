import { useEffect, useRef } from "react";

const GATHER_DURATION = 4_800;
const HOLD_DURATION = 2_400;
const SCATTER_DURATION = 1_350;
const MAX_TEXT_PARTICLES = 2_600;
const EMPTY_MESSAGES: string[] = [];

type ParticlesToTextProps = {
  messagesToDisplay?: string[];
  fixedTextSize?: boolean;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  radius: number;
  phase: number;
};

type AmbientStar = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  drift: number;
};

type AnimationPhase = "gather" | "hold" | "scatter";

const random = (min: number, max: number) => Math.random() * (max - min) + min;

function createParticle(width: number, height: number): Particle {
  return {
    x: random(0, width),
    y: random(0, height),
    vx: random(-1.2, 1.2),
    vy: random(-1.2, 1.2),
    tx: random(0, width),
    ty: random(0, height),
    radius: random(0.75, 1.55),
    phase: random(0, Math.PI * 2),
  };
}

/** Wraps at spaces, so a word is always moved to the next line as a whole. */
function wrapTextByWords(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const lines: string[] = [];
  let currentLine = words[0];

  for (let index = 1; index < words.length; index += 1) {
    const candidate = `${currentLine} ${words[index]}`;

    if (context.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = words[index];
    }
  }

  lines.push(currentLine);
  return lines;
}

function sampleTextPositions(
  message: string,
  width: number,
  height: number,
  fixedTextSize: boolean,
): Array<{ x: number; y: number }> {
  const offscreen = document.createElement("canvas");
  offscreen.width = Math.max(1, Math.floor(width));
  offscreen.height = Math.max(1, Math.floor(height));

  const context = offscreen.getContext("2d", { willReadFrequently: true });
  if (!context) return [];

  const text = message.toUpperCase().trim();
  if (!text) return [];

  const maxWidth = width * 0.88;
  let fontSize: number;

  if (fixedTextSize) {
    // Keep the same size regardless of message length or available width.
    fontSize = Math.max(24, Math.min(150, height * 0.2));
  } else {
    // Original auto-fit behavior, retained when fixedTextSize is false.
    fontSize = Math.min(
      150,
      height * 0.2,
      width / Math.max(text.length * 0.62, 1),
    );
    fontSize = Math.max(24, fontSize);
  }

  context.font = `900 ${fontSize}px Inter, ui-sans-serif, system-ui, Arial, sans-serif`;

  if (!fixedTextSize) {
    const measuredWidth = context.measureText(text).width;
    if (measuredWidth > maxWidth) {
      fontSize *= maxWidth / measuredWidth;
    }
    fontSize = Math.min(fontSize, height * 0.34);
    context.font = `900 ${fontSize}px Inter, ui-sans-serif, system-ui, Arial, sans-serif`;
  }

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#fff";
  context.clearRect(0, 0, offscreen.width, offscreen.height);

  if (fixedTextSize) {
    const lines = wrapTextByWords(context, text, maxWidth);
    const lineHeight = fontSize * 1.16;
    const firstLineY = height / 2 - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, index) => {
      // No maxWidth argument: Canvas must not shrink the fixed-size text.
      context.fillText(line, width / 2, firstLineY + index * lineHeight);
    });
  } else {
    context.fillText(text, width / 2, height / 2, maxWidth);
  }

  const pixels = context.getImageData(0, 0, offscreen.width, offscreen.height).data;
  const step = Math.max(3, Math.round(Math.min(width, height) / 180));
  const points: Array<{ x: number; y: number }> = [];

  for (let y = 0; y < offscreen.height; y += step) {
    for (let x = 0; x < offscreen.width; x += step) {
      const alpha = pixels[(y * offscreen.width + x) * 4 + 3];
      if (alpha > 100) points.push({ x, y });
    }
  }

  // Keep the animation smooth on very large screens.
  if (points.length > MAX_TEXT_PARTICLES) {
    const stride = Math.ceil(points.length / MAX_TEXT_PARTICLES);
    return points.filter((_, index) => index % stride === 0);
  }

  return points;
}

export default function ParticlesToText({
  messagesToDisplay = EMPTY_MESSAGES,
  fixedTextSize = true,
}: ParticlesToTextProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    if (messagesToDisplay.length === 0) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let animationFrame = 0;
    let messageIndex = 0;
    let phase: AnimationPhase = "gather";
    let phaseStartedAt = performance.now();
    let particles: Particle[] = [];
    let ambientStars: AmbientStar[] = [];
    let disposed = false;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const setTargetsForCurrentMessage = (scatterNewParticles: boolean) => {
      const message = messagesToDisplay[messageIndex % messagesToDisplay.length] ?? "";
      const targets = sampleTextPositions(message, width, height, fixedTextSize);
      if (!targets.length) return;

      if (particles.length > targets.length) {
        particles.length = targets.length;
      }

      while (particles.length < targets.length) {
        particles.push(createParticle(width, height));
      }

      // Shuffle targets so stars travel across the scene instead of forming
      // the letters in simple left-to-right order.
      const shuffledTargets = [...targets];
      for (let index = shuffledTargets.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [shuffledTargets[index], shuffledTargets[swapIndex]] = [
          shuffledTargets[swapIndex],
          shuffledTargets[index],
        ];
      }

      particles.forEach((particle, index) => {
        const target = shuffledTargets[index];
        particle.tx = target.x;
        particle.ty = target.y;

        if (scatterNewParticles) {
          particle.x = random(0, width);
          particle.y = random(0, height);
          particle.vx = random(-1.5, 1.5);
          particle.vy = random(-1.5, 1.5);
        }
      });
    };

    const draw = (now: number) => {
      // Clearing the canvas leaves it transparent between animation frames.
      context.clearRect(0, 0, width, height);

      // Distant stars gently drift and twinkle over the transparent background.
      ambientStars.forEach((star) => {
        star.x += star.drift;
        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;

        const shimmer =
          0.65 + Math.sin(now * 0.001 * star.twinkleSpeed + star.y) * 0.35;
        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255,255,255,${star.alpha * shimmer})`;
        context.fill();
      });

      particles.forEach((particle) => {
        if (!reduceMotion && phase !== "scatter") {
          const dx = particle.tx - particle.x;
          const dy = particle.ty - particle.y;
          const distance = Math.hypot(dx, dy) || 1;
          const turbulence = phase === "gather" ? 0.035 : 0.006;

          // Spring-like attraction plus a small sideways force creates a
          // swirling, colliding flow as particles converge on the letters.
          particle.vx += dx * 0.014 - (dy / distance) * turbulence;
          particle.vy += dy * 0.014 + (dx / distance) * turbulence;
          particle.vx *= 0.86;
          particle.vy *= 0.86;
          particle.x += particle.vx;
          particle.y += particle.vy;
        } else if (!reduceMotion && phase === "scatter") {
          const dx = particle.tx - particle.x;
          const dy = particle.ty - particle.y;
          particle.vx += dx * 0.012;
          particle.vy += dy * 0.012;
          particle.vx *= 0.9;
          particle.vy *= 0.9;
          particle.x += particle.vx;
          particle.y += particle.vy;
        }

        const speed = Math.hypot(particle.vx, particle.vy);
        const twinkle = 0.78 + Math.sin(now * 0.003 + particle.phase) * 0.22;
        const alpha = Math.min(1, 0.62 + speed * 0.08) * twinkle;

        // Brief motion streaks make the gathering motion easier to read.
        if (!reduceMotion && speed > 1.1) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(
            particle.x - particle.vx * 2.8,
            particle.y - particle.vy * 2.8,
          );
          context.strokeStyle = `rgba(255,255,255,${alpha * 0.3})`;
          context.lineWidth = particle.radius * 0.8;
          context.stroke();
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255,255,255,${alpha})`;
        context.shadowColor = "rgba(255,255,255,0.9)";
        context.shadowBlur = phase === "hold" ? 5 : 2;
        context.fill();
        context.shadowBlur = 0;
      });

      if (!reduceMotion) {
        const elapsed = now - phaseStartedAt;

        if (phase === "gather" && elapsed >= GATHER_DURATION) {
          phase = "hold";
          phaseStartedAt = now;
        } else if (phase === "hold" && elapsed >= HOLD_DURATION) {
          phase = "scatter";
          phaseStartedAt = now;
          particles.forEach((particle) => {
            particle.tx = random(-width * 0.15, width * 1.15);
            particle.ty = random(-height * 0.15, height * 1.15);
            particle.vx += random(-2.5, 2.5);
            particle.vy += random(-2.5, 2.5);
          });
        } else if (phase === "scatter" && elapsed >= SCATTER_DURATION) {
          messageIndex = (messageIndex + 1) % messagesToDisplay.length;
          setTargetsForCurrentMessage(false);
          phase = "gather";
          phaseStartedAt = now;
        }
      }

      if (!disposed && !reduceMotion) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      ambientStars = Array.from(
        { length: Math.min(220, Math.floor((width * height) / 5_000)) },
        () => ({
          x: random(0, width),
          y: random(0, height),
          radius: random(0.35, 1.25),
          alpha: random(0.18, 0.8),
          twinkleSpeed: random(0.7, 2.2),
          drift: random(-0.08, 0.08),
        }),
      );

      particles = [];
      setTargetsForCurrentMessage(true);
      phase = "gather";
      phaseStartedAt = performance.now();

      if (reduceMotion) {
        particles.forEach((particle) => {
          particle.x = particle.tx;
          particle.y = particle.ty;
        });
        draw(performance.now());
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!reduceMotion) animationFrame = window.requestAnimationFrame(draw);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
    };
  }, [messagesToDisplay, fixedTextSize]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Animated star particles forming: ${messagesToDisplay
        .map((message) => message.toUpperCase())
        .join(", ")}`}
      role="img"
      style={{
        display: "block",
        width: "100%",
        height: "100vh",
        background: "transparent",
      }}
    />
  );
}
