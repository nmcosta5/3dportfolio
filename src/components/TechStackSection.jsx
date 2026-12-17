import { useState } from "react";
import { ArrowUpRight, Check, Copy, Code2, Terminal } from "lucide-react";
import BounceCards from "./BounceCards.jsx";
import "./TechStackSection.css";

const categories = [
  {
    id: "languages", index: "01", name: "Languages", descriptor: "Programming & markup", headline: "The languages I work with.",
    summary: "A practical mix of languages used across my web applications, APIs, desktop software, automation scripts and database-backed projects.",
    projects: [
      { label: "Portfolio", href: "https://github.com/nmcosta5/3dportfolio" },
      { label: "Merci Player", href: "https://github.com/nmcosta5/Media-Player" },
      { label: "NexaControl" },
      { label: "HMIS" }
    ],
    skills: [
      { name: "JavaScript", role: "Web & application logic", detail: "Used for browser interfaces, Node.js services, interactive experiences and application behaviour." },
      { name: "TypeScript", role: "Typed application development", detail: "Used across React applications, 3D projects and the NexaControl desktop interface." },
      { name: "Rust", role: "Systems programming", detail: "Used for NexaControl's native desktop core and permission-controlled system integration." },
      { name: "Python", role: "Scripting & model tooling", detail: "Used for local model preparation and supporting AI workflows." },
      { name: "PHP", role: "Server-side web development", detail: "Used in the HMIS and Spend Wise PHP/MySQL projects." },
      { name: "SQL", role: "Relational data querying", detail: "Used with MySQL-backed inventory, authentication and management systems." },
      { name: "HTML5", role: "Semantic web structure", detail: "The document and interface structure for browser-based applications." },
      { name: "CSS3", role: "Layout & visual styling", detail: "Used for responsive layouts, component styling, transitions and custom visual systems." }
    ],
    snippetTitle: "A typed JavaScript example", snippetLanguage: "TS",
    snippet: [
      "type DeveloperStack = {",
      "  languages: string[];",
      "  focus: string;",
      "};",
      "",
      "const myStack: DeveloperStack = {",
      "  languages: [",
      "    "JavaScript", "TypeScript", "Rust",",
      "    "Python", "PHP", "SQL"",
      "  ],",
      "  focus: "Building useful software"",
      "};"
    ].join("\n")
  },
  {
    id: "frontend", index: "02", name: "Frontend & UI", descriptor: "Web interfaces & motion", headline: "Shape the experience.",
    summary: "Responsive interfaces, component-driven architecture and carefully composed motion across portfolio, productivity and web application projects.",
    projects: [
      { label: "Portfolio", href: "https://github.com/nmcosta5/3dportfolio" },
      { label: "Nexora", href: "https://nexora-07sj.onrender.com" },
      { label: "Merci Player", href: "https://github.com/nmcosta5/Media-Player" }
    ],
    skills: [
      { name: "React", role: "UI architecture", detail: "Build interfaces from reusable components, state and composable application views." },
      { name: "Vite", role: "Frontend tooling", detail: "Run fast development workflows and production builds for modern web projects." },
      { name: "Tailwind CSS", role: "Utility-first styling", detail: "Build consistent responsive layouts and component styling with utility classes." },
      { name: "Framer Motion", role: "Interface animation", detail: "Create transitions and scroll-linked motion in React interfaces." },
      { name: "GSAP", role: "Motion sequencing", detail: "Coordinate timelines and scroll-triggered animation sequences in the portfolio." },
      { name: "React Router", role: "Client-side routing", detail: "Structure multi-view React applications with route-based navigation." },
      { name: "Lucide React", role: "Interface iconography", detail: "Use consistent SVG icons across navigation, controls and product interfaces." }
    ],
    snippetTitle: "A reusable React component", snippetLanguage: "TSX",
    snippet: [
      "type ProjectCardProps = {",
      "  title: string;",
      "  technologies: string[];",
      "};",
      "",
      "export function ProjectCard({ title, technologies }: ProjectCardProps) {",
      "  return (",
      "    <article className="project-card">",
      "      <h3>{title}</h3>",
      "      <ul>{technologies.map((item) => <li key={item}>{item}</li>)}</ul>",
      "    </article>",
      "  );",
      "}"
    ].join("\n")
  },
  {
    id: "backend", index: "03", name: "Backend & Data", descriptor: "APIs, databases & services", headline: "Connect the whole product.",
    summary: "Server-side logic, data models, authentication and real-time services that make full-stack applications work beyond the interface.",
    projects: [
      { label: "Nexora", href: "https://nexora-07sj.onrender.com" },
      { label: "Backend API" },
      { label: "E-Duka" },
      { label: "SIMS Inventory" }
    ],
    skills: [
      { name: "Node.js", role: "JavaScript runtime", detail: "Build server-side tools, services and API applications in the JavaScript ecosystem." },
      { name: "Express.js", role: "HTTP server framework", detail: "Create API routes, middleware and server-side request workflows." },
      { name: "REST APIs", role: "Service integration", detail: "Build and consume structured endpoints between frontends and backend services." },
      { name: "MySQL", role: "Relational database", detail: "Model and query relational data for inventory, authentication and management systems." },
      { name: "MongoDB", role: "Document database", detail: "Use document-based data models in marketplace and sales management applications." },
      { name: "Firebase", role: "Application services", detail: "Integrate hosted data, authentication and application services in web projects." },
      { name: "Socket.IO", role: "Real-time communication", detail: "Support live messaging and event-driven communication between clients and servers." },
      { name: "JWT", role: "Authentication", detail: "Implement token-based authentication and protected API routes." }
    ],
    snippetTitle: "An Express API route", snippetLanguage: "JS",
    snippet: [
      "import express from "express";",
      "",
      "const app = express();",
      "app.use(express.json());",
      "",
      "app.get("/api/health", (_req, res) => {",
      "  res.json({",
      "    ok: true,",
      "    service: "portfolio-api"",
      "  });",
      "});",
      "",
      "app.listen(3000);"
    ].join("\n")
  },
  {
    id: "desktop", index: "04", name: "Desktop & Systems", descriptor: "Native apps & OS integration", headline: "Build beyond the browser.",
    summary: "Desktop applications that combine web interfaces with native capabilities, local media, device access and operating-system workflows.",
    projects: [
      { label: "NexaControl" },
      { label: "Merci Player", href: "https://github.com/nmcosta5/Media-Player" }
    ],
    skills: [
      { name: "Rust", role: "Native application core", detail: "Build the native core and safety-sensitive system workflows in NexaControl." },
      { name: "Tauri 2", role: "Desktop application shell", detail: "Connect a React interface to a native Rust desktop application." },
      { name: "Electron", role: "Desktop application runtime", detail: "Package React and web technologies into installable Windows desktop software." },
      { name: "WebView2", role: "Windows web runtime", detail: "Run web-based desktop interfaces inside the Windows application shell." },
      { name: "CPAL", role: "Audio device access", detail: "Work with native microphone capture and audio input in Rust desktop software." },
      { name: "Node.js", role: "Desktop tooling", detail: "Support desktop development workflows, scripts and application-side services." }
    ],
    snippetTitle: "A small Rust data type", snippetLanguage: "RUST",
    snippet: [
      "#[derive(Debug)]",
      "struct AppStatus {",
      "    ready: bool,",
      "}",
      "",
      "fn app_status() -> AppStatus {",
      "    AppStatus { ready: true }",
      "}",
      "",
      "fn main() {",
      "    println!(\"{:?}\", app_status());",
      "}"
    ].join("\n")
  },
  {
    id: "ai", index: "05", name: "3D, AI & Vision", descriptor: "Real-time graphics & applied AI", headline: "Make software respond to the world.",
    summary: "Interactive 3D scenes, physics-driven gameplay, computer vision and AI integrations—from browser experiments to offline-first desktop features.",
    projects: [
      { label: "Slingshot Game" },
      { label: "Slingshot Valley" },
      { label: "NexaControl" },
      { label: "Coster GPT" }
    ],
    skills: [
      { name: "Three.js", role: "3D rendering", detail: "Create real-time 3D scenes, materials, cameras and visual environments." },
      { name: "React Three Fiber", role: "React-based 3D", detail: "Build declarative 3D scenes inside React applications." },
      { name: "Rapier Physics", role: "3D physics engine", detail: "Add rigid-body dynamics, collisions and physics-driven game interactions." },
      { name: "Matter.js", role: "2D physics engine", detail: "Power browser games with rigid bodies, constraints and collision simulation." },
      { name: "MediaPipe", role: "Computer vision", detail: "Use pretrained hand and gesture recognition for camera-based interactions." },
      { name: "Google GenAI", role: "Generative AI integration", detail: "Connect generative AI capabilities to application features and workflows." },
      { name: "Ollama", role: "Local model runtime", detail: "Run and connect to local language models through a loopback service." },
      { name: "Hugging Face Transformers", role: "Pretrained model tooling", detail: "Work with pretrained models and local inference workflows." },
      { name: "sherpa-onnx", role: "Speech recognition runtime", detail: "Explore offline speech-recognition pipelines with ONNX-based models." },
      { name: "ONNX", role: "Machine-learning runtime format", detail: "Prepare and run interoperable machine-learning models in local workflows." }
    ],
    snippetTitle: "A local Ollama request", snippetLanguage: "JS",
    snippet: [
      "const response = await fetch(",
      "  \"http://127.0.0.1:11434/api/chat\",",
      "  {",
      "    method: \"POST\",",
      "    headers: { \"Content-Type\": \"application/json\" },",
      "    body: JSON.stringify({",
      "      model: \"qwen2.5-coder:7b\",",
      "      stream: false,",
      "      messages: [{ role: \"user\", content: \"Explain this function.\" }]",
      "    })",
      "  }",
      ");",
      "",
      "const result = await response.json();"
    ].join("\n")
  }
];

const toolbelt = ["Git", "GitHub", "npm", "pnpm", "VS Code", "Vercel", "Render"];

const cardImages = [
  {
    src: "https://images.unsplash.com/photo-1724152312974-d4d48b8b36fd?w=480&h=480&fit=crop",
    alt: "Frontend development workspace — React, TypeScript and web UI"
  },
  {
    src: "https://images.unsplash.com/photo-1762846818262-33c197852fa8?w=480&h=480&fit=crop",
    alt: "Backend and data systems technology"
  },
  {
    src: "https://images.unsplash.com/photo-1721407964262-f9864b562453?w=480&h=480&fit=crop",
    alt: "Desktop and systems development"
  },
  {
    src: "https://images.unsplash.com/photo-1776394254711-4a0d7345269a?w=480&h=480&fit=crop",
    alt: "Interactive 3D and game development"
  },
  {
    src: "https://images.unsplash.com/photo-1763440519433-5467759054fc?w=480&h=480&fit=crop",
    alt: "AI and automation technology"
  }
];

export default function TechStackSection() {
  const [activeCategory, setActiveCategory] = useState(0);
  const [activeSkillIndex, setActiveSkillIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const category = categories[activeCategory];
  const activeSkill = category.skills[activeSkillIndex] ?? category.skills[0];
  const snippetLines = category.snippet.split("\n").length;

  const selectCategory = index => {
    setActiveCategory(index);
    setActiveSkillIndex(0);
    setCopied(false);
  };

  const copyExample = async () => {
    try {
      await navigator.clipboard.writeText(category.snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="merci-tech-section" id="tech-stack" aria-labelledby="merci-tech-title">
      <div className="merci-tech-orbit merci-tech-orbit--one" aria-hidden="true" />
      <div className="merci-tech-orbit merci-tech-orbit--two" aria-hidden="true" />
      <div className="merci-tech-inner">
        <header className="merci-tech-heading">
          <div>
            <p className="merci-tech-kicker">TECHNICAL TOOLKIT / LANGUAGES & SKILLS</p>
            <h2 id="merci-tech-title">The stack behind <span>the work.</span></h2>
          </div>
          <p className="merci-tech-intro">Languages, frameworks and systems I have used across my own web, desktop, AI and game-development projects.</p>
        </header>

        <div className="merci-tech-layout">
          <div className="merci-tech-visual-column">
            <div className="merci-tech-visual-label">
              <span>INTERACTIVE TECHNOLOGY CARDS</span>
              <span>HOVER / SELECT</span>
            </div>
            <div className="merci-tech-bounce-stage">
              <BounceCards
                images={cardImages}
                containerWidth="100%"
                containerHeight={330}
                cardSize={190}
                spread={68}
                rotation={10}
                arc={0}
                pushDistance={145}
                hoverScale={1.07}
                bounciness={0.62}
                animationDelay={0.25}
                animationStagger={0.075}
                borderWidth={3}
                borderColor="#d8e8f2"
                radius={22}
                shadow
                enableHover
                onCardClick={selectCategory}
              />
            </div>
            <div className="merci-tech-card-selector" role="group" aria-label="Choose a technology group">
              {categories.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={index === activeCategory ? "is-active" : ""}
                  onClick={() => selectCategory(index)}
                  aria-pressed={index === activeCategory}
                >
                  <span>{item.index}</span>{item.name}
                </button>
              ))}
            </div>
            <p className="merci-tech-visual-footnote">Select a card to explore the languages and technologies used across that part of my work.</p>
          </div>

          <div className="merci-tech-workspace">
            <div className="merci-tech-category">
              <div className="merci-tech-category-top">
                <span>{category.index} / {category.descriptor.toUpperCase()}</span>
                <span className="merci-tech-live"><i /> ACTIVE STACK</span>
              </div>
              <h3>{category.headline}</h3>
              <p>{category.summary}</p>
              <div className="merci-tech-projects">
                <span>PROJECT CONTEXT</span>
                {category.projects.map(project => (
                  project.href ? (
                    <a key={project.label} href={project.href} target="_blank" rel="noreferrer">
                      {project.label}<ArrowUpRight size={12} />
                    </a>
                  ) : (
                    <span key={project.label} className="merci-tech-project-tag">{project.label}</span>
                  )
                ))}
              </div>
            </div>

            <div className="merci-tech-skills">
              <div className="merci-tech-section-label">
                <span>SKILL EXPLORER</span>
                <span>{String(category.skills.length).padStart(2, "0")} TECHNOLOGIES</span>
              </div>
              <div className="merci-tech-skill-grid">
                {category.skills.map((skill, index) => (
                  <button
                    key={skill.name}
                    type="button"
                    className={index === activeSkillIndex ? "is-selected" : ""}
                    onClick={() => { setActiveSkillIndex(index); setCopied(false); }}
                    aria-pressed={index === activeSkillIndex}
                  >
                    {skill.name}
                  </button>
                ))}
              </div>
              <div className="merci-tech-skill-focus" aria-live="polite">
                <div>
                  <span>{activeSkill.role}</span>
                  <h4>{activeSkill.name}</h4>
                </div>
                <p>{activeSkill.detail}</p>
              </div>
            </div>

            <div className="merci-tech-playground">
              <div className="merci-tech-playground-head">
                <div>
                  <span><Terminal size={13} /> SKILLS PLAYGROUND</span>
                  <h4>{category.snippetTitle}</h4>
                </div>
                <button type="button" onClick={copyExample} aria-label="Copy code example">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "COPIED" : "COPY"}
                </button>
              </div>
              <div className="merci-tech-code-meta">
                <span><Code2 size={12} /> {category.snippetLanguage}</span>
                <span>{String(snippetLines).padStart(2, "0")} LINES</span>
              </div>
              <pre><code>{category.snippet}</code></pre>
              <p className="merci-tech-playground-note">A small code example showing a pattern from this part of my stack.</p>
            </div>
          </div>
        </div>

        <footer className="merci-tech-toolbelt">
          <span>DAILY TOOLBELT</span>
          <div>{toolbelt.map(tool => <b key={tool}>{tool}</b>)}</div>
        </footer>
      </div>
    </section>
  );
}
