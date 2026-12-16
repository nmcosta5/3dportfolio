import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, CalendarDays, Code2, Github, Mail, Menu, X, Sparkles, Layers3, Monitor, Globe2 } from "lucide-react";

type Section = "Home" | "Work" | "Services" | "About" | "Notes" | "Contact";

const navigation: Section[] = ["Work", "Services", "About", "Notes", "Contact"];

const projects = [
  { n: "01", name: "NexaControl", category: "DESKTOP · RUST / TAURI", description: "An offline-first desktop control experience exploring natural interaction through hand gestures.", tags: ["Rust", "Tauri", "MediaPipe"] },
  { n: "02", name: "Nexora", category: "WEB APP · REACT", description: "A unified workspace bringing everyday file and media utilities into one focused interface.", tags: ["React", "TypeScript", "Vite"] },
  { n: "03", name: "Merci Player", category: "DESKTOP · ELECTRON", description: "A lightweight local media player with a considered interface and a focus on the listening experience.", tags: ["Electron", "JavaScript", "Vite"] },
  { n: "04", name: "Expense Tracker", category: "WEB APP · REACT", description: "A straightforward way to record spending and get a clearer picture of everyday finances.", tags: ["React", "TypeScript"] },
  { n: "05", name: "XM Bakery", category: "WEB · E-COMMERCE", description: "A warm digital storefront concept for presenting a bakery, its products and its brand.", tags: ["React", "TypeScript"] },
  { n: "06", name: "Cooperative", category: "WEB APP", description: "A practical web experience for sharing cooperative information and supporting its workflows.", tags: ["Web", "UI", "Development"] }
];

const services = [
  { icon: Globe2, title: "Web development", text: "Responsive websites and web applications built around clear experiences and maintainable code." },
  { icon: Monitor, title: "Desktop applications", text: "Lightweight desktop tools that bring useful workflows to Windows and beyond." },
  { icon: Layers3, title: "Frontend engineering", text: "Thoughtful interfaces, reusable components and smooth interactions from concept to implementation." },
  { icon: Code2, title: "Prototyping & ideas", text: "Turning early concepts into working prototypes, then refining the details that make them useful." }
];

function App() {
  const [active, setActive] = useState<Section>("Home");
  const [menuOpen, setMenuOpen] = useState(false);
  const go = (section: Section) => { setActive(section); setMenuOpen(false); };
  return (
    <main className="nova-shell">
      <div className="nova-atmosphere" aria-hidden="true" />
      <header className="nova-header">
        <button className="nova-monogram" onClick={() => go("Home")} aria-label="Go to home">NM<span>.</span></button>
        <button className="nova-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? "nova-nav is-open" : "nova-nav"} aria-label="Main navigation">
          {navigation.map(item => <button key={item} className={active === item ? "nova-nav-link selected" : "nova-nav-link"} onClick={() => go(item)}>{item}</button>)}
          <a className="nova-book" href="mailto:nmcost5@gmail.com?subject=Let%27s%20work%20together"><CalendarDays size={17} /> Book a call</a>
        </nav>
      </header>

      {active === "Home" && <section className="nova-hero nova-page" key="home">
        <div className="nova-hero-word" aria-hidden="true">Merci</div>
        <div className="nova-hero-content">
          <span className="nova-kicker"><i /> DEVELOPER · CREATOR · PROBLEM SOLVER</span>
          <h1>Building digital<br /><em>things that matter.</em></h1>
          <p>I'm Nzabana Merci, a full stack developer crafting useful web and desktop experiences with curiosity, care and clean code.</p>
          <div className="nova-hero-actions">
            <button className="nova-button light" onClick={() => go("Work")}><ArrowDownRight size={17} /> Explore my work</button>
            <a className="nova-button outline" href="mailto:nmcost5@gmail.com"><Mail size={16} /> Get in touch</a>
          </div>
        </div>
        <div className="nova-hero-bottom"><span>BASED IN RWANDA · OPEN TO REMOTE WORK</span><span>SCROLL THROUGH THE NAVIGATION <ArrowUpRight size={12} /></span></div>
      </section>}

      {active === "Work" && <section className="nova-page nova-content" key="work">
        <div className="nova-section-top"><span className="nova-kicker"><i /> A SELECTION OF THINGS I’VE BUILT</span><span className="nova-index">01 — 06</span></div>
        <h1 className="nova-page-title">Selected <em>work.</em></h1>
        <p className="nova-page-intro">A collection of projects, experiments and products shaped by curiosity and a love for building.</p>
        <div className="nova-project-grid">{projects.map(p => <article className="nova-project" key={p.n}><div className="nova-project-meta"><span>{p.n} / 06</span><ArrowUpRight size={17} /></div><span className="nova-project-category">{p.category}</span><h2>{p.name}</h2><p>{p.description}</p><div className="nova-tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div><a href="https://github.com/nmcosta5" target="_blank" rel="noreferrer" aria-label={"View "+p.name+" on GitHub"}>VIEW ON GITHUB <ArrowUpRight size={13} /></a></article>)}</div>
      </section>}

      {active === "Services" && <section className="nova-page nova-content" key="services">
        <div className="nova-section-top"><span className="nova-kicker"><i /> WHAT I CAN HELP BUILD</span><span className="nova-index">02 — SERVICES</span></div>
        <h1 className="nova-page-title">Ideas into <em>experiences.</em></h1>
        <p className="nova-page-intro">I enjoy taking a problem, understanding what matters and shaping it into software people can actually use.</p>
        <div className="nova-service-grid">{services.map((s,i) => <article className="nova-service" key={s.title}><span className="nova-service-icon"><s.icon size={21}/></span><span className="nova-service-no">0{i+1}</span><h2>{s.title}</h2><p>{s.text}</p></article>)}</div>
        <a className="nova-inline-cta" href="mailto:nmcost5@gmail.com">Have something in mind? Let’s talk <ArrowUpRight size={16}/></a>
      </section>}

      {active === "About" && <section className="nova-page nova-content" key="about">
        <div className="nova-section-top"><span className="nova-kicker"><i /> A LITTLE ABOUT ME</span><span className="nova-index">03 — PROFILE</span></div>
        <h1 className="nova-page-title">Curious by nature.<br/><em>Developer by choice.</em></h1>
        <div className="nova-about-grid"><div className="nova-about-copy"><p className="nova-lead">I’m Nzabana Merci, a software developer from Rwanda who enjoys turning ideas into practical digital products.</p><p>I graduated in Software Development from Giheke TSS in 2026 and I’m continuing my IT journey at RP Tumba College. My interests span full-stack web development, desktop applications and interactive software.</p><p>I care about thoughtful interfaces, reliable functionality and the small details that make a product feel complete. I’m always learning, experimenting and looking for the next problem worth solving.</p><a className="nova-inline-cta" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer">More about what I build <ArrowUpRight size={16}/></a></div><div className="nova-facts"><div><small>EDUCATION</small><strong>Software Development</strong><span>Giheke TSS · 2026</span></div><div><small>CURRENTLY</small><strong>IT Student</strong><span>RP Tumba College</span></div><div><small>FOCUS</small><strong>Web & Desktop</strong><span>Full stack development</span></div><div><small>LOCATION</small><strong>Rwanda</strong><span>Open to remote collaboration</span></div></div></div>
      </section>}

      {active === "Notes" && <section className="nova-page nova-content" key="notes">
        <div className="nova-section-top"><span className="nova-kicker"><i /> THINKING OUT LOUD</span><span className="nova-index">04 — FIELD NOTES</span></div>
        <h1 className="nova-page-title">Always in <em>progress.</em></h1>
        <p className="nova-page-intro">A few principles that shape how I learn, build and approach software.</p>
        <div className="nova-notes">{[{n:"01",t:"Build to understand",d:"The fastest way I learn a technology is by using it to solve a real problem, not just reading about it."},{n:"02",t:"Keep the experience clear",d:"Good software should feel understandable. I value simple flows, useful feedback and interfaces that stay out of the way."},{n:"03",t:"Stay curious",d:"The ecosystem keeps moving. Exploring new tools and revisiting fundamentals are both part of becoming a better developer."}].map(note=><article key={note.n}><span>{note.n}</span><div><h2>{note.t}</h2><p>{note.d}</p></div><ArrowUpRight size={17}/></article>)}</div>
      </section>}

      {active === "Contact" && <section className="nova-page nova-contact" key="contact">
        <span className="nova-kicker"><i /> HAVE A PROJECT IN MIND?</span><h1>Let’s make<br/><em>something useful.</em></h1><p>I’m open to conversations about projects, collaborations, opportunities and interesting ideas.</p>
        <a className="nova-button light" href="mailto:nmcost5@gmail.com?subject=Let's%20connect"><Mail size={17}/> nmcost5@gmail.com <ArrowUpRight size={16}/></a>
        <div className="nova-contact-bottom"><a href="https://github.com/nmcosta5" target="_blank" rel="noreferrer"><Github size={16}/> GitHub <ArrowUpRight size={13}/></a><a href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf">Download CV <ArrowUpRight size={13}/></a><span>RWANDA · UTC+2</span></div>
      </section>}

      <footer className="nova-footer"><span>© 2026 NZABANA MERCI</span><span>DESIGNED & BUILT WITH CURIOSITY</span><span>01 — 05</span></footer>
    </main>
  );
}
export default App;
