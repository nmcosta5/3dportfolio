import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Code2, Download, FileText, Github, House, Layers3, Mail, Moon, Send, Sun, UserRound } from "lucide-react";
import Lanyard from "./components/Lanyard";
import GridMotion from "./components/GridMotion";
function App() {
  const [theme, setTheme] = useState<"light" | "dark">(() => localStorage.getItem("merci-theme") === "dark" ? "dark" : "light");
  const [active, setActive] = useState("Home");
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("merci-theme", theme); }, [theme]);

  const sections = ["Home", "About", "Projects", "Skills", "Contact"];
  const projects = [
    { number: "01", name: "Expense Tracker", type: "React · TypeScript", description: "A simple, focused way to record spending and understand everyday finances." },
    { number: "02", name: "XM Bakery", type: "React · TypeScript", description: "A welcoming digital storefront concept for a bakery and its products." },
    { number: "03", name: "Cooperative", type: "Web application", description: "A practical web experience for presenting cooperative information and workflows." },
    { number: "04", name: "NexaControl", type: "Rust · Tauri", description: "An offline-first desktop control project exploring gesture-based interaction." },
    { number: "05", name: "Nexora", type: "Web toolkit", description: "A unified workspace concept for everyday file and media tools." },
    { number: "06", name: "Merci Player", type: "Electron", description: "A lightweight local media player focused on a polished listening experience." }
  ];
  const skills = [
    { title: "Frontend", items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Tailwind CSS", "Vite"] },
    { title: "Backend & data", items: ["Node.js", "REST APIs", "MySQL", "MongoDB", "Supabase"] },
    { title: "Tools & workflow", items: ["Git", "GitHub", "npm", "VS Code", "Vercel"] },
    { title: "Exploring", items: ["Rust", "Tauri", "Electron", "Kotlin", "Godot"] }
  ];
  return (
    <main className="app-shell app-ready portfolio-shell">
      <div className="portfolio-grid-background" aria-hidden="true"><GridMotion items={["CREATIVE DEVELOPMENT","REACT","TYPESCRIPT","BUILD / CREATE / SHIP","INTERACTIVE DESIGN","FULL STACK","RUST","WEB EXPERIENCES","NEXORA","MERCI PLAYER","SOFTWARE","IDEAS INTO PRODUCTS"]} rows={4} aspectRatio={1.45} gap={13} radius={12} angle={-11} speed={38} direction="alternate" parallax={0.35} spotlight={0.42} dim={0.76} fade={0.72} grayscale theme={theme} /></div>
      <header className="portfolio-controls">
        <button className="theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}>{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
        <a className="github-control" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer" aria-label="Open GitHub profile"><Github size={19} /></a>
      </header>

      <div className="portfolio-main" key={active}>
        {active === "Home" && <section className="portfolio-view home-view">
          <div className="home-copy">
            <span className="greeting-pill"><i /> Hey, I’m Merci <span className="wave">👋</span></span>
            <h1 className="home-title"><span>Full Stack</span><em>Developer</em></h1>
            <p className="home-description">I build modern, thoughtful web experiences with a passion for technology and turning ideas into useful products.</p>
            <div className="home-actions">
              <a className="primary-action" href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf"><Download size={17} /> Download CV <ArrowUpRight size={15} /></a>
              <a className="github-action" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer" aria-label="View GitHub profile"><Github size={20} /></a>
            </div>
          </div>
          <div className="home-card-slot" aria-label="Interactive profile ID card">
            <div className="card-glow" />
            <Lanyard frontImage="/IMG-20250726-WA0034.jpg" backImage="/profile-card-back.svg" imageFit="cover" cardColor="#f8faf8" orientation="portrait" finish="glossy" cornerRadius={0.28} size={0.58} anchor="center" strapLength={0.22} strapColor="#263b32" strapWidth={0.68} metal="silver" gravity={0.85} damping={0.68} elasticity={0.38} breeze={0.04} interactive intro />
          </div>
        </section>}

        {active === "About" && <section className="portfolio-view content-view about-view">
          <SectionHeading index="01" title={<>A little <em>about me.</em></>} subtitle="Curious by nature. Focused on building useful things." />
          <div className="about-layout">
            <div className="about-story"><span className="eyebrow"><i /> THE PERSON BEHIND THE CODE</span><h2>Curiosity first.<br />Build with purpose.</h2><p>I’m a software development graduate from Giheke TSS, now continuing my IT journey at RP Tumba College. I enjoy learning how systems work and using that knowledge to create practical, approachable software.</p><p>My interests sit around full-stack development, desktop applications and interactive experiences. I value clean interfaces, maintainable code and the details that make a product feel complete.</p><a className="inline-link" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer">Explore my GitHub <ArrowUpRight size={14} /></a></div>
            <div className="about-details"><div className="detail-card"><span>EDUCATION</span><strong>Software Development</strong><p>Giheke TSS · 2026</p></div><div className="detail-card"><span>CURRENTLY</span><strong>IT Student</strong><p>RP Tumba College</p></div><div className="detail-card"><span>BASED IN</span><strong>Rwanda</strong><p>Open to remote collaboration</p></div><div className="detail-card"><span>INTERESTS</span><strong>Building & exploring</strong><p>Web · Desktop · Gaming</p></div></div>
          </div>
        </section>}

        {active === "Projects" && <section className="portfolio-view content-view projects-view">
          <SectionHeading index="02" title={<>Selected <em>work.</em></>} subtitle="A few projects, experiments and products I’ve been working on." aside="PROJECT INDEX / 06" />
          <div className="project-grid">{projects.map(project => <article className="project-card" key={project.number}><div className="project-card-top"><span>{project.number} / 06</span><ArrowUpRight size={16} /></div><h2>{project.name}</h2><span className="project-type">{project.type}</span><p>{project.description}</p><div className="project-card-bottom"><span>GITHUB</span><a href="https://github.com/nmcosta5" target="_blank" rel="noreferrer" aria-label={project.name + " on GitHub"}><ArrowUpRight size={14} /></a></div></article>)}</div>
        </section>}

        {active === "Skills" && <section className="portfolio-view content-view skills-view">
          <SectionHeading index="03" title={<>Tools of the <em>trade.</em></>} subtitle="The technologies I use to design, develop and ship software." aside="ALWAYS LEARNING" />
          <div className="skills-layout">{skills.map((group, index) => <article className="skill-card" key={group.title}><div className="skill-card-heading"><span>0{index + 1}</span><h2>{group.title}</h2></div><div className="skill-tags">{group.items.map(item => <span key={item}>{item}</span>)}</div></article>)}</div>
        </section>}

        {active === "Contact" && <section className="portfolio-view content-view contact-view">
          <div className="contact-copy"><span className="eyebrow"><i /> LET’S CONNECT</span><h1>Have an idea?<br /><em>Let’s build it.</em></h1><p>Have a project, an opportunity or a question? I’d be glad to hear from you.</p><span className="contact-location">BASED IN RWANDA · OPEN TO REMOTE COLLABORATION</span></div>
          <div className="contact-links"><a className="contact-link primary-contact" href="mailto:nmcost5@gmail.com"><span><Mail size={18} /></span><div><small>EMAIL ME</small><strong>nmcost5@gmail.com</strong></div><ArrowUpRight size={17} /></a><a className="contact-link" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer"><span><Github size={18} /></span><div><small>CODE & PROJECTS</small><strong>github.com/nmcosta5</strong></div><ArrowUpRight size={17} /></a><a className="contact-link" href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf"><span><FileText size={18} /></span><div><small>CURRICULUM VITAE</small><strong>Download my CV</strong></div><Download size={16} /></a></div>
        </section>}
      </div>

      <footer className="portfolio-footer"><span>© 2026 NZABANA MERCI</span><span>MADE WITH CURIOSITY IN RWANDA</span></footer>
      <nav className="portfolio-nav" aria-label="Main navigation">{sections.map((section, index) => { const Icon = [House, UserRound, Layers3, Code2, Send][index]; return <button key={section} className={active === section ? "nav-link active" : "nav-link"} onClick={() => setActive(section)} aria-current={active === section ? "page" : undefined}><Icon size={16} /><span>{section}</span></button>; })}</nav>
    </main>
  );
}
function SectionHeading({ index, title, subtitle, aside }: { index: string; title: ReactNode; subtitle: string; aside?: string }) {
  return <div className="section-heading"><div><span className="view-index">{index} / 05</span><h1>{title}</h1><p>{subtitle}</p></div>{aside && <span className="section-aside">{aside}</span>}</div>;
}
export default App;
