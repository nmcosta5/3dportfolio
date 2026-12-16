import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight, CalendarDays, Github } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lanyard from "./components/Lanyard.jsx";
import ParticleText from "./components/ParticleText.jsx";
import TechText from "./components/TechText.jsx";

const links = [
  { label: "WORK", href: "https://github.com/nmcosta5", external: true },
  { label: "SERVICES", href: "mailto:nmcost5@gmail.com?subject=Development%20inquiry" },
  { label: "ABOUT", href: "https://github.com/nmcosta5", external: true },
  { label: "NOTES", href: "https://github.com/nmcosta5?tab=repositories", external: true },
  { label: "CONTACT", href: "mailto:nmcost5@gmail.com" }
];

export default function App() {
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const track = trackRef.current;
    if (!track) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.15,
          invalidateOnRefresh: true
        }
      });

      timeline
        .to(".merci-lanyard-stage", {
          y: () => -Math.min(window.innerHeight * 0.17, 150),
          scale: 0.88,
          ease: "none"
        }, 0)
        .to(".merci-hero-copy", {
          y: -34,
          autoAlpha: 0,
          ease: "none"
        }, 0.08)
        .fromTo(".merci-about-panel", {
          autoAlpha: 0,
          y: 58
        }, {
          autoAlpha: 1,
          y: 0,
          ease: "none"
        }, 0.34)
        .fromTo(".merci-about-kicker", {
          y: 16,
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          ease: "none"
        }, 0.39)
        .fromTo(".merci-about-title", {
          y: 22,
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          ease: "none"
        }, 0.46)
        .fromTo(".merci-about-copy", {
          y: 20,
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          ease: "none"
        }, 0.59)
        .fromTo(".merci-about-meta", {
          y: 16,
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          ease: "none"
        }, 0.7);
    }, track);

    return () => context.revert();
  }, []);

  return (
    <div className="merci-scroll-track" ref={trackRef}>
      <main className="merci-frame">
        <div className="merci-sky" aria-hidden="true" />
        <header className="merci-nav-wrap">
          <nav className="merci-nav" aria-label="Main navigation">
            <a className="merci-avatar" href="https://github.com/nmcosta5" aria-label="Home"></a>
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

        <section className="merci-hero" aria-label="Introduction">
          <div className="merci-lanyard-stage">
            <Lanyard
              frontImage="/IMG-20250726-WA0034.jpg"
              backImage="/profile-card-back.svg"
              imageFit="cover"
              orientation="portrait"
              size={0.54}
              anchor="center"
              strapLength={0.32}
              strapColor="#17232d"
              strapWidth={0.62}
              metal="silver"
              finish="glossy"
              gravity={0.85}
              damping={0.82}
              elasticity={0.28}
              breeze={0}
              interactive
              intro={false}
            />
          </div>
          <div className="merci-hero-copy">
            <div className="merci-actions">
              <a className="merci-primary" href="mailto:nmcost5@gmail.com?subject=Let%27s%20work%20together"><CalendarDays size={17} /> Book a call</a>
              <a className="merci-secondary" href="https://github.com/nmcosta5" target="_blank" rel="noreferrer"><Github size={16} /> See my work <ArrowUpRight size={14} /></a>
            </div>
          </div>
        </section>

        <section className="merci-about-panel" aria-label="About me">
          <div className="merci-about-content">
            <p className="merci-about-kicker">A LITTLE ABOUT ME <span>— RWANDA</span></p>
            <div className="merci-about-title">
              <ParticleText
                text="Nzabana Merci"
                particleSize={2}
                density={4}
                color="#eaf1f5"
                highlightColor="#8eb9d2"
                highlightMode="motion"
                shape="circle"
                intro="gather"
                scatter={150}
                gatherDuration={1500}
                stagger={320}
                clickBurst
                burstStrength={0.8}
                pointerRepel={28}
                repelRadius={105}
                idleDrift={0.28}
                trigger="mount"
                fontSize="clamp(3rem, 8vw, 6.2rem)"
                fontWeight={700}
                fontFamily="Space Grotesk, sans-serif"
                glow
              />
            </div>
            <div className="merci-about-role">
              <TechText
                text="SOFTWARE DEVELOPER"
                fontFamily="Space Grotesk, sans-serif"
                fontWeight={600}
                fontSize={34}
                color="#dce8ef"
                accentColor="#8eb9d2"
                reveal="letter"
                dashLength={4}
                dashGap={2}
                specks={12}
                intro="none"
                introDuration={1.6}
                clickKick
                guides={false}
                labels={false}
                draggable={false}
                sweep={false}
                selection={false}
              />
            </div>
            <p className="merci-about-copy">
              I’m a software development student at RP Tumba College in Rwanda, focused on building useful, thoughtful digital products. I enjoy turning ideas into clean web experiences and exploring desktop software, automation and local AI tools.
            </p>
            <div className="merci-about-meta">
              <span>REACT</span><i /> <span>TYPESCRIPT</span><i /> <span>NODE.JS</span><i /> <span>RUST</span><i /> <span>TAURI</span>
            </div>
          </div>
        </section>
        <span className="merci-location">RWANDA · AVAILABLE FOR REMOTE COLLABORATION</span>
      </main>
    </div>
  );
}
