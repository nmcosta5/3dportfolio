import { isValidElement, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./GridMotion.css";

type GridItem = string | ReactNode | { src: string; alt?: string };
type GridMotionProps = {
  items?: GridItem[];
  rows?: number;
  aspectRatio?: number;
  gap?: number;
  radius?: number;
  angle?: number;
  tilt?: number;
  speed?: number;
  direction?: "alternate" | "left" | "right";
  parallax?: number;
  spotlight?: number;
  dim?: number;
  grayscale?: boolean;
  fade?: number;
  tileColor?: string;
  textColor?: string;
  theme?: "dark" | "light";
  className?: string;
  style?: CSSProperties;
};

const IMAGE = /^(https?:\/\/|\/\/|\/|\.\.?\/|data:image\/|blob:)|\.(avif|gif|jpe?g|png|svg|webp)(\?.*)?$/i;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function renderTile(item: GridItem, index: number) {
  if (isValidElement(item)) return <div className="grid-motion__tile" key={index}>{item}</div>;
  if (typeof item === "object" && item !== null && "src" in item) {
    const image = item as { src: string; alt?: string };
    return <div className="grid-motion__tile" key={index}><img src={image.src} alt={image.alt ?? ""} draggable={false} /></div>;
  }
  const value = String(item ?? "").trim();
  if (IMAGE.test(value)) return <div className="grid-motion__tile" key={index}><img src={value} alt="" draggable={false} /></div>;
  return <div className="grid-motion__tile grid-motion__text-tile" key={index}><span>{value}</span></div>;
}

export default function GridMotion({
  items = [], rows = 4, aspectRatio = 1.33, gap = 16, radius = 14, angle = -12,
  tilt = 0, speed = 24, direction = "alternate", parallax = .5, spotlight = .6,
  dim = .35, grayscale = false, fade = .5, tileColor, textColor, theme = "dark",
  className = "", style
}: GridMotionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 50 });
  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(false);
  const safeRows = clamp(Math.round(rows), 1, 8);
  const tiles = useMemo(() => items.map((item, index) => renderTile(item, index)), [items]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const move = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      setPointer({
        x: clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100),
        y: clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100)
      });
      setActive(true);
    };
    const leave = () => setActive(false);
    window.addEventListener("pointermove", move, { passive: true });
    node.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, []);

  const palette = theme === "light"
    ? { tile: "#e9eee9", text: "#35443a", border: "rgba(35,60,42,.10)" }
    : { tile: "#202a23", text: "rgba(239,246,240,.78)", border: "rgba(230,245,232,.09)" };
  const vars = {
    "--gm-tile": tileColor ?? palette.tile,
    "--gm-text": textColor ?? palette.text,
    "--gm-border": palette.border,
    "--gm-radius": `${Math.max(0, radius)}px`,
    "--gm-gap": `${Math.max(0, gap)}px`,
    "--gm-angle": `${angle}deg`,
    "--gm-tilt": `${clamp(tilt, 0, 75)}deg`,
    "--gm-aspect": String(clamp(aspectRatio, .3, 4)),
    "--gm-speed": `${Math.max(0, speed)}s`,
    "--gm-dim": String(clamp(dim, 0, 1)),
    "--gm-spotlight": String(clamp(spotlight, 0, 1)),
    "--gm-parallax": String(clamp(parallax, 0, 1)),
    "--gm-fade": String(clamp(fade, 0, 1)),
    "--gm-pointer-x": `${pointer.x}%`,
    "--gm-pointer-y": `${pointer.y}%`,
    "--gm-pointer-active": active ? "1" : "0"
  } as CSSProperties;

  return (
    <div ref={rootRef} className={`grid-motion ${grayscale ? "grid-motion--gray " : ""}${reduced ? "grid-motion--reduced " : ""}${className}`} style={{ ...vars, ...style }} aria-hidden="true">
      <div className="grid-motion__plane">
        {Array.from({ length: safeRows }, (_, row) => (
          <div className={`grid-motion__row ${direction === "alternate" ? (row % 2 ? "is-reverse" : "") : direction === "right" ? "is-reverse" : ""}`} key={row}>
            {Array.from({ length: 3 }, (_, copy) => (
              <div className="grid-motion__sequence" key={copy}>
                {(tiles.length ? tiles : [renderTile("YOUR WORK / YOUR IDEAS / YOUR CRAFT", 0)]).map((tile, index) => (
                  <div className="grid-motion__tile-wrap" key={`${copy}-${index}`}>{tile}</div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="grid-motion__spotlight" />
    </div>
  );
}
