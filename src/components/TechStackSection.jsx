import "./TechStackSection.css";

const technologies = [
  { name: "JavaScript", slug: "javascript", color: "F7DF1E" },
  { name: "TypeScript", slug: "typescript", color: "3178C6" },
  { name: "Rust", slug: "rust", color: "DEA584" },
  { name: "Python", slug: "python", color: "3776AB" },
  { name: "PHP", slug: "php", color: "777BB4" },
  { name: "HTML5", slug: "html5", color: "E34F26" },
  { name: "CSS3", slug: "css", color: "1572B6" },

  { name: "React", slug: "react", color: "61DAFB" },
  { name: "Vite", slug: "vite", color: "646CFF" },
  { name: "Tailwind CSS", slug: "tailwindcss", color: "06B6D4" },
  { name: "Framer Motion", slug: "framer", color: "0055FF" },
  { name: "GSAP", slug: "greensock", color: "88CE02" },
  { name: "React Router", slug: "reactrouter", color: "CA4245" },

  { name: "Node.js", slug: "nodedotjs", color: "5FA04E" },
  { name: "Express", slug: "express", color: "FFFFFF" },
  { name: "MySQL", slug: "mysql", color: "4479A1" },
  { name: "MongoDB", slug: "mongodb", color: "47A248" },
  { name: "Firebase", slug: "firebase", color: "DD2C00" },
  { name: "Socket.IO", slug: "socketdotio", color: "FFFFFF" },

  { name: "Tauri", slug: "tauri", color: "FFC131" },
  { name: "Electron", slug: "electron", color: "47848F" },
  { name: "Three.js", slug: "threedotjs", color: "FFFFFF" },
  { name: "Matter.js", slug: "javascript", color: "F7DF1E" },
  { name: "React Three Fiber", slug: "react", color: "61DAFB" },
  { name: "Rapier Physics", slug: "rust", color: "DEA584" },
  { name: "MediaPipe", slug: "google", color: "4285F4" },

  { name: "Google GenAI", slug: "googlegemini", color: "8E75B2" },
  { name: "Ollama", slug: "ollama", color: "FFFFFF" },
  { name: "Hugging Face", slug: "huggingface", color: "FFD21E" },
  { name: "ONNX", slug: "onnx", color: "005CED" },

  { name: "Git", slug: "git", color: "F05032" },
  { name: "GitHub", slug: "github", color: "FFFFFF" },
  { name: "npm", slug: "npm", color: "CB3837" },
  { name: "VS Code", src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg" },
  { name: "Vercel", slug: "vercel", color: "FFFFFF" },
  { name: "Render", slug: "render", color: "46E3B7" }
];

export default function TechStackSection() {
  return (
    <section className="merci-tech-section" id="tech-stack" aria-labelledby="merci-tech-title">
      <div className="merci-tech-inner">
        <header className="merci-tech-heading">
          <p>TECHNOLOGIES</p>
          <h2 id="merci-tech-title">My tech stack<span>.</span></h2>
        </header>

        <div className="merci-tech-grid" aria-label="Programming languages and technologies">
          {technologies.map((technology) => (
            <div
              className="merci-tech-card"
              key={technology.name}
              role="img"
              tabIndex={0}
              aria-label={technology.name}
              title={technology.name}
              data-name={technology.name}
            >
              <img
                src={technology.src || `https://cdn.simpleicons.org/${technology.slug}/${technology.color}`}
                alt=""
                loading="lazy"
                draggable="false"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
