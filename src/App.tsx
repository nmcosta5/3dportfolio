import { useEffect, useRef, useState } from "react";
import ParticleText from "./components/ParticleText";
import Lanyard from "./components/Lanyard";
import { Download } from "lucide-react";
function FluidCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let lastTime = 0;
    const pointer = { x: -1000, y: -1000, lastX: -1000, lastY: -1000, active: false };
    const particles: Array<{ x: number; y: number; vx: number; vy: number; radius: number; life: number; maxLife: number; hue: number }> = [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = [138, 154, 168, 188];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const move = (event: PointerEvent) => {
      // Pointer Events cover mouse, pen, and touch. Touch now paints the same
      // fluid layer instead of being ignored on phones and tablets.
      const isTouch = event.pointerType === "touch";
      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      const distance = pointer.lastX < 0 ? 0 : Math.hypot(pointer.x - pointer.lastX, pointer.y - pointer.lastY);
      const step = isTouch ? 20 : 13;
      const count = pointer.lastX < 0 ? 1 : Math.min(isTouch ? 4 : 5, Math.max(1, Math.floor(distance / step)));
      for (let i = 0; i < count; i++) {
        const t = (i + 1) / count;
        const x = pointer.lastX < 0 ? pointer.x : pointer.lastX + (pointer.x - pointer.lastX) * t;
        const y = pointer.lastY < 0 ? pointer.y : pointer.lastY + (pointer.y - pointer.lastY) * t;
        particles.push({
          x: x + (Math.random() - .5) * (isTouch ? 18 : 10),
          y: y + (Math.random() - .5) * (isTouch ? 18 : 10),
          vx: (Math.random() - .5) * (isTouch ? .48 : .65),
          vy: (Math.random() - .5) * (isTouch ? .48 : .65),
          radius: (isTouch ? 58 : 48) + Math.random() * (isTouch ? 76 : 62),
          life: 1,
          maxLife: isTouch ? 1.6 + Math.random() * .9 : 1.35 + Math.random() * .8,
          hue: palette[Math.floor(Math.random() * palette.length)]
        });
      }
      if (particles.length > (isTouch ? 72 : 110)) {
        particles.splice(0, particles.length - (isTouch ? 72 : 110));
      }
      // Restart the render loop after pointer input when reduced-motion mode
      // allowed the idle loop to pause.
      if (reducedMotion && !frame) frame = requestAnimationFrame(draw);
    };
    const leave = () => {
      pointer.active = false;
      pointer.lastX = -1000;
      pointer.lastY = -1000;
    };
    const draw = (time: number) => {
      const delta = Math.min((time - (lastTime || time)) / 16.67, 2);
      lastTime = time;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "screen";
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= .0065 * delta / p.maxLife;
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vx *= .986;
        p.vy *= .986;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        const alpha = Math.max(0, p.life) * .48;
        const radius = p.radius * (1 + (1 - p.life) * .65);
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
        gradient.addColorStop(0, `hsla(${p.hue}, 30%, 34%, ${alpha})`);
        gradient.addColorStop(.42, `hsla(${p.hue}, 26%, 43%, ${alpha * .82})`);
        gradient.addColorStop(1, `hsla(${p.hue}, 24%, 62%, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      if (!reducedMotion || particles.length) frame = requestAnimationFrame(draw);
      else frame = 0;
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", leave, { passive: true });
    window.addEventListener("pointercancel", leave, { passive: true });
    window.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", leave);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("pointerleave", leave);
    };
  }, []);
  return <canvas ref={canvasRef} className="fluid-canvas" aria-hidden="true" />;
}

function App() {
  const [githubStats, setGithubStats] = useState<{ repos: number; followers: number } | null>(null);
  const [theme] = useState<"light" | "dark">(() => (localStorage.getItem("merci-theme") === "dark" ? "dark" : "light"));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    let active = true;
    fetch("https://api.github.com/users/nmcosta5", { headers: { Accept: "application/vnd.github+json" } })
      .then(response => { if (!response.ok) throw new Error("GitHub profile unavailable"); return response.json(); })
      .then(user => {
        if (active) setGithubStats({ repos: Number(user.public_repos || 0), followers: Number(user.followers || 0) });
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <main className="app-shell app-ready single-hero-shell">
      <FluidCanvas />
      <section className="single-hero-stage">
        <div className="hero">
          <div className="availability"><span className="availability-dot"/> AVAILABLE FOR COLLABORATION</div>
          <h1 className="hero-title">
            <span className="hero-particle-text">
              <ParticleText
                text="Hello, I’m Merci"
                particleSize={2}
                density={4}
                color="currentColor"
                highlightColor="var(--hero-particle-highlight)"
                highlightMode="motion"
                shape="circle"
                intro="gather"
                scatter={115}
                gatherDuration={1350}
                stagger={260}
                clickBurst={false}
                burstStrength={0.8}
                pointerRepel={26}
                repelRadius={105}
                idleDrift={0.22}
                trigger="hover"
                fontSize="clamp(2.8rem, 8vw, 6.2rem)"
                fontWeight={750}
                fontFamily="inherit"
                glow
              />
            </span>
            <span className="wave">👋</span>
          </h1>
          <p className="role-title">
            <span className="hero-role-particle">
              <ParticleText
                text="Full Stack Developer"
                particleSize={1.45}
                density={5}
                color="var(--hero-role-base)"
                highlightColor="var(--hero-particle-highlight)"
                highlightMode="motion"
                shape="circle"
                intro="gather"
                scatter={80}
                gatherDuration={1250}
                stagger={240}
                clickBurst={false}
                pointerRepel={18}
                repelRadius={75}
                idleDrift={0.18}
                trigger="mount"
                fontSize="clamp(0.95rem, 2vw, 1.15rem)"
                fontWeight={500}
                fontFamily="DM Sans, sans-serif"
                glow
              />
            </span>
          </p>
          <div className="hero-lanyard-frame">
            <div className="hero-lanyard-label"><i/> THE PERSON BEHIND THE CODE</div>
            <Lanyard
              frontImage="/IMG-20250726-WA0034.jpg"
              backImage="/profile-card-back.svg"
              imageFit="cover"
              cardColor="#f8faf8"
              orientation="portrait"
              finish="glossy"
              cornerRadius={0.28}
              size={0.9}
              anchor="center"
              strapLength={0.48}
              strapColor="#263b32"
              strapWidth={0.68}
              metal="silver"
              gravity={1}
              damping={0.58}
              elasticity={0.48}
              breeze={0.12}
              interactive
              intro
            />
            <div className="hero-lanyard-hint">DRAG TO MOVE <span>·</span> TAP TO FLIP</div>
          </div>
          <p className="hero-caption">
            <span className="hero-caption-particle">
              <ParticleText
                text="A curious developer from Rwanda, building thoughtful things for the web."
                particleSize={1.05}
                density={6}
                color="var(--hero-caption-base)"
                highlightColor="var(--hero-particle-highlight)"
                highlightMode="motion"
                shape="circle"
                intro="gather"
                scatter={42}
                gatherDuration={1150}
                stagger={160}
                clickBurst={false}
                pointerRepel={12}
                repelRadius={58}
                idleDrift={0.12}
                trigger="mount"
                fontSize="12px"
                fontWeight={400}
                fontFamily="DM Sans, sans-serif"
                glow={false}
              />
            </span>
          </p>
          <a className="cv-download" href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf">
            <Download size={14}/> Download CV <span>PDF</span>
          </a>
          {githubStats && (
            <div className="profile-stats">
              <span><b>{githubStats.repos}</b> PUBLIC REPOSITORIES</span><i/>
              <span><b>{githubStats.followers}</b> FOLLOWERS</span>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
