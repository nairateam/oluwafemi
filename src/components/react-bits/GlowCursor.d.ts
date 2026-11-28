import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

/** Props of the React Bits GlowCursor (see GlowCursor.jsx). */
export interface GlowCursorProps extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  /** Colour of the light where it is freshly drawn. Default #5f8bff. */
  color?: string;
  /** Colour the light cools to as it drifts; defaults to a deeper shade of `color`. */
  secondaryColor?: string;
  /** Brightness of the light. Default 1.3. */
  intensity?: number;
  /** Thickness of the light where it is drawn, in pixels. Default 3. */
  trailWidth?: number;
  /** Seconds the light stays visible before it fades. Default 1.4. */
  linger?: number;
  /** Strength of the soft glow around the light. Default 1.2. */
  glow?: number;
  /** Strength of the white-hot core near the cursor. Default 0.8. */
  hotspot?: number;
  /** How tightly the light follows the cursor, 0 to 1. Default 0.6. */
  followSpeed?: number;
  /** Amount of film grain in the light. Default 0. */
  grain?: number;
  /** Releases a burst of light on click. Default true. */
  clickBurst?: boolean;
  /** Resolution of the simulation. Default "high". */
  quality?: "low" | "medium" | "high";
  /** "light" gives an ink-like look on light backgrounds. Default "dark". */
  theme?: "dark" | "light";
  /** CSS blend mode of the canvas; screen in dark, normal in light. */
  blendMode?: CSSProperties["mixBlendMode"];
  /** Maximum pixel density of the canvas. Default 2. */
  maxDevicePixelRatio?: number;
  /** Stops drawing new light while keeping what is already there. Default true. */
  enabled?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

declare const GlowCursor: (props: GlowCursorProps) => ReactNode;
export default GlowCursor;
