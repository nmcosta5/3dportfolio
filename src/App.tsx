import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarDays, Github } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lanyard from "./components/Lanyard.jsx";
import ParticleText from "./components/ParticleText.jsx";
import FallingText from "./components/FallingText.jsx";
import FoldText from "./components/FoldText.jsx";
import FlexCarousel from "./components/FlexCarousel.jsx";
import TechStackSection from "./components/TechStackSection.jsx";

const links = [
  { label: "WORK", href: "https://github.com/nmcosta5", external: true },
  { label: "SERVICES", href: "mailto:nmcost5@gmail.com?subject=Development%20inquiry" },
  { label: "ABOUT", href: "https://github.com/nmcosta5", external: true },
  { label: "STACK", href: "#tech-stack" },
  { label: "CONTACT", href: "mailto:nmcost5@gmail.com" }
];

export default function App() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [textAnimationKey, setTextAnimationKey] = useState(0);
  const [showProjects, setShowProjects] = useState(false);
  const [projectProgress, setProjectProgress] = useState(0);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const track = trackRef.current;
    if (!track) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: () => "+=" + window.innerHeight * 9,
          scrub: 1.15,
          invalidateOnRefresh: true,
          onUpdate: self => {
            const visible = self.progress >= 0.92;
            setShowProjects(current => current === visible ? current : visible);
          }
        }
      });

      timeline
        // The card leads. As it lifts, the About content rises into view from
        // underneath it, one line at a time, following the card's movement.
        .to(".merci-lanyard-stage", {
          y: () => -window.innerHeight * 1.18,
          scale: 0.92,
          duration: 0.9,
          ease: "none"
        }, 0)
        .to(".merci-hero-copy", {
          y: -28,
          autoAlpha: 0,
          duration: 0.2,
          ease: "power2.in"
        }, 0.04)
        .fromTo(".merci-about-panel", {
          autoAlpha: 0
        }, {
          autoAlpha: 1,
          duration: 0.16,
          ease: "none"
        }, 0.16)
        .fromTo(".merci-about-kicker", {
          y: () => Math.min(160, window.innerHeight * 0.18),
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.2,
          ease: "power2.out"
        }, 0.18)
        .call(() => setTextAnimationKey(value => value + 1), [], 0.29)
        .fromTo(".merci-about-title", {
          y: () => Math.min(150, window.innerHeight * 0.16),
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.22,
          ease: "power2.out"
        }, 0.29)
        .fromTo(".merci-about-role", {
          y: () => Math.min(120, window.innerHeight * 0.13),
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.22,
          ease: "power2.out"
        }, 0.41)
        .fromTo(".merci-about-copy", {
          y: () => Math.min(100, window.innerHeight * 0.11),
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.22,
          ease: "power2.out"
        }, 0.54)
        .to(".merci-about-panel", {
          autoAlpha: 0,
          duration: 0.12,
          ease: "none"
        }, 0.79)
        .fromTo(".merci-projects-panel", {
          autoAlpha: 0,
          y: 46
        }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.08,
          ease: "power2.out"
        }, 0.92)
        .fromTo(".merci-about-meta", {
          y: () => Math.min(80, window.innerHeight * 0.09),
          autoAlpha: 0
        }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.22,
          ease: "power2.out"
        }, 0.67)
        // Complete the About sequence, then hold the frame for the project scene.
        .to({}, { duration: 0.08 }, 0.92);

      // Each scene replaces the previous one inside the same sticky viewport.
      // The project carousel gets its own scroll range, followed by the tech strip
      // and then the contact scene.
      const isCompact = () => window.matchMedia("(max-width: 680px)").matches;
      const techSection = track.querySelector(".merci-tech-section");
      const techViewport = track.querySelector(".merci-tech-viewport");
      const techStrip = track.querySelector(".merci-tech-grid");

      ScrollTrigger.create({
        trigger: track,
        start: () => track.offsetTop + window.innerHeight * 8.28,
        end: () => track.offsetTop + window.innerHeight * (isCompact() ? 11.2 : 13.05),
        invalidateOnRefresh: true,
        onUpdate: self => {
          const nextProgress = Math.max(0, Math.min(1, self.progress));
          setProjectProgress(current => Math.abs(current - nextProgress) > 0.001 ? nextProgress : current);
        }
      });

      if (techSection && techViewport && techStrip) {
        const techStart = () => track.offsetTop + window.innerHeight * (isCompact() ? 11.4 : 13.25);
        const techDistance = () => Math.max(0, techStrip.scrollWidth - techViewport.clientWidth);

        gsap.timeline({
          scrollTrigger: {
            trigger: track,
            start: () => techStart() - window.innerHeight * 0.18,
            end: () => techStart() + techDistance() + window.innerHeight * 0.9,
            scrub: 1,
            invalidateOnRefresh: true
          }
        })
          .fromTo(".merci-projects-panel", {
            autoAlpha: 1
          }, {
            autoAlpha: 0,
            duration: 0.12,
            ease: "none",
            immediateRender: false
          }, 0)
          .fromTo(".merci-tech-section", {
            autoAlpha: 0,
            y: 26
          }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.14,
            ease: "power2.out",
            immediateRender: false
          }, 0.02)
          .set(".merci-tech-section", { pointerEvents: "auto" }, 0.08)
          .fromTo(".merci-tech-section", {
            autoAlpha: 1,
            y: 0
          }, {
            autoAlpha: 0,
            y: -20,
            duration: 0.1,
            ease: "none",
            immediateRender: false
          }, 0.86)
          .set(".merci-tech-section", { pointerEvents: "none" }, 0.98)
          .fromTo(".merci-next-panel", {
            autoAlpha: 0,
            y: 30
          }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.12,
            ease: "power2.out",
            immediateRender: false
          }, 0.88)
          .set(".merci-next-panel", { pointerEvents: "auto" }, 0.9);
      }
    }, track);

    return () => context.revert();
  }, []);

  return (
    <>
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
                key={`particle-${textAnimationKey}`}
                text="Nzabana Merci"
                particleSize={2.2}
                density={5}
                color="#f4f7fa"
                highlightColor="#70c8ff"
                highlightMode="motion"
                shape="circle"
                intro="fade"
                scatter={0}
                gatherDuration={850}
                stagger={0}
                clickBurst={false}
                burstStrength={0}
                pointerRepel={20}
                repelRadius={104}
                idleDrift={0}
                trigger="mount"
                fontSize="clamp(3.5rem, 9vw, 8rem)"
                fontWeight={800}
                fontFamily="Outfit, sans-serif"
                glow={false}
              />
            </div>
            <div className="merci-about-role" aria-label="Software Developer">
              <FoldText
                text="Software Developer"
                foldStyle="paper"
                splitBy="char"
                hinge="top"
                trigger="scroll"
                foldAngle={92}
                duration={0.65}
                stagger={0.045}
                staggerFrom="start"
                ease="power3.out"
                loopDelay={1.4}
                hoverRefold
                refoldRadius={140}
                refoldAngle={45}
                perspective={700}
                creaseShading={0.55}
                fontSize="clamp(2.1rem, 5.4vw, 4.4rem)"
                fontWeight={800}
                color="#eaf1f5"
              />
            </div>
            <div className="merci-about-copy-wrap">
              <FallingText
                text="I’m a software development student at RP Tumba College in Rwanda, focused on building useful, thoughtful digital products. I enjoy turning ideas into clean web experiences and exploring desktop software, automation and local AI tools."
                highlightWords={["software", "digital", "web", "desktop", "AI"]}
                trigger="hover"
                split="words"
                fontSize="clamp(0.82rem, 1.2vw, 1rem)"
                gravity={1.15}
                bounciness={0.12}
                scatter={0.62}
                stagger={0.012}
                order="sequence"
                draggable
                cursorPush={0.65}
                restoreDelay={4}
                accentColor="#8eb9d2"
                theme="dark"
                backgroundColor="transparent"
              />
            </div>
            <div className="merci-about-meta">
              <span>REACT</span><i /> <span>TYPESCRIPT</span><i /> <span>NODE.JS</span><i /> <span>RUST</span><i /> <span>TAURI</span>
            </div>
          </div>
        </section>
        <section className="merci-projects-panel" aria-label="Selected projects">
          <div className="merci-projects-heading">
            <p className="merci-projects-kicker">SELECTED WORK <span>— 2024 / 2026</span></p>
            <h2>Projects<span>.</span></h2>
            <p className="merci-projects-hint">SCROLL TO EXPLORE · TWO PASSES</p>
          </div>
          <div className="merci-projects-carousel">
            {showProjects && <FlexCarousel
              items={[
                { src: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1400&q=85&auto=format&fit=crop", alt: "Dark streaming interface on a laptop screen", title: "Agasobanuye Free", subtitle: "Streaming platform", href: "https://github.com/nmcosta5/Agsobanuye-New" },
                { src: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1400&q=85&auto=format&fit=crop", alt: "Audio production studio with mixing equipment", title: "Sonora", subtitle: "Music experience", href: "https://github.com/nmcosta5/Sonora" },
                { src: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1400&q=85&auto=format&fit=crop", alt: "Gaming setup with a glowing monitor", title: "Slingshot Game", subtitle: "Gesture-controlled game", href: "https://github.com/nmcosta5/slingshotgame" },
                { src: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1400&q=85&auto=format&fit=crop", alt: "Mobile application interface displayed on a phone", title: "Nexora", subtitle: "Digital toolkit", href: "https://nexora-07sj.onrender.com" },
                { src: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1400&q=85&auto=format&fit=crop", alt: "Musician performing with a keyboard", title: "VocalPiano", subtitle: "Voice and piano", href: "https://github.com/nmcosta5/Vocal-Piano" }
              ]}
              preset="liquid"
              intro="rise"
              cardHeight={0.84}
              fit="natural"
              gap={18}
              squeeze={0.2}
              focusOnClick={false}
              captureWheel={false}
              scrollProgress={projectProgress}
              onSelect={(_, project) => {
                if (project?.href) window.open(project.href, "_blank", "noopener,noreferrer");
              }}
              captions
              style={{ width: "100%", height: "100%" }}
            />}
          </div>
        </section>
        <TechStackSection />
        <section className="merci-next-panel" aria-label="Contact">
          <p className="merci-next-kicker">WHAT'S NEXT</p>
          <h2>Let’s build something <span>meaningful.</span></h2>
          <p>Have an idea, a project, or an opportunity in mind?</p>
          <a href="mailto:nmcost5@gmail.com?subject=Let%27s%20work%20together">Start a conversation <ArrowUpRight size={16} /></a>
        </section>
        <span className="merci-location">RWANDA · AVAILABLE FOR REMOTE COLLABORATION</span>
      </main>
    </div>
    </>
  );
}
