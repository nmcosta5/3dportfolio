import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, CalendarDays, Github } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import Lanyard from "./components/Lanyard.jsx";
import ParticleText from "./components/ParticleText.jsx";
import FallingText from "./components/FallingText.jsx";
import FoldText from "./components/FoldText.jsx";
import FlexCarousel from "./components/FlexCarousel.jsx";
import TechStackSection from "./components/TechStackSection.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";
import portfolio from "./data/portfolio.json";

const links = portfolio.navigation;

export default function App() {
  const route = window.location.pathname.replace(/\/+$/, "") || "/";
  return route === "/nmcosta" ? <AdminDashboard /> : <PortfolioApp />;
}

function PortfolioApp() {
  const themeStyle = { "--merci-accent": portfolio.appearance.accent } as CSSProperties;
  const trackRef = useRef<HTMLDivElement>(null);
  const [textAnimationKey, setTextAnimationKey] = useState(0);
  const [showProjects, setShowProjects] = useState(false);
  const [projectProgress, setProjectProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("home");
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);

  const getSceneScrollPosition = (section: string) => {
    const track = trackRef.current;
    if (!track) return window.scrollY;

    const height = window.innerHeight;
    const compact = window.matchMedia("(max-width: 680px)").matches;
    const viewport = track.querySelector<HTMLElement>(".merci-tech-viewport");
    const strip = track.querySelector<HTMLElement>(".merci-tech-grid");
    const techDistance = viewport && strip
      ? Math.max(0, strip.scrollWidth - viewport.clientWidth)
      : 0;
    const techStart = track.offsetTop + height * (compact ? 11.4 : 13.25);

    switch (section) {
      case "about":
        return track.offsetTop + height * 4.3;
      case "work":
        return track.offsetTop + height * 10.25;
      case "tech-stack":
        return techStart + techDistance * 0.42;
      case "contact":
        return techStart + techDistance * 0.88 + height * 0.84;
      default:
        return track.offsetTop;
    }
  };

  const navigateToScene = (section: string) => {
    scrollTweenRef.current?.kill();
    setActiveSection(section);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    scrollTweenRef.current = gsap.to(window, {
      duration: reducedMotion ? 0.01 : 1.35,
      ease: "power3.inOut",
      scrollTo: { y: getSceneScrollPosition(section), autoKill: true },
      overwrite: "auto",
      onComplete: () => window.history.replaceState(null, "", "#" + section)
    });
  };

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    const track = trackRef.current;
    if (!track) return;

    const syncActiveNavigation = () => {
      const height = window.innerHeight;
      const compact = window.matchMedia("(max-width: 680px)").matches;
      const viewport = track.querySelector<HTMLElement>(".merci-tech-viewport");
      const strip = track.querySelector<HTMLElement>(".merci-tech-grid");
      const techDistance = viewport && strip
        ? Math.max(0, strip.scrollWidth - viewport.clientWidth)
        : 0;
      const techStart = height * (compact ? 11.4 : 13.25);
      const scrollPosition = window.scrollY - track.offsetTop;

      let nextSection = "home";
      if (scrollPosition >= techStart + techDistance * 0.88 + height * 0.78) {
        nextSection = "contact";
      } else if (scrollPosition >= techStart - height * 0.14) {
        nextSection = "tech-stack";
      } else if (scrollPosition >= height * 8.25) {
        nextSection = "work";
      } else if (scrollPosition >= height * 1.45) {
        nextSection = "about";
      }

      setActiveSection(current => current === nextSection ? current : nextSection);
    };

    window.addEventListener("scroll", syncActiveNavigation, { passive: true });
    window.addEventListener("resize", syncActiveNavigation);
    syncActiveNavigation();

    const context = gsap.context(() => {
      gsap.fromTo(".merci-nav", {
        y: -16,
        autoAlpha: 0,
        scale: 0.97
      }, {
        y: 0,
        autoAlpha: 1,
        scale: 1,
        duration: 0.82,
        delay: 0.08,
        ease: "power3.out"
      });
      gsap.from(".merci-links a", {
        y: -7,
        autoAlpha: 0,
        duration: 0.48,
        delay: 0.2,
        stagger: 0.065,
        ease: "power2.out"
      });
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

    const validSections = ["home", "about", "work", "tech-stack", "contact"];
    const initialHash = window.location.hash.slice(1);
    const initialHashFrame = validSections.includes(initialHash)
      ? requestAnimationFrame(() => {
          window.scrollTo({ top: getSceneScrollPosition(initialHash), behavior: "auto" });
          syncActiveNavigation();
        })
      : 0;

    return () => {
      if (initialHashFrame) cancelAnimationFrame(initialHashFrame);
      window.removeEventListener("scroll", syncActiveNavigation);
      window.removeEventListener("resize", syncActiveNavigation);
      scrollTweenRef.current?.kill();
      context.revert();
    };
  }, []);

  return (
    <>
    <div className="merci-scroll-track" ref={trackRef} style={themeStyle}>
      <main className="merci-frame">
        <div className="merci-sky" aria-hidden="true" />
        <header className="merci-nav-wrap">
          <nav className="merci-nav" aria-label="Main navigation">
            <a
              className="merci-avatar"
              href="#home"
              aria-label="Go to home"
              onClick={event => {
                event.preventDefault();
                navigateToScene("home");
              }}
            >
              <span>NM</span>
            </a>
            <div className="merci-links">
              {links.map(link => {
                const section = link.href.startsWith("#") ? link.href.slice(1) : "";
                const isSceneLink = ["home", "about", "work", "tech-stack", "contact"].includes(section);
                const isActive = isSceneLink && activeSection === section;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    className={isActive ? "is-active" : undefined}
                    aria-current={isActive ? "location" : undefined}
                    onClick={event => {
                      if (!isSceneLink) return;
                      event.preventDefault();
                      navigateToScene(section);
                    }}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noreferrer" : undefined}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
            <a
              className="merci-nav-cta"
              href={"mailto:" + portfolio.contact.email + "?subject=" + encodeURIComponent(portfolio.contact.subject)}
              aria-label="Book a call"
              title="Book a call"
            >
              <CalendarDays size={17} strokeWidth={1.8} /> <span>Book a call</span>
            </a>
          </nav>
        </header>

        <section className="merci-hero" id="home" aria-label="Introduction">
          <div className="merci-lanyard-stage">
            <Lanyard
              frontImage={portfolio.profile.heroImage}
              backImage={portfolio.profile.heroBackImage}
              strapImage={undefined}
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
              style={{}}
            />
          </div>
          <div className="merci-hero-copy">
            <div className="merci-actions">
              <a className="merci-primary" href={"mailto:" + portfolio.contact.email + "?subject=" + encodeURIComponent(portfolio.contact.subject)}><CalendarDays size={17} /> {portfolio.contact.heroPrimaryLabel}</a>
              <a className="merci-secondary" href={portfolio.profile.githubUrl} target="_blank" rel="noreferrer"><Github size={16} /> {portfolio.contact.heroSecondaryLabel} <ArrowUpRight size={14} /></a>
            </div>
          </div>
        </section>

        <section className="merci-about-panel" id="about" aria-label="About me">
          <div className="merci-about-content">
            <p className="merci-about-kicker">{portfolio.profile.kicker} <span>— {portfolio.profile.location}</span></p>
            <div className="merci-about-title">
              <ParticleText
                key={`particle-${textAnimationKey}`}
                text={portfolio.profile.name}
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
                style={{}}
              />
            </div>
            <div className="merci-about-role" aria-label="Software Developer">
              <FoldText
                text={portfolio.profile.role}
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
                fontSize={72}
                style={{ "--fold-text-font-size": "clamp(2.1rem, 5.4vw, 4.4rem)" }}
                fontWeight={800}
                color="#eaf1f5"
              />
            </div>
            <div className="merci-about-copy-wrap">
              <FallingText
                text={portfolio.profile.bio}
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
                restoreDelay={2}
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
        <section className="merci-projects-panel" id="work" aria-label="Selected projects">
          <div className="merci-projects-heading">
            <p className="merci-projects-kicker">SELECTED WORK <span>— {portfolio.appearance.projectDateLabel}</span></p>
            <h2>Projects<span>.</span></h2>
            <p className="merci-projects-hint">SCROLL TO EXPLORE · TWO PASSES</p>
          </div>
          <div className="merci-projects-carousel">
            {showProjects && <FlexCarousel
              items={portfolio.projects.filter(project => project.featured).map(project => ({
                src: project.image,
                alt: project.alt || project.title,
                title: project.title,
                subtitle: project.subtitle,
                href: project.href
              }))}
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
        <section className="merci-next-panel" id="contact" aria-label="Contact">
          <p className="merci-next-kicker">{portfolio.contact.kicker}</p>
          <h2>{portfolio.contact.title} <span>{portfolio.contact.accentTitle}</span></h2>
          <p>{portfolio.contact.description}</p>
          <a href={"mailto:" + portfolio.contact.email + "?subject=" + encodeURIComponent(portfolio.contact.subject)}>{portfolio.contact.buttonLabel} <ArrowUpRight size={16} /></a>
        </section>
        <span className="merci-location">{portfolio.profile.availability}</span>
      </main>
    </div>
    </>
  );
}
