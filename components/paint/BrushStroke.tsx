import type { Ref } from "react";
import type { BrushShape } from "@/lib/brush";

/**
 * Renders a vector brush stroke (see lib/brush.ts). The stroke is revealed
 * through a mask that follows its centre line, so it can be drawn on by
 * animating that mask path's dash offset while the edges stay crisp.
 *
 * With `normalized` the mask path uses pathLength=1 (dasharray 1), which is
 * what the `data-r="write"` reveal in motion.css animates. Otherwise the
 * caller drives the dash itself through `maskRef`.
 */
export default function BrushStroke({
  shape,
  id,
  color,
  maskRef,
  normalized = false,
  extent,
  opacity = 1,
}: {
  shape: BrushShape;
  id: string;
  color: string;
  maskRef?: Ref<SVGPathElement>;
  normalized?: boolean;
  /** Mask area in user units: [x, y, width, height]. */
  extent: [number, number, number, number];
  opacity?: number;
}) {
  const [x, y, w, h] = extent;
  const tones = [color, `color-mix(in oklab, ${color} 70%, #0b1118)`, `color-mix(in oklab, ${color} 55%, #ffffff)`];
  return (
    <g opacity={opacity}>
      <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
        <path
          ref={maskRef}
          d={shape.centre}
          fill="none"
          stroke="#fff"
          strokeWidth={48}
          strokeLinecap="butt"
          strokeLinejoin="round"
          {...(normalized ? { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 0 } : {})}
        />
      </mask>
      <g mask={`url(#${id})`}>
        <path d={shape.body} fill={color} />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {shape.bristles.map((b, i) => (
            <path key={i} d={b.d} stroke={tones[b.tone]} strokeWidth={b.w} opacity={b.o} />
          ))}
        </g>
      </g>
    </g>
  );
}
