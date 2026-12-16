import { useEffect, useMemo, useRef, useState } from "react";
import ParticleText from "./components/ParticleText";
import GlassSurface from "./components/GlassSurface";
import Lanyard from "./components/Lanyard";
import { ArrowUpRight, ArrowUp, Sparkles, Github, Globe2, MessageCircle, ChevronRight, Sun, Moon, Download, RotateCcw, Copy, Check, UserRound, FolderKanban, Code2, Gamepad2, Send } from "lucide-react";

type Section = "Me" | "Projects" | "Skills" | "Fun" | "Contact";
type Message = { question: string; answer: string };

function renderInlineMarkdown(value: string, prefix: string): React.ReactNode[] {
  const pattern = /(!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\))|(\[([^\]]+)\]\((https?:\/\/[^)\s]+)\))|(\x60[^\x60\n]+\x60)|(\*\*[^*\n]+\*\*)|(\*(?!\*)[^*\n]+\*(?!\*))|(~~[^~\n]+~~)|(https?:\/\/[^\s<]+)/g;
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(value))) {
    if (match.index > last) nodes.push(value.slice(last, match.index));
    const token = match[0];
    if (match[1]) {
      nodes.push(<span className="answer-inline-image" key={prefix + match.index}><a href={match[3]} target="_blank" rel="noreferrer"><img src={match[3]} alt={match[2] || "Shared image"} loading="lazy" referrerPolicy="no-referrer"/></a></span>);
    } else if (match[4]) {
      nodes.push(<a className="answer-link-button" key={prefix + match.index} href={match[6]} target="_blank" rel="noreferrer"><span>{match[5]}</span><ArrowUpRight size={14}/></a>);
    } else if (token.startsWith(String.fromCharCode(96))) {
      nodes.push(<code className="answer-inline-code" key={prefix + match.index}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("**")) {
      nodes.push(<strong className="answer-strong" key={prefix + match.index}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*")) {
      nodes.push(<em className="answer-em" key={prefix + match.index}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith("~~")) {
      nodes.push(<del key={prefix + match.index}>{token.slice(2, -2)}</del>);
    } else {
      const cleanUrl = token.replace(/[),.!?]+$/, "");
      const trailing = token.slice(cleanUrl.length);
      nodes.push(<a className="answer-plain-link" key={prefix + match.index} href={cleanUrl} target="_blank" rel="noreferrer">{cleanUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>);
      if (trailing) nodes.push(trailing);
    }
    last = pattern.lastIndex;
  }
  if (last < value.length) nodes.push(value.slice(last));
  return nodes;
}

function AnswerBody({ text }: { text: string }) {
  const lines = text.replace(/\\\*/g, "*").replace(/\r\n?/g, "\n").trim().split("\n");
  const blocks: React.ReactNode[] = [];
  const fence = String.fromCharCode(96).repeat(3);
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index++; continue; }

    if (line.startsWith(fence)) {
      const language = line.slice(3).trim() || "CODE";
      index++;
      const codeLines: string[] = [];
      while (index < lines.length && !lines[index].startsWith(fence)) { codeLines.push(lines[index]); index++; }
      if (index < lines.length) index++;
      blocks.push(<div className="answer-code-block" key={"code-" + index}><div className="answer-code-label"><span/>{language.toUpperCase()}</div><pre><code>{codeLines.join("\n")}</code></pre></div>);
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const content = renderInlineMarkdown(heading[2], "heading-" + index);
      const level = heading[1].length;
      if (level <= 2) blocks.push(<h2 className="answer-heading" key={"heading-" + index}>{content}</h2>);
      else blocks.push(<h3 className="answer-subheading" key={"heading-" + index}>{content}</h3>);
      index++;
      continue;
    }

    if (/^(?:---+|\*\*\*+|___+)\s*$/.test(line)) {
      blocks.push(<hr className="answer-divider" key={"rule-" + index}/>);
      index++;
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) { quote.push(lines[index].replace(/^\s*>\s?/, "")); index++; }
      blocks.push(<blockquote className="answer-blockquote" key={"quote-" + index}><p>{renderInlineMarkdown(quote.join(" "), "quote-" + index)}</p></blockquote>);
      continue;
    }

    const listStart = line.match(/^\s*([-*+]|\d+[.)])\s+(.+)$/);
    if (listStart) {
      const ordered = /^\d/.test(listStart[1]);
      const items: string[] = [];
      while (index < lines.length) {
        const item = lines[index].match(/^\s*([-*+]|\d+[.)])\s+(.+)$/);
        if (!item || /^\d/.test(item[1]) !== ordered) break;
        items.push(item[2]);
        index++;
      }
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(<ListTag className="answer-list" key={"list-" + index}>{items.map((item, itemIndex) => <li key={itemIndex}>{renderInlineMarkdown(item, "list-" + index + "-" + itemIndex)}</li>)}</ListTag>);
      continue;
    }

    if (index + 1 < lines.length && line.includes("|") && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[index + 1])) {
      const cells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(cell => cell.trim());
      const headers = cells(line);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) { rows.push(cells(lines[index])); index++; }
      blocks.push(<div className="answer-table-wrap" key={"table-" + index}><table className="answer-table"><thead><tr>{headers.map((cell, i) => <th key={i}>{renderInlineMarkdown(cell, "th-" + i)}</th>)}</tr></thead><tbody>{rows.map((row, r) => <tr key={r}>{headers.map((_, c) => <td key={c}>{renderInlineMarkdown(row[c] || "—", "td-" + r + "-" + c)}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }

    const paragraph: string[] = [line];
    index++;
    while (index < lines.length && lines[index].trim() &&
      !lines[index].startsWith(fence) &&
      !/^#{1,4}\s+/.test(lines[index]) &&
      !/^(?:---+|\*\*\*+|___+)\s*$/.test(lines[index]) &&
      !/^\s*>/.test(lines[index]) &&
      !/^\s*(?:[-*+]|\d+[.)])\s+/.test(lines[index])) {
      paragraph.push(lines[index]);
      index++;
    }
    const imageOnly = paragraph.length === 1 && paragraph[0].match(/^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/);
    if (imageOnly) blocks.push(<figure className="answer-image" key={"image-" + index}><a href={imageOnly[2]} target="_blank" rel="noreferrer"><img src={imageOnly[2]} alt={imageOnly[1] || "Shared image"} loading="lazy" referrerPolicy="no-referrer"/></a>{imageOnly[1] && <figcaption>{imageOnly[1]}</figcaption>}</figure>);
    else blocks.push(<p key={"paragraph-" + index}>{renderInlineMarkdown(paragraph.join(" "), "paragraph-" + index)}</p>);
  }

  return <div className="answer-copy">{blocks}</div>;
}

type AssistantResponseProps = {
  avatar: string;
  children: React.ReactNode;
  streaming?: boolean;
  copied?: boolean;
  onCopy?: () => void;
};

function AssistantResponse({ avatar, children, streaming = false, copied = false, onCopy }: AssistantResponseProps) {
  return <article className={streaming ? "assistant-response is-streaming" : "assistant-response"} aria-live={streaming ? "polite" : undefined}>
    <header className="assistant-response-header">
      <div className="assistant-response-avatar"><img src={avatar} alt=""/></div>
      <div className="assistant-response-identity"><strong>Merci’s AI assistant</strong><span>PERSONAL PORTFOLIO ASSISTANT</span></div>
      <div className="assistant-response-tools">
        <span className={streaming ? "response-status is-streaming" : "response-status"}><i/>{streaming ? "WRITING" : "ANSWER"}</span>
        {!streaming && onCopy && <button type="button" className="response-copy-button" onClick={onCopy} aria-label={copied ? "Response copied" : "Copy response"} title={copied ? "Copied" : "Copy response"}>{copied ? <Check size={14}/> : <Copy size={14}/>}<span>{copied ? "Copied" : "Copy"}</span></button>}
      </div>
    </header>
    <div className="assistant-response-content">{children}</div>
    {streaming && <div className="assistant-response-footer"><span className="response-writing-dots"><i/><i/><i/></span>Generating a response</div>}
  </article>;
}

function isPersonalQuestion(question: string) {
  return /(?:about yourself|about you|about merci|about nzabana|who are you|who is merci|who is nzabana|introduce yourself|your (?:bio|biography|profile|background|story|education|interests)|tell me about (?:yourself|you|merci|nzabana)|where are you from|what (?:are you )?studying|what do you study|which college|where do you study|rp tumba|rwanda polytechnic|show (?:me )?(?:your )?(?:photo|picture)|your photo)/i.test(question);
}

function ProfileAnswer() {
  return <div className="profile-answer">
    <div className="profile-lanyard-frame">
      <div className="profile-lanyard-label"><i/> THE PERSON BEHIND THE CODE</div>
      <Lanyard
        frontImage="/IMG-20250726-WA0034.jpg"
        backImage="/profile-card-back.svg"
        cardColor="#f8faf8"
        finish="glossy"
        cornerRadius={0.28}
        size={0.58}
        strapColor="#263b32"
        metal="silver"
        gravity={1}
        damping={0.58}
        elasticity={0.48}
        breeze={0.12}
        interactive
        intro
      />
      <div className="profile-lanyard-hint">DRAG TO MOVE <span>·</span> TAP TO FLIP</div>
    </div>
    <div className="profile-copy">
      <div className="profile-eyebrow"><span/> A LITTLE ABOUT ME</div>
      <div className="profile-greeting">Hey <span>👋</span></div>
      <h2>Nzabana Merci</h2>
      <p className="profile-meta">Software Developer <i/> Rwanda</p>
      <div className="profile-bio">
        <p>I am a software developer from <strong>Rwanda</strong>. I graduated from <strong>Giheke TSS in 2026</strong> in Software Development and have since started studying IT at <strong>RP Tumba College</strong>. I enjoy turning ideas into practical digital experiences, solving problems, and creating things people can actually use.</p>
        <p>My main focus is <strong>full-stack web development</strong>, especially React, TypeScript, JavaScript, and Node.js. I also explore APIs, databases, and modern tools while sharpening my craft through hands-on projects.</p>
      </div>
      <div className="profile-facts">
        <div><span>EDUCATION</span><strong>Software Development</strong><small>Giheke TSS · 2026 graduate</small></div>
        <div><span>CURRENT STUDY</span><strong>Information Technology</strong><small>RP Tumba College</small></div>
        <div><span>FOCUS</span><strong>Full-stack web</strong><small>Building useful products</small></div>
        <div><span>PERSONALITY</span><strong>Curious &amp; disciplined</strong><small>Always learning</small></div>
      </div>
      <div className="profile-tags">
        <span>React &amp; TypeScript</span>
        <span>Node.js</span>
        <span>APIs &amp; Databases</span>
        <span>Gaming &amp; Technology</span>
      </div>
    </div>
  </div>;
}

const sections: Section[] = ["Me", "Projects", "Skills", "Fun", "Contact"];
const profile = { name: "Nzabana Merci", github: "https://github.com/nmcosta5", website: "https://nzabana.vercel.app/", whatsapp: "250794041759", whatsappLink: "https://wa.me/250794041759?text=Hello%20Merci%2C%20I%20visited%20your%20portfolio%20and%20would%20like%20to%20connect." };
const content: Record<Section, { prompt: string; intro: string; suggestions: string[] }> = {
  Me: { prompt: "Ask me anything about Merci…", intro: "I am Merci — a software developer from Rwanda. I graduated from Giheke TSS in 2026 and have started studying IT at RP Tumba College. I focus on building practical full-stack web experiences and keep learning by shipping projects and solving real problems.", suggestions: ["Tell me about yourself", "Where are you from?", "What do you build?"] },
  Projects: { prompt: "Ask about my projects…", intro: "I build practical web experiences while learning full-stack development. Ask me about Agasobanuye Free, Sonora Lemon, Spend Wise, and other projects to explore the goals, technologies, and decisions behind them.", suggestions: ["Show me your best projects", "What did you build with React?", "Tell me about Agasobanuye Free"] },
  Skills: { prompt: "Ask about my technical skills…", intro: "My current toolkit includes JavaScript, TypeScript, React, HTML, CSS, Node.js, REST APIs, Supabase, MySQL, MongoDB, Git and GitHub. I keep strengthening these skills through coursework and hands-on projects.", suggestions: ["What are your strongest skills?", "Do you know React?", "What are you learning now?"] },
  Fun: { prompt: "Ask me something fun…", intro: "Outside the code, I'm a curious learner who enjoys gaming, exploring technology, experimenting with ideas and finding better ways to build things.", suggestions: ["What do you do for fun?", "Are you a gamer?", "What inspires you?"] },
  Contact: { prompt: "Ask how to get in touch…", intro: "Have a project in mind, want to collaborate, or just want to say hello? Send me a message on WhatsApp for a direct conversation, or connect through GitHub.", suggestions: ["Message me on WhatsApp", "Can we collaborate?", "Show me your GitHub"] }
};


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
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [answerCopied, setAnswerCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [streamingAnswer, setStreamingAnswer] = useState("");
  const [activeQuestion, setActiveQuestion] = useState("");
  const [modelStatus, setModelStatus] = useState("GROQ AI · API KEY SETUP REQUIRED");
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
  const current = content[active];
  const displayed = useMemo(() => messages.length ? messages[messages.length - 1] : null, [messages]);
  const showPersonalProfile = active === "Me" && isPersonalQuestion(loading ? activeQuestion : (displayed?.question || ""));
  const responseStartRef = useRef<HTMLDivElement>(null);
  const lastAutoScrollRef = useRef("");
  useEffect(() => {
    const responseReady = (loading && streamingAnswer.length > 0) || (!loading && Boolean(displayed));
    if (!responseReady) return;
    const responseKey = activeQuestion || displayed?.question || "";
    if (!responseKey || lastAutoScrollRef.current === responseKey) return;
    lastAutoScrollRef.current = responseKey;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      responseStartRef.current?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  }, [loading, streamingAnswer, displayed?.question, activeQuestion]);
  const copyGithub = async () => { try { await navigator.clipboard.writeText(profile.github); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { window.open(profile.github, "_blank", "noopener,noreferrer"); } };
  const copyAnswer = async (value: string) => { try { await navigator.clipboard.writeText(value); setAnswerCopied(true); window.setTimeout(() => setAnswerCopied(false), 1800); } catch { setAnswerCopied(false); } };
  const nextChallenge = () => { const prompts = ["Create a simple tool that makes studying more organized.", "Design a useful digital service for a small Rwandan business.", "Build a mini game using only HTML, CSS and JavaScript.", "Create a dashboard that turns confusing data into clear insights.", "Make a lightweight app that works well on slow internet."]; setChallenge(current => { const options = prompts.filter(item => item !== current); return options[Math.floor(Math.random() * options.length)]; }); };
  const ask = async (value = question, freshConversation = false) => {
    const clean = value.trim();
    if (!clean || loading) return;
    setQuestion("");
    setActiveQuestion(clean);
    setLoading(true);
    setStreamingAnswer("");
    setModelStatus("CONNECTING TO GROQ AI…");
    let answerSoFar = "";
    try {
      const history = freshConversation ? [] : messages.slice(-6).flatMap(item => [
        { role: "user", content: item.question },
        { role: "assistant", content: item.answer }
      ]);
      const response = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify({ messages: [...history, { role: "user", content: clean }] })
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "The Groq AI service is temporarily unavailable.");
      }
      if (!response.body) throw new Error("Your browser could not open the live response stream.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const consumeEvent = (block: string) => {
        let eventName = "message";
        const dataLines: string[] = [];
        for (const line of block.split(/\r?\n/)) {
          if (line.startsWith("event:")) eventName = line.slice(6).trim();
          if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
        }
        if (!dataLines.length) return;
        const payload = JSON.parse(dataLines.join("\n"));
        if (eventName === "delta" && typeof payload.text === "string") {
          answerSoFar += payload.text;
          setStreamingAnswer(answerSoFar);
        } else if (eventName === "replace" && typeof payload.text === "string") {
          answerSoFar = payload.text;
          setStreamingAnswer(answerSoFar);
        } else if (eventName === "error") {
          throw new Error(payload.message || "The Groq AI stream was interrupted.");
        }
      };
      let finished = false;
      while (!finished) {
        const chunk = await reader.read();
        finished = chunk.done;
        if (chunk.value) buffer += decoder.decode(chunk.value, { stream: !finished });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() || "";
        for (const block of blocks) consumeEvent(block);
        if (finished && buffer.trim()) consumeEvent(buffer);
      }
      const answer = answerSoFar.trim();
      if (!answer) throw new Error("The AI returned an empty response. Please try again.");
      setMessages(prev => [...(freshConversation ? [] : prev), { question: clean, answer }]);
      setStreamingAnswer("");
      setModelStatus("GROQ AI READY");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Groq AI could not respond.";
      setMessages(prev => [...(freshConversation ? [] : prev), { question: clean, answer: "I couldn't get a response from Groq AI. " + message }]);
      setStreamingAnswer("");
      setModelStatus("GROQ AI UNAVAILABLE · PLEASE TRY AGAIN");
    } finally {
      setLoading(false);
    }
  };
  return <main className="app-shell app-ready">
    <FluidCanvas />
    <header className="topbar">
      <div className="topbar-actions"><button className="theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}>{theme === "light" ? <Moon size={16}/> : <Sun size={16}/>}</button><a className="about-mark" href={profile.github} target="_blank" rel="noreferrer" aria-label="Open GitHub profile"><Github size={19} strokeWidth={1.8}/></a></div>
    </header>
    <section className={"main-stage main-stage-" + active.toLowerCase()}>
      {active !== "Projects" && <div className={"hero hero-" + active.toLowerCase()}>
        <div className="availability"><span className="availability-dot"/> AVAILABLE FOR COLLABORATION</div>
        <h1 className="hero-title"><img className="hero-brand-mark" src="/Monochrome%20Geometric%20NM%20Crest%20(1).png" alt="" loading="eager"/><span className="hero-particle-text"><ParticleText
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
        /></span><span className="wave">👋</span></h1>
        <p className="role-title"><span className="hero-role-particle"><ParticleText text="Full Stack Developer" particleSize={1.45} density={5} color="var(--hero-role-base)" highlightColor="var(--hero-particle-highlight)" highlightMode="motion" shape="circle" intro="gather" scatter={80} gatherDuration={1250} stagger={240} clickBurst={false} pointerRepel={18} repelRadius={75} idleDrift={0.18} trigger="mount" fontSize="clamp(0.95rem, 2vw, 1.15rem)" fontWeight={500} fontFamily="DM Sans, sans-serif" glow /></span></p>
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
            size={0.64}
            anchor="center"
            strapLength={0.38}
            strapColor="#263b32"
            strapWidth={0.58}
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
        <p className="hero-caption"><span className="hero-caption-particle"><ParticleText text="A curious developer from Rwanda, building thoughtful things for the web." particleSize={1.05} density={6} color="var(--hero-caption-base)" highlightColor="var(--hero-particle-highlight)" highlightMode="motion" shape="circle" intro="gather" scatter={42} gatherDuration={1150} stagger={160} clickBurst={false} pointerRepel={12} repelRadius={58} idleDrift={0.12} trigger="mount" fontSize="12px" fontWeight={400} fontFamily="DM Sans, sans-serif" glow={false} /></span></p>
        <a className="cv-download" href="/Nzabana-Merci-CV.pdf" download="Nzabana-Merci-CV.pdf"><Download size={14}/> Download CV <span>PDF</span></a>
        {githubStats && <div className="profile-stats"><span><b>{githubStats.repos}</b> PUBLIC REPOSITORIES</span><i/> <span><b>{githubStats.followers}</b> FOLLOWERS</span></div>}
      </div>}
      {active === "Projects" && <ProjectShowcase />}
      {active !== "Projects" && <div className="conversation" aria-live="polite">
        <div className="conversation-heading"><span className="sparkle"><Sparkles size={14}/></span><span>{active === "Me" ? "A LITTLE INTRODUCTION" : "LET'S TALK " + active.toUpperCase()}</span><i/></div>
        {active === "Skills" && <section className="interactive-skills">
          <div className="skills-showcase-heading">
            <span>MY TOOLKIT</span>
            <h2>Skills &amp; Expertise</h2>
            <p>The technologies and tools I use to turn ideas into working products.</p>
          </div>
          <div className="skill-groups">
            {[
              {name:"Frontend Development",items:["React","TypeScript","JavaScript","HTML","CSS","Tailwind CSS"]},
              {name:"Backend & APIs",items:["Node.js","REST APIs","Supabase"]},
              {name:"Databases",items:["MySQL","MongoDB","Supabase"]},
              {name:"Tools & Workflow",items:["Git","GitHub","Vite"]}
            ].map(group => <section className="skill-group" key={group.name}>
              <h3>{group.name}</h3>
              <div>{group.items.map(item => <button key={item} onClick={() => ask("How do I use " + item + " in my projects?")}>{item}</button>)}</div>
            </section>)}
          </div>
          <p className="skills-footnote">I keep building on these skills through hands-on projects and continuous learning.</p>
        </section>}
        {active === "Fun" && <div className="challenge-card"><span className="challenge-label">A SMALL DEVELOPER CHALLENGE</span><p>{challenge}</p><button onClick={nextChallenge}><RotateCcw size={13}/> Give me another</button></div>}
        {active === "Contact" && <div className="contact-quick"><a className="contact-whatsapp" href={profile.whatsappLink} target="_blank" rel="noreferrer" aria-label="Chat with Merci on WhatsApp"><MessageCircle size={17}/> <span><strong>Chat on WhatsApp</strong><small>+250 794 041 759</small></span><ArrowUpRight size={14}/></a><button onClick={copyGithub}>{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? "GitHub link copied" : "Copy GitHub link"}</button><a href={profile.github} target="_blank" rel="noreferrer"><Github size={14}/> Open GitHub <ArrowUpRight size={12}/></a><a href={profile.website} target="_blank" rel="noreferrer"><Globe2 size={14}/> Visit website <ArrowUpRight size={12}/></a></div>}

        <div ref={responseStartRef} className="response-start-anchor" aria-hidden="true"/>
        {!loading && displayed ? (
          <div className="response-thread">
            <div className="user-message"><span className="user-message-label">YOUR QUESTION</span><p>{displayed.question}</p></div>
            <AssistantResponse avatar="/Monochrome%20Geometric%20NM%20Crest%20(1).png" copied={answerCopied} onCopy={() => copyAnswer(displayed.answer)}>
              {showPersonalProfile ? <ProfileAnswer/> : <>
                <AnswerBody text={displayed.answer}/>
                {active === "Contact" && <div className="contact-links"><a className="contact-whatsapp" href={profile.whatsappLink} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp <ArrowUpRight size={13}/></a><a href={profile.github} target="_blank" rel="noreferrer"><Github size={15}/> GitHub <ArrowUpRight size={13}/></a><a href={profile.website} target="_blank" rel="noreferrer"><Globe2 size={15}/> Portfolio <ArrowUpRight size={13}/></a></div>}
              </>}
            </AssistantResponse>
          </div>
        ) : !loading ? <div className="intro-answer"><span className="answer-dot"/><p>{current.intro}</p></div> : null}
        {loading && !streamingAnswer && <div className="response-thread">
          <div className="user-message"><span className="user-message-label">YOUR QUESTION</span><p>{activeQuestion}</p></div>
          <div className="thinking-card" role="status"><span className="thinking-dots"><i/><i/><i/></span><span>Thinking through your question…</span></div>
        </div>}
        {loading && streamingAnswer && <div className="response-thread">
          <div className="user-message"><span className="user-message-label">YOUR QUESTION</span><p>{activeQuestion}</p></div>
          <AssistantResponse avatar="/Monochrome%20Geometric%20NM%20Crest%20(1).png" streaming>
            {showPersonalProfile ? <ProfileAnswer/> : <AnswerBody text={streamingAnswer}/>}
            <span className="typing-caret">▍</span>
          </AssistantResponse>
        </div>}
        <div className="suggestions">{current.suggestions.map(s => <button key={s} onClick={() => ask(s)}>{s}<ChevronRight size={12}/></button>)}</div>
        <form className="ask-form" onSubmit={e => { e.preventDefault(); ask(); }}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder={current.prompt} aria-label={current.prompt} maxLength={240}/><button type="submit" disabled={!question.trim() || loading} aria-label="Send question">{loading ? <span className="loader"/> : <ArrowUp size={17}/>}</button></form>
        <div className="chat-tools">{messages.length > 0 && <button onClick={() => { setMessages([]); setQuestion(""); }}><RotateCcw size={12}/> Clear conversation</button>}</div>
        <div className="input-note">{modelStatus} <span>·</span> GROQ GPT-OSS 120B · CHAT HISTORY IS SESSION-ONLY</div>
      </div>}
    </section>
    <GlassSurface className="section-nav-glass" width="min(620px, calc(100vw - 28px))" height={74} borderRadius={24} backgroundOpacity={0.2} saturation={1.45} displace={1.05} distortionScale={-62}>
      <nav className="section-nav" aria-label="Portfolio sections">
        {sections.map((section, i) => {
          const questions: Record<Section, string> = {
            Me: "Tell me about yourself.",
            Projects: "Tell me about your projects.",
            Skills: "What are your software development skills?",
            Fun: "What do you enjoy outside software development?",
            Contact: "How can people contact you or collaborate with you?"
          };
          const NavIcon = [UserRound, FolderKanban, Code2, Gamepad2, Send][i];
          return (
            <button
              key={section}
              onClick={() => {
                setActive(section);
                setMessages([]);
                setQuestion("");
                if (section !== "Projects") ask(questions[section], true);
              }}
              className={active === section ? "nav-item active" : "nav-item"}
              aria-current={active === section ? "page" : undefined}
              aria-label={section}
            >
              <span className="nav-icon"><NavIcon size={17} strokeWidth={1.8}/></span>
              <span className="nav-label">{section}</span>
            </button>
          );
        })}
      </nav>
    </GlassSurface>
    <footer className="bottom-footer"><span>© {new Date().getFullYear()} {profile.name.toUpperCase()}</span><span>MADE WITH CURIOSITY IN RWANDA</span></footer>
  </main>;
}
export default App;
