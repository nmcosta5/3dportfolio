import { ArrowUpRight, CalendarDays, Github } from "lucide-react";

const links = [
  { label: "WORK", href: "https://github.com/nmcosta5", external: true },
  { label: "SERVICES", href: "mailto:nmcost5@gmail.com?subject=Development%20inquiry" },
  { label: "ABOUT", href: "https://github.com/nmcosta5", external: true },
  { label: "NOTES", href: "https://github.com/nmcosta5?tab=repositories", external: true },
  { label: "CONTACT", href: "mailto:nmcost5@gmail.com" }
];

export default function App() {
  return (
    <main className="merci-frame">
      <div className="merci-sky" aria-hidden="true" />
      <header className="merci-nav-wrap">
        <nav className="merci-nav" aria-label="Main navigation">
          <a className="merci-avatar" href="https://github.com/nmcosta5" aria-label="Nzabana Merci on GitHub">NM</a>
          <div className="merci-links">
            {links.map(link => (
              <a key={link.label} href={link.href} target={link.external ? "_blank" : undefined} rel={link.external ? "noreferrer" : undefined}>{link.label}</a>
            ))}
          </div>
          <a className="merci-nav-cta" href="mailto:nmcost5@gmail.com?subject=Let%27s%20work%20together">
            <CalendarDays size={17} strokeWidth={1.8} /> <span>Book a call</span>
          </a>
        </nav>
      </header>

      <section className="merci-hero">
        <h1 className="merci-backdrop-name" aria-hidden="true">Merci</h1>
        <div className="merci-hero-copy">
          <p className="merci-role">Full stack developer building<br className="mobile-break" /> digital experiences</p>
          <div className="merci-actions">
            <a className="merci-primary" href="mailto:nmcost5@gmail.com?subject=Let%27s%20work%20together"><CalendarDays size={17} /> Book a call</a>
            <a className="merci-secondary" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer"><Github size={16} /> See my work <ArrowUpRight size={14} /></a>
          </div>
        </div>
      </section>
      <span className="merci-location">RWANDA · AVAILABLE FOR REMOTE COLLABORATION</span>
    </main>
  );
}
