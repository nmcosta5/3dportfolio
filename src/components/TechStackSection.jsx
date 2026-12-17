import { useState } from "react";
import { ArrowUpRight, Check, Copy, Code2, Terminal } from "lucide-react";
import BounceCards from "./BounceCards.jsx";
import "./TechStackSection.css";

const categories = [
  {
    id: "frontend", index: "01", name: "Frontend", descriptor: "Interfaces & experience", headline: "Build the experience.",
    summary: "Component-driven interfaces, thoughtful motion and responsive product experiences. This is where I turn product ideas into clear, usable screens.",
    projects: [
      { label: "Nexora", href: "https://github.com/nmcosta5/Nexora" },
      { label: "Agasobanuye Free", href: "https://github.com/nmcosta5/Agsobanuye-New" },
      { label: "Portfolio", href: "https://github.com/nmcosta5/3dportfolio" }
    ],
    skills: [
      { name: "React", role: "UI architecture", detail: "Build reusable interfaces with component composition, state and clear UI boundaries." },
      { name: "TypeScript", role: "Typed application code", detail: "Model props, data and application state with types that make changes safer." },
      { name: "JavaScript", role: "Application logic", detail: "Power interactions, browser APIs, asynchronous workflows and client-side behaviour." },
      { name: "HTML5", role: "Semantic structure", detail: "Give interfaces meaningful structure and accessible content." },
      { name: "CSS3", role: "Visual systems", detail: "Create responsive layouts, motion, visual hierarchy and custom component styling." },
      { name: "Tailwind CSS", role: "Utility styling", detail: "Compose consistent responsive interfaces with a utility-first styling workflow." },
      { name: "Vite", role: "Frontend tooling", detail: "Run fast development workflows and production builds for modern web projects." },
      { name: "Motion", role: "Interface animation", detail: "Add controlled transitions and feedback to interactive UI experiences." }
    ],
    snippetTitle: "A typed React component", snippetLanguage: "TSX",
    snippet: [
      "type ProjectCardProps = {",
      "  title: string;",
      "  technologies: string[];",
      "};",
      "",
      "export function ProjectCard({ title, technologies }: ProjectCardProps) {",
      "  return (",
      "    <article className=\"project-card\">",
      "      <h3>{title}</h3>",
      "      <ul>{technologies.map((item) => <li key={item}>{item}</li>)}</ul>",
      "    </article>",
      "  );",
      "}"
    ].join("\n")
  },
  {
    id: "backend", index: "02", name: "Backend & Data", descriptor: "Services, APIs & storage", headline: "Make products work.",
    summary: "The service layer behind real interfaces: API routes, application data, authentication and integrations that connect features end to end.",
    projects: [
      { label: "Nexora", href: "https://github.com/nmcosta5/Nexora" },
      { label: "Coster GPT", href: "https://github.com/nmcosta5/Coster-GPT" },
      { label: "Cooperative system", href: "https://github.com/nmcosta5/Cooperative-Management-System" }
    ],
    skills: [
      { name: "Node.js", role: "JavaScript runtime", detail: "Build server-side tools and application services with the JavaScript ecosystem." },
      { name: "Express", role: "HTTP services", detail: "Create API routes, middleware and server-side request workflows." },
      { name: "REST APIs", role: "Service integration", detail: "Design predictable endpoints and connect frontends with external services." },
      { name: "Firebase", role: "Application backend", detail: "Work with hosted data, authentication and application services in product builds." },
      { name: "MySQL", role: "Relational data", detail: "Structure relational records and work with SQL-backed application data." },
      { name: "MongoDB", role: "Document data", detail: "Model flexible document-oriented data for application features." },
      { name: "Supabase", role: "Backend platform", detail: "Use a Postgres-based platform and integrated backend services for web products." }
    ],
    snippetTitle: "An Express health route", snippetLanguage: "JS",
    snippet: [
      "import express from \"express\";",
      "",
      "const app = express();",
      "",
      "app.get(\"/api/health\", (_req, res) => {",
      "  res.json({",
      "    ok: true,",
      "    service: \"portfolio-api\"",
      "  });",
      "});",
      "",
      "app.listen(3000);"
    ].join("\n")
  },
  {
    id: "desktop", index: "03", name: "Desktop & Systems", descriptor: "Native apps & system work", headline: "Go beyond the browser.",
    summary: "Desktop software that connects modern interfaces with native capabilities, local files and operating-system workflows.",
    projects: [
      { label: "NexaControl", href: "https://github.com/nmcosta5/Nexa-Control" },
      { label: "Merci Player", href: "https://github.com/nmcosta5/Media-Player" }
    ],
    skills: [
      { name: "Rust", role: "Systems programming", detail: "Use a memory-safe systems language for native logic and security-sensitive operations." },
      { name: "Tauri 2", role: "Native desktop shell", detail: "Connect a web UI to a lightweight native desktop application." },
      { name: "Electron", role: "Cross-platform desktop", detail: "Package web technologies into installable desktop applications." },
      { name: "Python", role: "Scripting & tooling", detail: "Use Python for supporting scripts, model preparation and developer automation." },
      { name: "Windows integration", role: "Operating-system workflows", detail: "Explore desktop capabilities such as input control, devices and local application workflows." }
    ],
    snippetTitle: "A small Rust function", snippetLanguage: "RUST",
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
    id: "interactive", index: "04", name: "3D & Interactive", descriptor: "Real-time visuals & physics", headline: "Make interaction tangible.",
    summary: "Real-time 3D scenes, physics-driven gameplay and camera-based interaction across browser experiences and experimental projects.",
    projects: [
      { label: "Slingshot Game", href: "https://github.com/nmcosta5/slingshotgame" },
      { label: "Slingshot New", href: "https://github.com/nmcosta5/slingshotnew" },
      { label: "Hill Climb Game", href: "https://github.com/nmcosta5/2d-hill-climb-game" }
    ],
    skills: [
      { name: "Three.js", role: "3D rendering", detail: "Create interactive 3D scenes, materials, cameras and visual environments." },
      { name: "React Three Fiber", role: "React-based 3D", detail: "Build declarative 3D scenes that fit naturally into React applications." },
      { name: "Rapier Physics", role: "3D physics", detail: "Add rigid-body dynamics, collisions and physics-driven interactions." },
      { name: "MediaPipe", role: "Vision & tracking", detail: "Use pretrained vision tasks for gesture and hand-tracking interactions." },
      { name: "Matter.js", role: "2D physics", detail: "Power physics-based browser games with bodies, constraints and collisions." },
      { name: "Godot", role: "Game development", detail: "Explore game scenes, input systems and gameplay logic with the Godot engine." },
      { name: "GSAP", role: "Motion sequencing", detail: "Coordinate timelines and scroll-linked animation sequences." }
    ],
    snippetTitle: "A Matter.js physics world", snippetLanguage: "JS",
    snippet: [
      "import { Engine, Bodies, Composite } from \"matter-js\";",
      "",
      "const engine = Engine.create();",
      "const ground = Bodies.rectangle(",
      "  400, 390, 800, 20, { isStatic: true }",
      ");",
      "",
      "Composite.add(engine.world, ground);",
      "Engine.update(engine, 1000 / 60);"
    ].join("\n")
  },
  {
    id: "ai", index: "05", name: "AI & Automation", descriptor: "Applied AI & local models", headline: "Build smarter workflows.",
    summary: "AI integrations and offline-first experiments—from model-powered product features to local inference, speech and computer vision.",
    projects: [
      { label: "NexaControl", href: "https://github.com/nmcosta5/Nexa-Control" },
      { label: "Nexora", href: "https://github.com/nmcosta5/Nexora" },
      { label: "Coster GPT", href: "https://github.com/nmcosta5/Coster-GPT" }
    ],
    skills: [
      { name: "Google GenAI", role: "Generative AI APIs", detail: "Integrate generative model capabilities into product workflows and application features." },
      { name: "Hugging Face Transformers", role: "Model tooling", detail: "Work with pretrained models and on-device inference pipelines." },
      { name: "Ollama", role: "Local model runtime", detail: "Run and connect to local language models through a loopback service." },
      { name: "sherpa-onnx", role: "Speech inference", detail: "Explore local speech recognition pipelines with ONNX-based runtimes." },
      { name: "ONNX", role: "Model runtime format", detail: "Prepare and run interoperable machine-learning models in local workflows." },
      { name: "MediaPipe", role: "On-device vision", detail: "Use hand and gesture recognition to connect camera input with application interactions." },
      { name: "Automation", role: "Workflow design", detail: "Connect tools and repeatable workflows while keeping permissions and user control explicit." }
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

function escapeSvg(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  })[char]);
}

function makeCardImage(category, index) {
  const accents = ["#8cc8e8", "#a4b9d2", "#b2c7d5", "#9eabd8", "#a9c5e4"];
  const accent = accents[index % accents.length];
  const tags = category.skills.slice(0, 4).map(skill => skill.name).join("  /  ");
  const titleSize = category.name.length > 17 ? 38 : 46;
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="0 0 520 520">',
    '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#152432"/><stop offset=".56" stop-color="#0b141d"/><stop offset="1" stop-color="#05090e"/></linearGradient>',
    '<radialGradient id="glow"><stop offset="0" stop-color="' + accent + '" stop-opacity=".3"/><stop offset="1" stop-color="' + accent + '" stop-opacity="0"/></radialGradient>',
    '<pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#c9deed" stroke-opacity=".09" stroke-width="1"/></pattern></defs>',
    '<rect width="520" height="520" rx="30" fill="url(#bg)"/><rect width="520" height="520" rx="30" fill="url(#grid)"/>',
    '<circle cx="392" cy="155" r="210" fill="url(#glow)"/>',
    '<path d="M36 384C146 310 258 440 484 316" stroke="' + accent + '" stroke-opacity=".32" stroke-width="2" fill="none"/>',
    '<path d="M36 400C146 326 258 456 484 332" stroke="' + accent + '" stroke-opacity=".12" stroke-width="1" fill="none"/>',
    '<rect x="34" y="34" width="58" height="4" rx="2" fill="' + accent + '"/>',
    '<text x="34" y="68" fill="#d6e4ed" fill-opacity=".62" font-family="Arial,sans-serif" font-size="16" letter-spacing="4">STACK / ' + category.index + '</text>',
    '<text x="34" y="180" fill="#f5f8fa" font-family="Arial,sans-serif" font-size="' + titleSize + '" font-weight="700" letter-spacing="-1.5">' + escapeSvg(category.name.toUpperCase()) + '</text>',
    '<text x="36" y="222" fill="' + accent + '" font-family="Arial,sans-serif" font-size="16" letter-spacing="2">' + escapeSvg(category.descriptor.toUpperCase()) + '</text>',
    '<path d="M36 260H484" stroke="#d8e6ef" stroke-opacity=".19"/>',
    '<text x="36" y="308" fill="#f0f5f8" font-family="Arial,sans-serif" font-size="19">' + escapeSvg(category.headline) + '</text>',
    '<text x="36" y="390" fill="#c4d1da" fill-opacity=".82" font-family="Arial,sans-serif" font-size="16">' + escapeSvg(tags) + '</text>',
    '<text x="36" y="470" fill="#d5e2ea" fill-opacity=".42" font-family="Arial,sans-serif" font-size="13" letter-spacing="3">NZABANA MERCI / 2026</text>',
    '<circle cx="470" cy="56" r="8" fill="' + accent + '" fill-opacity=".8"/>',
    '</svg>'
  ].join("");
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const cardImages = categories.map((category, index) => ({
  src: makeCardImage(category, index),
  alt: category.name + " technology stack card"
}));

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
            <p className="merci-tech-kicker">THE TOOLBOX / BUILT THROUGH PROJECTS</p>
            <h2 id="merci-tech-title">The stack behind <span>the work.</span></h2>
          </div>
          <p className="merci-tech-intro">A practical toolkit shaped by the products, experiments and systems I build—not just a list of logos.</p>
        </header>

        <div className="merci-tech-layout">
          <div className="merci-tech-visual-column">
            <div className="merci-tech-visual-label">
              <span>INTERACTIVE STACK CARDS</span>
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
            <p className="merci-tech-visual-footnote">Select any card to explore the technologies I use in that area.</p>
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
                  <a key={project.label} href={project.href} target="_blank" rel="noreferrer">
                    {project.label}<ArrowUpRight size={12} />
                  </a>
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
