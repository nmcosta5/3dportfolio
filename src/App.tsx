import { useEffect, useRef, useState } from "react";
import GlassSurface from "./components/GlassSurface";
import Lanyard from "./components/Lanyard";
import { ArrowUpRight, Github, MessageCircle, Sun, Moon, Download, RotateCcw, Copy, Check, UserRound, FolderKanban, Code2, Gamepad2, Send } from "lucide-react";

type Section = "Me" | "Projects" | "Skills" | "Fun" | "Contact";
const sections: Section[] = ["Me", "Projects", "Skills", "Fun", "Contact"];
const profile = { name: "Nzabana Merci", github: "https://github.com/nmcosta5", website: "https://nzabana.vercel.app/", whatsapp: "250794041759", whatsappLink: "https://wa.me/250794041759?text=Hello%20Merci%2C%20I%20visited%20your%20portfolio%20and%20would%20like%20to%20connect." };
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

const liveProjects = [
  {
    name: "Agasobanuye Free",
    category: "Entertainment",
    description: "A Rwandan entertainment destination for discovering movies and local TV content.",
    url: "https://agasobanuyefree.vercel.app/",
    domain: "agasobanuyefree.vercel.app"
  },
  {
    name: "3D Portfolio",
    category: "Portfolio",
    description: "My personal portfolio, bringing together my work, skills and AI-powered assistant.",
    url: "https://nzabana.vercel.app/",
    domain: "nzabana.vercel.app"
  },
  {
    name: "Volt AI",
    category: "Artificial intelligence",
    description: "Explore the live Volt AI web application.",
    url: "https://askvolt.vercel.app/",
    domain: "askvolt.vercel.app"
  },
  {
    name: "Sonora Lemon",
    category: "Music",
    description: "A music-focused web experience with an immersive, modern player interface.",
    url: "https://sonoralemon.vercel.app/",
    domain: "sonoralemon.vercel.app"
  },
  {
    name: "MerciHub",
    category: "Workspace",
    description: "A connected workspace experience with dashboard and health-monitoring features.",
    url: "https://mercihub.vercel.app/",
    domain: "mercihub.vercel.app"
  },
  {
    name: "Vocal Piano",
    category: "Audio",
    description: "Explore the live Vocal Piano application and its audio-focused experience.",
    url: "https://vocalpiano.vercel.app/",
    domain: "vocalpiano.vercel.app"
  },
  {
    name: "Sobanukirwa AI",
    category: "Artificial intelligence",
    description: "Explore the live Sobanukirwa AI application.",
    url: "https://sobanukirwa.vercel.app/",
    domain: "sobanukirwa.vercel.app"
  },
  {
    name: "Sobanukirwa AI Project",
    category: "Artificial intelligence",
    description: "A separate Sobanukirwa AI build with prompt-led interaction.",
    url: "https://sobanukirwa-ai-project.vercel.app/",
    domain: "sobanukirwa-ai-project.vercel.app"
  },
  {
    name: "DukaConnect",
    category: "E-commerce",
    description: "An online storefront experience for exploring the DukaConnect project.",
    url: "https://merciecommerce.vercel.app/",
    domain: "merciecommerce.vercel.app"
  }
];

function ProjectShowcase() {
  return <section className="projects-page" aria-labelledby="projects-title">
    <div className="projects-intro">
      <div>
        <span className="projects-eyebrow"><i/> LIVE PROJECTS <b>·</b> SELECTED WORK</span>
        <h2 id="projects-title">Built to be <em>explored.</em></h2>
        <p>Real projects, running websites. Open any preview and experience it for yourself.</p>
      </div>
      <div className="projects-total"><strong>{String(liveProjects.length).padStart(2, "0")}</strong><span>LIVE<br/>DEPLOYMENTS</span></div>
    </div>
    <div className="projects-grid">
      {liveProjects.map((project, index) => <article className="live-project-card" key={project.url}>
        <div className="project-preview">
          <div className="project-browserbar">
            <span className="project-browser-dots"><i/><i/><i/></span>
            <span className="project-domain">{project.domain}</span>
            <span className="project-live-pill"><i/> LIVE</span>
          </div>
          <div className="project-iframe-window">
            <iframe
              src={project.url}
              title={project.name + " live website preview"}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
            />
          </div>
          <a className="project-preview-link" href={project.url} target="_blank" rel="noopener noreferrer" aria-label={"Open " + project.name + " live website"}>
            <span>OPEN PREVIEW</span><ArrowUpRight size={14}/>
          </a>
          <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
        </div>
        <div className="live-project-info">
          <div className="live-project-meta"><span>{project.category}</span><span className="live-project-status"><i/> LIVE WEBSITE</span></div>
          <h3>{project.name}</h3>
          <p>{project.description}</p>
          <a className="live-project-cta" href={project.url} target="_blank" rel="noopener noreferrer">Explore website <ArrowUpRight size={15}/></a>
        </div>
      </article>)}
    </div>
    <div className="projects-endnote"><span>MADE WITH CURIOSITY IN RWANDA</span><span>{liveProjects.length} LIVE EXPERIENCES <i/></span></div>
  </section>;
}

function App() {
  const [active, setActive] = useState<Section>("Me");
  const [githubStats, setGithubStats] = useState<{ repos: number; followers: number } | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">(() => (localStorage.getItem("merci-theme") === "dark" ? "dark" : "light"));
  const [challenge, setChallenge] = useState("Build a tiny app that helps someone in your community solve a daily problem.");
  const [copied, setCopied] = useState(false);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("merci-theme", theme); }, [theme]);
  useEffect(() => {
    let active = true;
    fetch("https://api.github.com/users/nmcosta5", { headers: { Accept: "application/vnd.github+json" } })
      .then(response => { if (!response.ok) throw new Error("GitHub profile unavailable"); return response.json(); })
      .then(user => { if (active) { setGithubStats({ repos: Number(user.public_repos || 0), followers: Number(user.followers || 0) }); } })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  const copyGithub = async () => { try { await navigator.clipboard.writeText(profile.github); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { window.open(profile.github, "_blank", "noopener,noreferrer"); } };
  const nextChallenge = () => { const prompts = ["Create a simple tool that makes studying more organized.", "Design a useful digital service for a small Rwandan business.", "Build a mini game using only HTML, CSS and JavaScript.", "Create a dashboard that turns confusing data into clear insights.", "Make a lightweight app that works well on slow internet."]; setChallenge(current => { const options = prompts.filter(item => item !== current); return options[Math.floor(Math.random() * options.length)]; }); };
  return <main className="app-shell app-ready">
    <FluidCanvas />
    <header className="topbar">
      <a className="topbar-brand" href="#home" onClick={e => { e.preventDefault(); setActive("Me"); }} aria-label="Go to home"><img src="/Monochrome%20Geometric%20NM%20Crest%20(1).png" alt="NM"/></a>
      <div className="topbar-center"><span className="topbar-kicker">INDEPENDENT DEVELOPER</span><span className="topbar-location">RWANDA <i/> {active.toUpperCase()}</span></div>
      <div className="topbar-actions"><button className="theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}>{theme === "light" ? <Moon size={16}/> : <Sun size={16}/>}</button><a className="about-mark" href={profile.github} target="_blank" rel="noreferrer" aria-label="Open GitHub profile"><Github size={18}/></a></div>
    </header>

    <section className={"main-stage main-stage-" + active.toLowerCase()} key={active}>
      {active === "Me" && <section className="view-panel me-view">
        <div className="me-copy">
          <div className="availability"><span className="availability-dot"/> AVAILABLE FOR COLLABORATION</div>
          <p className="view-index">01 / INTRODUCTION</p>
          <h1 className="me-title">Hello,<br/><span>I’m Merci.</span></h1>
          <p className="me-role">Full Stack Developer <i/> Rwanda</p>
          <p className="me-description">I turn ideas into thoughtful digital experiences. I enjoy building useful products, exploring new technology, and solving real problems through code.</p>
          <div className="me-facts">
            <div><span>EDUCATION</span><strong>Software Development</strong><small>Giheke TSS · 2026</small></div>
            <div><span>CURRENTLY</span><strong>Information Technology</strong><small>RP Tumba College</small></div>
          </div>
          <div className="me-actions"><a className="primary-action" href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf"><Download size={15}/> Download CV <span>PDF</span></a><a className="text-action" href={profile.github} target="_blank" rel="noreferrer">Explore GitHub <ArrowUpRight size={15}/></a></div>
          {githubStats && <div className="profile-stats"><span><b>{githubStats.repos}</b> REPOSITORIES</span><i/><span><b>{githubStats.followers}</b> FOLLOWERS</span></div>}
        </div>
        <div className="me-visual">
          <div className="me-visual-label"><span/> THE PERSON BEHIND THE CODE</div>
          <Lanyard frontImage="/IMG-20250726-WA0034.jpg" backImage="/profile-card-back.svg" imageFit="cover" cardColor="#f8faf8" orientation="portrait" finish="glossy" cornerRadius={0.28} size={0.72} anchor="center" strapLength={0.38} strapColor="#263b32" strapWidth={0.58} metal="silver" gravity={1} damping={0.58} elasticity={0.48} breeze={0.12} interactive intro/>
          <div className="me-visual-hint">DRAG TO MOVE <i/> TAP TO FLIP</div>
        </div>
      </section>}

      {active === "Projects" && <section className="view-panel projects-view">
        <div className="section-heading"><div><p className="view-index">02 / SELECTED WORK</p><h1>Things I’ve <em>built.</em></h1><p className="section-subtitle">A collection of products, experiments and ideas brought to life.</p></div><div className="projects-total"><strong>{String(liveProjects.length).padStart(2,"0")}</strong><span>PROJECTS<br/>IN THE WILD</span></div></div>
        <div className="project-tiles">{liveProjects.map((project,index)=><a className="project-tile" href={project.url} target="_blank" rel="noopener noreferrer" key={project.url}><span className="tile-number">{String(index+1).padStart(2,"0")}</span><span className="tile-content"><strong>{project.name}</strong><small>{project.category}</small></span><ArrowUpRight size={16}/></a>)}</div>
        <p className="projects-footnote"><span/> LIVE EXPERIENCES · SELECT A PROJECT TO OPEN</p>
      </section>}

      {active === "Skills" && <section className="view-panel skills-view">
        <div className="section-heading"><div><p className="view-index">03 / MY TOOLKIT</p><h1>Skills &amp; <em>expertise.</em></h1><p className="section-subtitle">Technologies I use to design, build and ship digital products.</p></div><span className="section-count">04 CATEGORIES</span></div>
        <div className="skill-groups">
          {[
            {name:"Frontend Development",number:"01",items:["React","TypeScript","JavaScript","HTML5","CSS3","Tailwind CSS"]},
            {name:"Backend & APIs",number:"02",items:["Node.js","REST APIs","Supabase"]},
            {name:"Databases",number:"03",items:["MySQL","MongoDB","Supabase"]},
            {name:"Tools & Workflow",number:"04",items:["Git","GitHub","Vite","VS Code"]}
          ].map(group=><article className="skill-group" key={group.name}><div className="skill-group-top"><span>{group.number}</span><h3>{group.name}</h3></div><div className="skill-pills">{group.items.map(item=><span key={item}>{item}</span>)}</div></article>)}
        </div>
        <p className="skills-footnote">Always learning. Always building. <span>My toolkit grows with every project.</span></p>
      </section>}

      {active === "Fun" && <section className="view-panel fun-view">
        <div className="section-heading"><div><p className="view-index">04 / BEYOND THE SCREEN</p><h1>Curious by <em>nature.</em></h1><p className="section-subtitle">A few things that keep me inspired outside the code editor.</p></div></div>
        <div className="interest-grid">
          <article className="interest-card interest-feature"><span className="interest-symbol">⌘</span><span className="interest-number">01 / CREATE</span><h2>Building things</h2><p>I love turning random ideas into useful tools, experimenting with interfaces and learning by making.</p></article>
          <article className="interest-card"><span className="interest-symbol">◈</span><span className="interest-number">02 / PLAY</span><h2>Gaming</h2><p>Open worlds, racing games and immersive experiences.</p></article>
          <article className="interest-card"><span className="interest-symbol">↗</span><span className="interest-number">03 / EXPLORE</span><h2>Technology</h2><p>Discovering new tools, creative workflows and emerging ideas.</p></article>
        </div>
        <div className="challenge-strip"><div><span>QUICK CREATIVE CHALLENGE</span><p>{challenge}</p></div><button onClick={nextChallenge} aria-label="Generate another challenge"><RotateCcw size={16}/> New idea</button></div>
      </section>}

      {active === "Contact" && <section className="view-panel contact-view">
        <div className="contact-copy"><p className="view-index">05 / LET’S CONNECT</p><h1>Have an idea?<br/><em>Let’s build it.</em></h1><p className="section-subtitle">I’m open to conversations, collaborations and interesting projects. Choose the best way to reach me.</p><div className="contact-location"><span/> BASED IN RWANDA <i/> OPEN TO REMOTE COLLABORATION</div></div>
        <div className="contact-options">
          <a className="contact-option contact-option-primary" href={profile.whatsappLink} target="_blank" rel="noreferrer"><span className="contact-option-icon"><MessageCircle size={20}/></span><span><small>DIRECT MESSAGE</small><strong>Chat on WhatsApp</strong><em>Usually the fastest way to reach me</em></span><ArrowUpRight size={19}/></a>
          <a className="contact-option" href={profile.github} target="_blank" rel="noreferrer"><span className="contact-option-icon"><Github size={20}/></span><span><small>CODE &amp; PROJECTS</small><strong>GitHub</strong><em>Explore what I’m working on</em></span><ArrowUpRight size={19}/></a>
          <button className="contact-option" onClick={copyGithub}><span className="contact-option-icon">{copied?<Check size={20}/>:<Copy size={20}/>}</span><span><small>QUICK ACTION</small><strong>{copied?"Link copied":"Copy GitHub link"}</strong><em>{profile.github.replace("https://","")}</em></span><ArrowUpRight size={19}/></button>
          <a className="contact-option" href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf"><span className="contact-option-icon"><Download size={20}/></span><span><small>RESUME</small><strong>Download my CV</strong><em>PDF · Professional profile</em></span><ArrowUpRight size={19}/></a>
        </div>
      </section>}
    </section>

    <GlassSurface className="section-nav-glass" width="min(620px, calc(100vw - 28px))" height={74} borderRadius={24} backgroundOpacity={0.2} saturation={1.45} displace={1.05} distortionScale={-62}>
      <nav className="section-nav" aria-label="Portfolio sections">
        {sections.map((section,i)=>{const NavIcon=[UserRound,FolderKanban,Code2,Gamepad2,Send][i];return <button key={section} onClick={()=>setActive(section)} className={active===section?"nav-item active":"nav-item"} aria-current={active===section?"page":undefined} aria-label={section}><span className="nav-icon"><NavIcon size={17} strokeWidth={1.8}/></span><span className="nav-label">{section}</span></button>;})}
      </nav>
    </GlassSurface>
    <footer className="bottom-footer"><span>© {new Date().getFullYear()} {profile.name.toUpperCase()}</span><span>MADE WITH CURIOSITY IN RWANDA</span></footer>
  </main>;
}
export default App;
