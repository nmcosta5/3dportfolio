import type { CSSProperties, ReactNode } from "react";
import "./GlassSurface.css";

type GlassSurfaceProps = {
  children: ReactNode;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  backgroundOpacity?: number;
  saturation?: number;
  displace?: number;
  className?: string;
  style?: CSSProperties;
};

export default function GlassSurface({
  children,
  width = "100%",
  height = "auto",
  borderRadius = 20,
  backgroundOpacity = 0.12,
  saturation = 1.3,
  displace = 0,
  className = "",
  style = {},
}: GlassSurfaceProps) {
  return (
    <div
      className={`glass-surface ${className}`}
      style={{
        ...style,
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        borderRadius,
        "--glass-tint": backgroundOpacity,
        "--glass-saturation": saturation,
        "--glass-blur": `${Math.max(10, 13 + displace * 2)}px`,
      } as CSSProperties}
    >
      <span className="glass-surface__sheen" aria-hidden="true" />
      <span className="glass-surface__rim" aria-hidden="true" />
      <div className="glass-surface__content">{children}</div>
    </div>
  );
}
