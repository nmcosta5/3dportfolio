import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Code2, Download, FileText, Github, House, Layers3, Mail, Moon, Send, Sun, UserRound } from "lucide-react";
import Lanyard from "./components/Lanyard";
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
  const [theme, setTheme] = useState<"light" | "dark">(() => localStorage.getItem("merci-theme") === "dark" ? "dark" : "light");
  const [active, setActive] = useState("Home");
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("merci-theme", theme); }, [theme]);
  const sections = ["Home", "About", "Projects", "Skills", "Contact"];
  const projects = [
    { number: "01", name: "Expense Tracker", type: "Personal finance · React + TypeScript", description: "A focused way to record spending, review activity and keep everyday finances organised." },
    { number: "02", name: "XM Bakery", type: "Business website · React + TypeScript", description: "A clean digital storefront concept designed to present a bakery and its products." },
    { number: "03", name: "Cooperative", type: "Web application · React + TypeScript", description: "A practical web experience for presenting cooperative information and workflows." },
    { number: "04", name: "NexaControl", type: "Desktop application · Rust + Tauri", description: "An offline-first desktop control project exploring hand gestures and accessible interaction." },
    { number: "05", name: "Nexora", type: "Web toolkit · React", description: "A unified workspace concept for everyday file and media tools." },
    { number: "06", name: "Merci Player", type: "Desktop application · Electron", description: "A lightweight local media player focused on a polished listening experience." }
  ];
  const skillGroups = [
    { title: "Frontend", items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Tailwind CSS", "Vite"] },
    { title: "Backend & data", items: ["Node.js", "REST APIs", "MySQL", "MongoDB", "Supabase"] },
    { title: "Tools & workflow", items: ["Git", "GitHub", "npm", "VS Code", "Vercel"] },
    { title: "Exploring", items: ["Rust", "Tauri", "Electron", "Kotlin", "Godot"] }
  ];
  return (
    <main className="app-shell app-ready portfolio-shell">
      <FluidCanvas />
      <header className="portfolio-topbar">
        <button className="wordmark" onClick={() => setActive("Home")} aria-label="Go to home"><span>NM</span><i /></button>
        <div className="topbar-meta"><span>PORTFOLIO / 2026</span><span>RWANDA <i /> AVAILABLE TO CONNECT</span></div>
        <button className="theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}>{theme === "light" ? <Moon size={17} /> : <Sun size={17} />}</button>
      </header>
      <div className="portfolio-main" key={active}>
        {active === "Home" && <section className="portfolio-view home-view">
          <div className="home-copy">
            <span className="eyebrow"><i /> FULL STACK DEVELOPER <b>·</b> RWANDA</span>
            <p className="view-index">01 / INTRODUCTION</p>
            <h1 className="home-title">Hello, I’m<br /><span>Merci.</span></h1>
            <p className="home-lead">I build thoughtful digital experiences for the web and beyond.</p>
            <p className="home-description">A curious software developer who enjoys turning ideas into useful, well-crafted products — from responsive web apps to desktop experiments.</p>
            <div className="home-actions"><button className="primary-action" onClick={() => setActive("Projects")}>Explore my work <ArrowUpRight size={15} /></button><a className="text-action" href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf"><Download size={14} /> Download CV <span>PDF</span></a></div>
            <div className="home-socials"><a href="https://github.com/nmcosta5" target="_blank" rel="noreferrer">GITHUB <ArrowUpRight size={11} /></a><a href="mailto:nmcost5@gmail.com">EMAIL <ArrowUpRight size={11} /></a></div>
          </div>
          <div className="home-card-area"><div className="card-orbit orbit-one" /><div className="card-orbit orbit-two" /><div className="lanyard-home">
            <Lanyard frontImage="/IMG-20250726-WA0034.jpg" backImage="/profile-card-back.svg" imageFit="cover" cardColor="#f8faf8" orientation="portrait" finish="glossy" cornerRadius={0.28} size={0.9} anchor="center" strapLength={0.30} strapColor="#263b32" strapWidth={0.68} metal="silver" gravity={1} damping={0.58} elasticity={0.48} breeze={0.12} interactive intro />
          </div><span className="card-hint">INTERACTIVE ID CARD <i /> DRAG TO MOVE / TAP TO FLIP</span><span className="card-coordinate">01 — 05 / NM</span></div>
        </section>}
        {active === "About" && <section className="portfolio-view content-view about-view">
          <SectionHeading index="02" title={<>A little <em>about me.</em></>} subtitle="The person behind the pixels, prototypes and late-night problem solving." />
          <div className="about-layout"><div className="about-story"><span className="eyebrow"><i /> THE SHORT VERSION</span><h2>Curiosity first.<br />Build with purpose.</h2><p>I’m a software development graduate from Giheke TSS, now continuing my IT journey at RP Tumba College. I enjoy learning how systems work and using that knowledge to create practical, approachable software.</p><p>My interests sit around full-stack development, desktop applications and interactive experiences. I value clean interfaces, maintainable code and the small details that make a product feel complete.</p><a className="inline-link" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer">Explore my GitHub <ArrowUpRight size={14} /></a></div>
          <div className="about-details"><div className="detail-card"><span>01 / EDUCATION</span><strong>Software Development</strong><p>Giheke TSS · Graduated 2026</p></div><div className="detail-card"><span>02 / CURRENTLY</span><strong>IT Student</strong><p>RP Tumba College</p></div><div className="detail-card"><span>03 / BASED IN</span><strong>Rwanda</strong><p>Open to remote collaboration</p></div><div className="detail-card"><span>04 / INTERESTS</span><strong>Building & exploring</strong><p>Web · Desktop · Gaming</p></div></div></div>
        </section>}
        {active === "Projects" && <section className="portfolio-view content-view projects-view">
          <SectionHeading index="03" title={<>Selected <em>work.</em></>} subtitle="A collection of things I’ve built, explored and continue to improve." aside="PROJECT INDEX / 06" />
          <div className="project-grid">{projects.map(project => <article className="project-card" key={project.number}><div className="project-card-top"><span>{project.number} / 06</span><ArrowUpRight size={16} /></div><h2>{project.name}</h2><span className="project-type">{project.type}</span><p>{project.description}</p><div className="project-card-bottom"><span>GITHUB PROFILE</span><a href="https://github.com/nmcosta5" target="_blank" rel="noreferrer" aria-label={project.name + " GitHub profile"}><ArrowUpRight size={14} /></a></div></article>)}</div>
        </section>}
        {active === "Skills" && <section className="portfolio-view content-view skills-view">
          <SectionHeading index="04" title={<>Tools of the <em>trade.</em></>} subtitle="Technologies I use to design, develop and ship software." aside="CONTINUOUSLY LEARNING" />
          <div className="skills-layout">{skillGroups.map((group, index) => <article className="skill-card" key={group.title}><div className="skill-card-heading"><span>0{index + 1}</span><h2>{group.title}</h2></div><div className="skill-tags">{group.items.map(item => <span key={item}>{item}</span>)}</div></article>)}</div>
          <p className="skills-note"><i /> My toolkit evolves with every project. I’m always open to learning a better way to solve a problem.</p>
        </section>}
        {active === "Contact" && <section className="portfolio-view content-view contact-view">
          <div className="contact-copy"><span className="eyebrow"><i /> 05 / LET’S CONNECT</span><h1>Have an idea?<br /><em>Let’s build it.</em></h1><p>Whether it’s a project, an opportunity or just a conversation about technology, I’d be glad to hear from you.</p><span className="contact-location">BASED IN RWANDA <i /> OPEN TO REMOTE COLLABORATION</span></div>
          <div className="contact-links"><a className="contact-link primary-contact" href="mailto:nmcost5@gmail.com"><span><Mail size={18} /></span><div><small>EMAIL ME</small><strong>nmcost5@gmail.com</strong></div><ArrowUpRight size={17} /></a><a className="contact-link" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer"><span><Github size={18} /></span><div><small>CODE & PROJECTS</small><strong>github.com/nmcosta5</strong></div><ArrowUpRight size={17} /></a><a className="contact-link" href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf"><span><FileText size={18} /></span><div><small>CURRICULUM VITAE</small><strong>Download my CV</strong></div><Download size={16} /></a></div>
        </section>}
      </div>
      <footer className="portfolio-footer"><span>© 2026 NZABANA MERCI</span><span>DESIGNED WITH INTENTION <i /> BUILT WITH CODE</span></footer>
      <nav className="portfolio-nav" aria-label="Main navigation">{sections.map((section, index) => { const Icon = [House, UserRound, Layers3, Code2, Send][index]; return <button key={section} className={active === section ? "nav-link active" : "nav-link"} onClick={() => setActive(section)} aria-current={active === section ? "page" : undefined}><Icon size={15} /><span>{section}</span></button>; })}</nav>
    </main>
  );
}
function SectionHeading({ index, title, subtitle, aside }: { index: string; title: ReactNode; subtitle: string; aside?: string }) {
  return <div className="section-heading"><div><span className="view-index">{index} / 05</span><h1>{title}</h1><p>{subtitle}</p></div>{aside && <span className="section-aside">{aside}</span>}</div>;
}
export default App;
