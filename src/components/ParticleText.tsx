import "./ParticleText.css";
import { useEffect, useRef } from "react";

type ParticleTextProps = {
  text: string;
  particleSize?: number;
  density?: number;
  color?: string;
  highlightColor?: string;
  highlightMode?: "motion" | "gradient";
  shape?: "circle" | "square" | "line";
  intro?: "gather" | "rain" | "spiral" | "scan";
  scatter?: number;
  gatherDuration?: number;
  stagger?: number;
  clickBurst?: boolean;
  burstStrength?: number;
  pointerRepel?: number;
  repelRadius?: number;
  idleDrift?: number;
  trigger?: "mount" | "hover" | "click";
  fontSize?: number | string;
  fontWeight?: number | string;
  fontFamily?: string;
  glow?: boolean;
  className?: string;
};

type Particle = {
  x: number; y: number; tx: number; ty: number; sx: number; sy: number;
  vx: number; vy: number; seed: number; delay: number; size: number;
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);

export default function ParticleText({
  text,
  particleSize = 2,
  density = 4,
  color = "currentColor",
  highlightColor = "#6f9fba",
  highlightMode = "motion",
  shape = "circle",
  intro = "gather",
  scatter = 150,
  gatherDuration = 1500,
  stagger = 300,
  clickBurst = true,
  burstStrength = 1,
  pointerRepel = 34,
  repelRadius = 110,
  idleDrift = .35,
  trigger = "mount",
  fontSize = "clamp(2.7rem, 7vw, 4.6rem)",
  fontWeight = 700,
  fontFamily = "inherit",
  glow = true,
  className = ""
}: ParticleTextProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles: Particle[] = [];
    let width = 0, height = 0, dpr = 1, raf = 0, started = 0, alive = true;
    let active = false;
    let baseColor = color, accentColor = highlightColor;
    const resolveColor = (value: string) => {
      const probe = document.createElement("span");
      probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
      probe.style.color = value;
      wrap.appendChild(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      return resolved || value;
    };
    const pointer = { x: -1000, y: -1000 };
    const parseSize = () => {
      const probe = document.createElement("span");
      probe.style.cssText = `position:absolute;visibility:hidden;font:${fontWeight} ${fontSize} ${fontFamily};`;
      wrap.appendChild(probe);
      const size = parseFloat(getComputedStyle(probe).fontSize) || 64;
      probe.remove();
      return size;
    };
    const build = () => {
      baseColor = resolveColor(color);
      accentColor = resolveColor(highlightColor);
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width); height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const size = parseSize();
      const off = document.createElement("canvas");
      const oc = off.getContext("2d", { willReadFrequently: true });
      if (!oc) return;
      oc.font = `${fontWeight} ${size}px ${fontFamily === "inherit" ? getComputedStyle(wrap).fontFamily : fontFamily}`;
      const measured = oc.measureText(text);
      const scale = Math.min(1, width * .94 / Math.max(1, measured.width));
      const actualSize = size * scale;
      oc.font = `${fontWeight} ${actualSize}px ${fontFamily === "inherit" ? getComputedStyle(wrap).fontFamily : fontFamily}`;
      const metrics = oc.measureText(text);
      const pad = 10;
      off.width = Math.ceil(metrics.width + pad * 2);
      off.height = Math.ceil(actualSize * 1.35 + pad * 2);
      oc.font = `${fontWeight} ${actualSize}px ${fontFamily === "inherit" ? getComputedStyle(wrap).fontFamily : fontFamily}`;
      oc.textBaseline = "middle"; oc.fillStyle = "#fff";
      oc.fillText(text, pad, off.height / 2);
      const pixels = oc.getImageData(0, 0, off.width, off.height).data;
      const targets: Array<{ x: number; y: number }> = [];
      const step = Math.max(2, density);
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) {
        if (pixels[(y * off.width + x) * 4 + 3] > 80) targets.push({ x: (width - off.width) / 2 + x, y: (height - off.height) / 2 + y });
      }
      const limit = 2600;
      const stride = Math.max(1, Math.ceil(targets.length / limit));
      particles = targets.filter((_, i) => i % stride === 0).map((p, i) => {
        const seed = ((i * 9301 + 49297) % 233280) / 233280;
        const angle = seed * Math.PI * 2;
        const distance = reduced ? 0 : scatter * (.3 + seed * .7);
        const sx = intro === "rain" ? p.x + (seed - .5) * 60 : intro === "scan" ? p.x + 18 : p.x + Math.cos(angle) * distance;
        const sy = intro === "rain" ? -20 - seed * height * .45 : intro === "scan" ? (seed * height) : p.y + Math.sin(angle) * distance;
        return { x: sx, y: sy, tx: p.x, ty: p.y, sx, sy, vx: 0, vy: 0, seed, delay: seed * stagger, size: particleSize * (.72 + seed * .5) };
      });
      started = performance.now();
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    const draw = (now: number) => {
      if (!alive) return;
      ctx.clearRect(0, 0, width, height);
      const elapsed = now - started;
      const duration = Math.max(1, gatherDuration);
      let moving = false;
      for (const p of particles) {
        const progress = reduced ? 1 : clamp((elapsed - p.delay) / duration, 0, 1);
        const eased = easeOut(progress);
        let tx = p.tx, ty = p.ty;
        if (!reduced && progress < 1) {
          tx = p.sx + (p.tx - p.sx) * eased;
          ty = p.sy + (p.ty - p.sy) * eased;
        } else if (!reduced && idleDrift) {
          tx += Math.sin(now * .0008 + p.seed * 12) * idleDrift;
          ty += Math.cos(now * .0007 + p.seed * 9) * idleDrift;
        }
        const dx = p.x - pointer.x, dy = p.y - pointer.y, dist = Math.hypot(dx, dy);
        if (!reduced && active && dist < repelRadius && dist > 0) {
          const force = (1 - dist / repelRadius) * pointerRepel;
          tx += dx / dist * force; ty += dy / dist * force;
        }
        p.x += (tx - p.x) * (reduced ? 1 : .17);
        p.y += (ty - p.y) * (reduced ? 1 : .17);
        if (Math.abs(tx - p.x) + Math.abs(ty - p.y) > .12 || progress < 1) moving = true;
        const heat = highlightMode === "gradient" ? p.seed : clamp(Math.hypot(p.x - p.tx, p.y - p.ty) / 40, 0, 1);
        const alpha = .55 + heat * .45;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = heat > .08 ? accentColor : baseColor;
        if (glow && heat > .08) { ctx.shadowColor = highlightColor; ctx.shadowBlur = 8 * heat; }
        if (shape === "square") ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        else if (shape === "line") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-Math.PI / 4); ctx.fillRect(-p.size, -p.size / 2, p.size * 2.4, Math.max(1, p.size * .65)); ctx.restore(); }
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
      if (moving || active) raf = requestAnimationFrame(draw);
      else raf = 0;
    };
    const wake = () => { if (!raf && alive) raf = requestAnimationFrame(draw); };
    const locate = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left; pointer.y = event.clientY - rect.top; active = true; wake();
    };
    const leave = () => { active = false; pointer.x = pointer.y = -1000; wake(); };
    const burst = (event: PointerEvent) => {
      if (!clickBurst || reduced) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      for (const p of particles) {
        const dx = p.x - x, dy = p.y - y, distance = Math.hypot(dx, dy);
        if (distance < 170 && distance > 0) {
          const force = (1 - distance / 170) * 13 * burstStrength;
          p.x += dx / distance * force; p.y += dy / distance * force;
        }
      }
      wake();
    };
    const replay = () => {
      if (trigger === "mount") return;
      particles.forEach(p => {
        const angle = p.seed * Math.PI * 2;
        p.sx = p.tx + Math.cos(angle) * scatter;
        p.sy = p.ty + Math.sin(angle) * scatter;
        p.x = p.sx; p.y = p.sy;
      });
      started = performance.now(); wake();
    };
    const observer = new ResizeObserver(build);
    observer.observe(wrap);
    canvas.addEventListener("pointermove", locate);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", burst);
    canvas.addEventListener("click", replay);
    if (trigger === "hover") canvas.addEventListener("pointerenter", replay);
    build();
    return () => {
      alive = false; observer.disconnect(); cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", locate);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerdown", burst);
      canvas.removeEventListener("click", replay);
      canvas.removeEventListener("pointerenter", replay);
    };
  }, [text, particleSize, density, color, highlightColor, highlightMode, shape, intro, scatter, gatherDuration, stagger, clickBurst, burstStrength, pointerRepel, repelRadius, idleDrift, trigger, fontSize, fontWeight, fontFamily, glow]);

  return <div ref={wrapRef} className={`particle-text ${className}`.trim()} aria-label={text}>
    <canvas ref={canvasRef} className="particle-text__canvas" aria-hidden="true"/>
    <span className="particle-text__sr">{text}</span>
  </div>;
}
