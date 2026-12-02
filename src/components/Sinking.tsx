// import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// type SinkingProps = {
//   /** Optional content rendered above the black-hole effect. */
//   children?: ReactNode;
//   className?: string;
//   style?: CSSProperties;
// };

// type Disc = {
//   x: number;
//   y: number;
//   w: number;
//   h: number;
//   p: number;
// };

// type Particle = {
//   x: number;
//   sx: number;
//   dx: number;
//   y: number;
//   vy: number;
//   p: number;
//   r: number;
//   c: string;
// };

// type ParticleArea = {
//   sw: number;
//   ew: number;
//   h: number;
//   sx: number;
//   ex: number;
// };

// type DiscGeometry = Pick<Disc, "x" | "y" | "w" | "h">;

// const TOTAL_DISCS = 100;
// const TOTAL_LINES = 100;
// const TOTAL_PARTICLES = 100;
// const DISC_SPEED = 0.001;

// /**
//  * Reproduces the supplied a-hole canvas design as a React component.
//  * No external animation/easing package is required.
//  */
// class SinkingRenderer {
//   private canvas: HTMLCanvasElement;
//   private ctx: CanvasRenderingContext2D;
//   private width = 0;
//   private height = 0;
//   private dpi = 1;
//   private discs: Disc[] = [];
//   private particles: Particle[] = [];
//   private particleArea: ParticleArea = {
//     sw: 0,
//     ew: 0,
//     h: 0,
//     sx: 0,
//     ex: 0,
//   };
//   private startDisc: DiscGeometry = { x: 0, y: 0, w: 0, h: 0 };
//   private endDisc: DiscGeometry = { x: 0, y: 0, w: 0, h: 0 };
//   private clipDisc: DiscGeometry = { x: 0, y: 0, w: 0, h: 0 };
//   private clipPath: Path2D | null = null;
//   private linesCanvas: HTMLCanvasElement;
//   private linesCtx: CanvasRenderingContext2D;
//   private animationFrame = 0;
//   private resizeObserver: ResizeObserver | null = null;
//   private isDestroyed = false;

//   constructor(canvas: HTMLCanvasElement) {
//     const ctx = canvas.getContext("2d");
//     if (!ctx) {
//       throw new Error("Sinking requires a browser with 2D canvas support.");
//     }

//     this.canvas = canvas;
//     this.ctx = ctx;

//     // A regular offscreen DOM canvas is used for broad browser compatibility.
//     this.linesCanvas = document.createElement("canvas");
//     const linesCtx = this.linesCanvas.getContext("2d");
//     if (!linesCtx) {
//       throw new Error("Unable to create the Sinking line canvas.");
//     }
//     this.linesCtx = linesCtx;

//     this.resize();
//     this.observeSize();
//     this.tick = this.tick.bind(this);
//     this.animationFrame = window.requestAnimationFrame(this.tick);
//   }

//   destroy() {
//     this.isDestroyed = true;
//     window.cancelAnimationFrame(this.animationFrame);
//     this.resizeObserver?.disconnect();
//     window.removeEventListener("resize", this.resize);
//   }

//   private observeSize() {
//     if (typeof ResizeObserver !== "undefined") {
//       this.resizeObserver = new ResizeObserver(() => this.resize());
//       this.resizeObserver.observe(this.canvas.parentElement ?? this.canvas);
//     } else {
//       window.addEventListener("resize", this.resize, { passive: true });
//     }
//   }

//   private resize = () => {
//     if (this.isDestroyed) return;

//     const rect = this.canvas.getBoundingClientRect();
//     this.width = Math.max(1, rect.width);
//     this.height = Math.max(1, rect.height);
//     this.dpi = Math.min(window.devicePixelRatio || 1, 2);

//     this.canvas.width = Math.round(this.width * this.dpi);
//     this.canvas.height = Math.round(this.height * this.dpi);
//     this.ctx.setTransform(this.dpi, 0, 0, this.dpi, 0, 0);

//     this.setDiscs();
//     this.setLines();
//     this.setParticles();
//   };

//   /** Linear interpolation plus the original exponential-in disc movement. */
//   private tweenValue(start: number, end: number, progress: number, ease = false) {
//     const p = ease ? Math.pow(2, 10 * (progress - 1)) : progress;
//     return start + (end - start) * p;
//   }

//   private tweenDisc(disc: Disc): Disc {
//     disc.x = this.tweenValue(this.startDisc.x, this.endDisc.x, disc.p);
//     disc.y = this.tweenValue(this.startDisc.y, this.endDisc.y, disc.p, true);
//     disc.w = this.tweenValue(this.startDisc.w, this.endDisc.w, disc.p);
//     disc.h = this.tweenValue(this.startDisc.h, this.endDisc.h, disc.p);
//     return disc;
//   }

//   private setDiscs() {
//     this.discs = [];
//     this.startDisc = {
//       x: this.width * 0.5,
//       y: this.height * 0.45,
//       w: this.width * 0.75,
//       h: this.height * 0.7,
//     };
//     this.endDisc = {
//       x: this.width * 0.5,
//       y: this.height * 0.95,
//       w: 0,
//       h: 0,
//     };

//     let previousBottom = this.height;
//     let clipIndex = Math.floor(TOTAL_DISCS * 0.55);
//     let clipDisc = this.tweenDisc({ p: clipIndex / TOTAL_DISCS });

//     for (let i = 0; i < TOTAL_DISCS; i += 1) {
//       const disc = this.tweenDisc({ p: i / TOTAL_DISCS });
//       const bottom = disc.y + disc.h;

//       if (bottom <= previousBottom) {
//         clipDisc = { ...disc };
//         clipIndex = i;
//       }
//       previousBottom = bottom;
//       this.discs.push(disc);
//     }

//     // Keep a valid clipping geometry even on unusually short containers.
//     this.clipDisc = clipDisc;
//     const path = new Path2D();
//     path.ellipse(
//       clipDisc.x,
//       clipDisc.y,
//       Math.max(0, clipDisc.w),
//       Math.max(0, clipDisc.h),
//       0,
//       0,
//       Math.PI * 2,
//     );
//     path.rect(
//       clipDisc.x - clipDisc.w,
//       0,
//       clipDisc.w * 2,
//       clipDisc.y,
//     );
//     this.clipPath = path;
//   }

//   private setLines() {
//     if (!this.clipPath) return;

//     this.linesCanvas.width = Math.max(1, Math.ceil(this.width));
//     this.linesCanvas.height = Math.max(1, Math.ceil(this.height));
//     this.linesCtx = this.linesCanvas.getContext("2d")!;
//     const ctx = this.linesCtx;
//     const lines: Array<Array<{ x: number; y: number }>> = Array.from(
//       { length: TOTAL_LINES },
//       () => [],
//     );
//     const lineAngle = (Math.PI * 2) / TOTAL_LINES;

//     this.discs.forEach((disc) => {
//       for (let i = 0; i < TOTAL_LINES; i += 1) {
//         const angle = i * lineAngle;
//         lines[i].push({
//           x: disc.x + Math.cos(angle) * disc.w,
//           y: disc.y + Math.sin(angle) * disc.h,
//         });
//       }
//     });

//     ctx.strokeStyle = "#444";
//     ctx.lineWidth = 2;

//     lines.forEach((line) => {
//       ctx.save();
//       let lineIsInside = false;

//       for (let j = 1; j < line.length; j += 1) {
//         const previous = line[j - 1];
//         const current = line[j];

//         if (
//           !lineIsInside &&
//           (ctx.isPointInPath(this.clipPath!, current.x, current.y) ||
//             ctx.isPointInStroke(this.clipPath!, current.x, current.y))
//         ) {
//           lineIsInside = true;
//         } else if (lineIsInside) {
//           ctx.clip(this.clipPath!);
//         }

//         ctx.beginPath();
//         ctx.moveTo(previous.x, previous.y);
//         ctx.lineTo(current.x, current.y);
//         ctx.stroke();
//       }

//       ctx.restore();
//     });
//   }

//   private setParticles() {
//     this.particles = [];
//     this.particleArea = {
//       sw: this.clipDisc.w * 0.5,
//       ew: this.clipDisc.w * 2,
//       h: this.height * 0.85,
//       sx: 0,
//       ex: 0,
//     };
//     this.particleArea.sx = (this.width - this.particleArea.sw) / 2;
//     this.particleArea.ex = (this.width - this.particleArea.ew) / 2;

//     for (let i = 0; i < TOTAL_PARTICLES; i += 1) {
//       this.particles.push(this.initParticle(true));
//     }
//   }

//   private initParticle(start = false): Particle {
//     const sx = this.particleArea.sx + this.particleArea.sw * Math.random();
//     const ex = this.particleArea.ex + this.particleArea.ew * Math.random();

//     return {
//       x: sx,
//       sx,
//       dx: ex - sx,
//       y: start ? this.particleArea.h * Math.random() : this.particleArea.h,
//       vy: 0.5 + Math.random(),
//       p: 0,
//       r: 0.5 + Math.random() * 4,
//       c: `rgba(255, 255, 255, ${Math.random()})`,
//     };
//   }

//   private moveDiscs() {
//     this.discs.forEach((disc) => {
//       disc.p = (disc.p + DISC_SPEED) % 1;
//       this.tweenDisc(disc);
//     });
//   }

//   private moveParticles() {
//     this.particles.forEach((particle, index) => {
//       particle.p = 1 - particle.y / this.particleArea.h;
//       particle.x = particle.sx + particle.dx * particle.p;
//       particle.y -= particle.vy;

//       if (particle.y < 0) {
//         this.particles[index] = this.initParticle();
//       }
//     });
//   }

//   private drawDiscs() {
//     const ctx = this.ctx;
//     ctx.strokeStyle = "#444";
//     ctx.lineWidth = 2;

//     ctx.beginPath();
//     ctx.ellipse(
//       this.startDisc.x,
//       this.startDisc.y,
//       this.startDisc.w,
//       this.startDisc.h,
//       0,
//       0,
//       Math.PI * 2,
//     );
//     ctx.stroke();

//     this.discs.forEach((disc, index) => {
//       if (index % 5 !== 0) return;

//       const shouldClip = disc.w < this.clipDisc.w - 5;
//       if (shouldClip && this.clipPath) {
//         ctx.save();
//         ctx.clip(this.clipPath);
//       }

//       ctx.beginPath();
//       ctx.ellipse(disc.x, disc.y, disc.w, disc.h, 0, 0, Math.PI * 2);
//       ctx.stroke();

//       if (shouldClip) ctx.restore();
//     });
//   }

//   private drawLines() {
//     this.ctx.drawImage(this.linesCanvas, 0, 0);
//   }

//   private drawParticles() {
//     if (!this.clipPath) return;
//     const ctx = this.ctx;
//     ctx.save();
//     ctx.clip(this.clipPath);

//     this.particles.forEach((particle) => {
//       ctx.fillStyle = particle.c;
//       ctx.beginPath();
//       ctx.rect(particle.x, particle.y, particle.r, particle.r);
//       ctx.fill();
//     });

//     ctx.restore();
//   }

//   private tick() {
//     if (this.isDestroyed) return;

//     this.ctx.clearRect(0, 0, this.width, this.height);
//     this.moveDiscs();
//     this.moveParticles();
//     this.drawDiscs();
//     this.drawLines();
//     this.drawParticles();

//     this.animationFrame = window.requestAnimationFrame(this.tick);
//   }
// }

// const sinkingStyles = `
// .sinking-root {
//   position: relative;
//   isolation: isolate;
//   display: block;
//   width: 100%;
//   min-height: 100vh;
//   overflow: hidden;
//   background: #141414;
// }
// .sinking-root::before {
//   position: absolute;
//   top: 50%;
//   left: 50%;
//   z-index: 2;
//   display: block;
//   width: 150%;
//   height: 140%;
//   content: "";
//   pointer-events: none;
//   background: radial-gradient(ellipse at 50% 55%, transparent 10%, #000 50%);
//   transform: translate3d(-50%, -50%, 0);
// }
// .sinking-root::after {
//   position: absolute;
//   top: 50%;
//   left: 50%;
//   z-index: 5;
//   display: block;
//   width: 100%;
//   height: 100%;
//   content: "";
//   pointer-events: none;
//   background: radial-gradient(ellipse at 50% 75%, #a900ff 20%, transparent 75%);
//   mix-blend-mode: overlay;
//   transform: translate3d(-50%, -50%, 0);
// }
// .sinking-root__canvas {
//   position: absolute;
//   inset: 0;
//   z-index: 1;
//   display: block;
//   width: 100%;
//   height: 100%;
// }
// .sinking-root__aura {
//   position: absolute;
//   top: -71.5%;
//   left: 50%;
//   z-index: 3;
//   width: 30%;
//   height: 140%;
//   border-radius: 0 0 100% 100%;
//   background: linear-gradient(
//     20deg,
//     #00f8f1,
//     #ffbd1e20 16.5%,
//     #fe848f 33%,
//     #fe848f20 49.5%,
//     #00f8f1 66%,
//     #00f8f160 85.5%,
//     #ffbd1e 100%
//   ) 0 100% / 100% 200%;
//   filter: blur(50px);
//   mix-blend-mode: plus-lighter;
//   opacity: 0.75;
//   pointer-events: none;
//   transform: translate3d(-50%, 0, 0);
//   animation: sinking-aura-glow 5s infinite linear;
// }
// @keyframes sinking-aura-glow {
//   0% { background-position: 0 100%; }
//   100% { background-position: 0 300%; }
// }
// .sinking-root__overlay {
//   position: absolute;
//   inset: 0;
//   z-index: 10;
//   width: 100%;
//   height: 100%;
//   pointer-events: none;
//   background: repeating-linear-gradient(
//     transparent,
//     transparent 1px,
//     white 1px,
//     white 2px
//   );
//   mix-blend-mode: overlay;
//   opacity: 0.5;
// }
// .sinking-root__content {
//   position: relative;
//   z-index: 20;
//   min-height: 100vh;
// }
// @media (max-width: 640px) {
//   .sinking-root__aura { width: 48%; filter: blur(38px); }
// }
// @media (prefers-reduced-motion: reduce) {
//   .sinking-root__aura { animation: none; }
// }
// `;

// /**
//  * Full-viewport animated sinking/black-hole effect.
//  * Place your page content inside <Sinking> to render it above the animation.
//  */
// export default function Sinking({
//   children,
//   className = "",
//   style,
// }: SinkingProps) {
//   const canvasRef = useRef<HTMLCanvasElement | null>(null);

//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     let renderer: SinkingRenderer | null = null;
//     try {
//       renderer = new SinkingRenderer(canvas);
//     } catch (error) {
//       // Keep the component mounted even if canvas is unavailable.
//       console.error("Unable to initialize Sinking animation:", error);
//     }

//     return () => renderer?.destroy();
//   }, []);

//   return (
//     <div
//       className={`sinking-root ${className}`.trim()}
//       style={style}
//     >
//       <style>{sinkingStyles}</style>
//       <canvas
//         ref={canvasRef}
//         className="sinking-root__canvas"
//         aria-hidden="true"
//       />
//       <div className="sinking-root__aura" aria-hidden="true" />
//       <div className="sinking-root__overlay" aria-hidden="true" />
//       {children ? <div className="sinking-root__content">{children}</div> : null}
//     </div>
//   );
// }
