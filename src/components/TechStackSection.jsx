import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./TechStackSection.css";
import portfolio from "../data/portfolio.json";

const technologies = portfolio.technologies;



export default function TechStackSection() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const strip = trackRef.current;
    const pageTrack = section?.closest(".merci-scroll-track");

    if (!section || !viewport || !strip || !pageTrack) return;

    gsap.registerPlugin(ScrollTrigger);

    const getDistance = () => Math.max(0, strip.scrollWidth - viewport.clientWidth);
    const getStart = () => {
      const compact = window.matchMedia("(max-width: 680px)").matches;
      return pageTrack.offsetTop + window.innerHeight * (compact ? 11.4 : 13.25);
    };

    const context = gsap.context(() => {
      gsap.to(strip, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: pageTrack,
          start: getStart,
          end: () => getStart() + getDistance(),
          scrub: 1,
          invalidateOnRefresh: true
        }
      });
    }, section);

    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshFrame);
      context.revert();
    };
  }, []);

  return (
    <section
      className="merci-tech-section"
      id="tech-stack"
      ref={sectionRef}
      aria-labelledby="merci-tech-title"
    >
      <div className="merci-tech-inner">
        <header className="merci-tech-heading">
          <p>TECHNOLOGIES</p>
          <h2 id="merci-tech-title">My tech stack<span>.</span></h2>
        </header>

        <div
          className="merci-tech-viewport"
          ref={viewportRef}
          aria-label="Programming languages and technologies"
        >
          <div className="merci-tech-grid" ref={trackRef}>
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
      </div>
    </section>
  );
}
